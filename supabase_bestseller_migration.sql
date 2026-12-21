-- Hausly Studio: add the bestseller flag used by the admin form and public catalogue.
-- Run this once in Supabase Dashboard -> SQL Editor -> New query.
alter table public.products
  add column if not exists is_bestseller boolean not null default false;

-- Refresh PostgREST's schema cache so the new column is available immediately.
notify pgrst, 'reload schema';
