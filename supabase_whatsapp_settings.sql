-- Run once in Supabase SQL Editor.
-- Set the admin UUID to the value configured as VITE_SUPABASE_ADMIN_USER_ID.
create table if not exists public.site_settings (
  setting_key text primary key,
  setting_value text not null,
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;
drop policy if exists "Hausly public can view site settings" on public.site_settings;
create policy "Hausly public can view site settings"
on public.site_settings for select to anon, authenticated using (setting_key = 'whatsapp_number');
drop policy if exists "Hausly admin can manage site settings" on public.site_settings;
create policy "Hausly admin can manage site settings"
on public.site_settings for all to authenticated
using (auth.uid() = 'REPLACE_WITH_VITE_SUPABASE_ADMIN_USER_ID'::uuid)
with check (auth.uid() = 'REPLACE_WITH_VITE_SUPABASE_ADMIN_USER_ID'::uuid);
insert into public.site_settings (setting_key, setting_value)
values ('whatsapp_number', '7038170065')
on conflict (setting_key) do nothing;
