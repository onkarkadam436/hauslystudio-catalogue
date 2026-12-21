-- Hausly Studio sales and customer-experience enhancements
-- Replace the UUID below with the authorised Supabase Auth admin UUID before running.
alter table public.products add column if not exists is_bestseller boolean not null default false;
create table if not exists public.product_reviews (
 id uuid primary key default gen_random_uuid(),
 customer_name text not null check(char_length(customer_name) between 2 and 80),
 review_text text not null check(char_length(review_text) between 10 and 700),
 rating smallint not null check(rating between 1 and 5),
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 created_at timestamptz not null default now()
);
alter table public.product_reviews enable row level security;
drop policy if exists "Public can read approved Hausly reviews" on public.product_reviews;
create policy "Public can read approved Hausly reviews" on public.product_reviews for select to anon,authenticated using(status='approved');
drop policy if exists "Public can submit pending Hausly reviews" on public.product_reviews;
create policy "Public can submit pending Hausly reviews" on public.product_reviews for insert to anon,authenticated with check(status='pending');
drop policy if exists "Hausly admin can manage reviews" on public.product_reviews;
create policy "Hausly admin can manage reviews" on public.product_reviews for all to authenticated
 using(auth.uid()='REPLACE_WITH_ADMIN_AUTH_USER_UUID'::uuid)
 with check(auth.uid()='REPLACE_WITH_ADMIN_AUTH_USER_UUID'::uuid);
