-- Hausly Studio catalogue security setup
-- IMPORTANT:
-- 1) Create the intended admin in Supabase > Authentication > Users first.
-- 2) Copy that user's UUID (the "UID" column).
-- 3) Replace every occurrence of REPLACE_WITH_ADMIN_AUTH_USER_UUID below.
-- 4) This script drops ALL existing INSERT/UPDATE/DELETE/ALL policies on
--    public.products before applying the single-admin policies. Use it only if
--    public.products is dedicated to this catalogue.
-- 5) Review the storage.objects policies listed in the query below. Remove any
--    existing policy that grants broader write access to the frame-images bucket.

-- Inspect current policies before changing anything.
select schemaname, tablename, policyname, cmd, roles, qual, with_check
from pg_policies
where (schemaname = 'public' and tablename = 'products')
   or (schemaname = 'storage' and tablename = 'objects')
order by schemaname, tablename, policyname;

-- Product table: public read; writes only by the configured admin UID.
alter table public.products enable row level security;

-- Enable live catalogue updates for already-open public pages, if the standard
-- Supabase Realtime publication exists and does not already include this table.
do $
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1
       from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'products'
     ) then
    execute 'alter publication supabase_realtime add table public.products';
  end if;
end
$;

do $$
declare
  existing_policy record;
begin
  for existing_policy in
    select policyname
    from pg_policies
    where schemaname = 'public'
      and tablename = 'products'
      and cmd in ('INSERT', 'UPDATE', 'DELETE', 'ALL')
  loop
    execute format('drop policy if exists %I on public.products', existing_policy.policyname);
  end loop;
end
$$;

drop policy if exists "Hausly public can view products" on public.products;
create policy "Hausly public can view products"
on public.products
for select
to anon, authenticated
using (true);

create policy "Hausly admin can insert products"
on public.products
for insert
to authenticated
with check (auth.uid() = 'REPLACE_WITH_ADMIN_AUTH_USER_UUID'::uuid);

create policy "Hausly admin can update products"
on public.products
for update
to authenticated
using (auth.uid() = 'REPLACE_WITH_ADMIN_AUTH_USER_UUID'::uuid)
with check (auth.uid() = 'REPLACE_WITH_ADMIN_AUTH_USER_UUID'::uuid);

create policy "Hausly admin can delete products"
on public.products
for delete
to authenticated
using (auth.uid() = 'REPLACE_WITH_ADMIN_AUTH_USER_UUID'::uuid);

-- Add price support for existing catalogue installations. Existing products start at zero until edited.
alter table public.products add column if not exists price numeric(10,2) not null default 0;

-- Product codes must be unique. Resolve any existing duplicates before running
-- this index statement if PostgreSQL reports a duplicate-key error.
create unique index if not exists products_product_code_unique
on public.products (product_code);

-- Public image bucket. Images can be read by everyone, but only the admin
-- should be allowed to upload/update/delete images in this bucket.
insert into storage.buckets (id, name, public)
values ('frame-images', 'frame-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Hausly public can view frame images" on storage.objects;
create policy "Hausly public can view frame images"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'frame-images');

drop policy if exists "Hausly admin can upload frame images" on storage.objects;
create policy "Hausly admin can upload frame images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'frame-images'
  and auth.uid() = 'REPLACE_WITH_ADMIN_AUTH_USER_UUID'::uuid
);

drop policy if exists "Hausly admin can update frame images" on storage.objects;
create policy "Hausly admin can update frame images"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'frame-images'
  and auth.uid() = 'REPLACE_WITH_ADMIN_AUTH_USER_UUID'::uuid
)
with check (
  bucket_id = 'frame-images'
  and auth.uid() = 'REPLACE_WITH_ADMIN_AUTH_USER_UUID'::uuid
);

drop policy if exists "Hausly admin can delete frame images" on storage.objects;
create policy "Hausly admin can delete frame images"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'frame-images'
  and auth.uid() = 'REPLACE_WITH_ADMIN_AUTH_USER_UUID'::uuid
);
