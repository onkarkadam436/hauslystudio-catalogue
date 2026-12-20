import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// This is a public UI label and mapping. Actual authorization is enforced by RLS
// using the configured Supabase Auth user's UUID.
export const adminUsername = import.meta.env.VITE_ADMIN_USERNAME || 'Hauslystudio.in';
export const adminEmail = import.meta.env.VITE_SUPABASE_ADMIN_EMAIL || '';
export const adminUserId = import.meta.env.VITE_SUPABASE_ADMIN_USER_ID || '';
export const isAdminUser = user => Boolean(user?.id && adminUserId && user.id === adminUserId);

export const isSupabaseConfigured = Boolean(
  url &&
  key &&
  !url.includes('YOUR_PROJECT_REF') &&
  !key.includes('YOUR_KEY')
);
export const supabase = isSupabaseConfigured ? createClient(url, key) : null;
