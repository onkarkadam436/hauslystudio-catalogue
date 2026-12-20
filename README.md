# Hausly Studio Catalogue

A responsive public frame catalogue with WhatsApp enquiries and a Supabase-authenticated admin panel.

## Features
- Public catalogue at `/` with product code, name, size, availability and image.
- WhatsApp enquiry button prefilled with the selected product details (`+91 70381 70065`).
- Admin login at `/admin` using Supabase Auth.
- Admin can add, edit and delete catalogue products and upload frame images.
- Product data is stored in Supabase; changes appear on the public catalogue after refresh.

## 1. Supabase setup

Your existing `public.products` table should contain these columns:

| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key, default `gen_random_uuid()` |
| product_code | text | Unique product number; add a UNIQUE constraint |
| name | text | Required |
| size | text | Required |
| availability | text | Required |
| image_url | text | Nullable |
| created_at | timestamptz | Default `now()` |

Create a public Storage bucket named **frame-images**. Set the bucket to Public so catalogue visitors can view images. Configure Storage policies so only your authenticated admin can upload, update or delete objects. Public read access is required for the bucket.

### Row Level Security (RLS)
Enable RLS on `public.products`. Public visitors need SELECT access. Authenticated admin access must be restricted to your admin identity for INSERT, UPDATE and DELETE. Do not allow all authenticated users to write.

The frontend intentionally does not contain an admin password or secret API key. Sign-in uses Supabase Auth. The database and storage RLS policies are the actual authorization boundary; hiding admin controls in the UI is not security.

If you previously created policies that check a specific admin email, verify the email exactly matches the Supabase Auth user you will sign in with. Review existing policies before adding duplicates.

## 2. Configure environment variables

Copy `.env.example` to `.env` for local development and fill in:

- `VITE_SUPABASE_URL`: Project URL from Supabase Project Settings → API Keys.
- `VITE_SUPABASE_PUBLISHABLE_KEY`: Publishable key from the same page.

Never put a Supabase secret key or database password in a `VITE_` variable or commit it to GitHub.

## 3. Run locally

```bash
npm install
npm run dev
```

Open the local URL shown by Vite. Build check:

```bash
npm run build
```

## 4. Push to GitHub

Create a public GitHub repository named `hauslystudio-catalogue`. Extract this project ZIP and upload/push the files in its root. Do not upload `.env`.

## 5. Deploy on Cloudflare Pages

1. In Cloudflare Dashboard, open Workers & Pages → Create → Pages → Connect to Git.
2. Select the `hauslystudio-catalogue` GitHub repository.
3. Framework preset: **Vite**.
4. Build command: `npm run build`.
5. Build output directory: `dist`.
6. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` under Settings → Environment variables for Production (and Preview if needed).
7. Deploy.
8. Set the project name to `hauslystudio` if available, which gives `hauslystudio.pages.dev`.

### SPA routing
The included `public/_redirects` file rewrites app routes to `index.html`, so `/admin` works on Cloudflare Pages.

## 6. Create the admin login

In Supabase Dashboard → Authentication → Users, create or invite your admin email and set a strong password. Sign in at `/admin` using that email and password. Do not reuse a password previously shared in chat.

## Troubleshooting
- **No products appear:** check that the `products` table has rows and public SELECT RLS policy is enabled.
- **Login succeeds but save fails:** inspect RLS policies for the signed-in admin and the `products` table.
- **Image upload fails:** check that `frame-images` exists, is public for reads, and has admin-only INSERT policy.
- **Refresh on `/admin` gives 404:** verify `public/_redirects` was included in the deployed build.
