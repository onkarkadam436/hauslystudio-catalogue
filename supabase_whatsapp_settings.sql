-- Hausly Studio: persistent WhatsApp enquiry number setting
-- Run once in Supabase SQL Editor.
-- Replace the UUID below with the authorised admin user's Supabase Auth UID.

create table if not exists public.site_settings (
  setting_key text primary key,
  setting_value text not null,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists "Public can read Hausly site settings" on public.site_settings;
create policy "Public can read Hausly site settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Hausly admin can manage site settings" on public.site_settings;
create policy "Hausly admin can manage site settings"
  on public.site_settings for all
  to authenticated
  using (auth.uid() = 'REPLACE_WITH_ADMIN_AUTH_USER_UUID'::uuid)
  with check (auth.uid() = 'REPLACE_WITH_ADMIN_AUTH_USER_UUID'::uuid);

insert into public.site_settings (setting_key, setting_value)
values ('whatsapp_number', '917038170065')
on conflict (setting_key) do nothing;
