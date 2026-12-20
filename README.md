# Hausly Studio Catalogue

A responsive React/Vite public frame catalogue with WhatsApp enquiries and a Supabase-authenticated admin panel.

## Public catalogue
- Public catalogue at `/` with product code, name, size, price, availability and image.
- Product ordering: Available first, then Made to order, Coming soon, Out of stock, and other statuses.
- Search by product number, name, or size.
- WhatsApp enquiry button prefilled with selected product details (`+91 70381 70065`).

## Admin
- Admin panel at `/admin`.
- The requested display username defaults to `Hauslystudio.in`.
- Sign-in is validated against Supabase Auth, and the signed-in user UUID must match `VITE_SUPABASE_ADMIN_USER_ID`.
- Admin can add, edit and delete catalogue products, set a price, and upload frame images. Uploaded images are center-cropped and resized to exactly 1169 × 1557 pixels before storage.
- Product code uniqueness is enforced by a database unique index.
- Product data is stored in Supabase. Supabase Realtime refreshes already-open public catalogues when products are added, edited or deleted (once the table is enabled in the Realtime publication).
- Database and Storage Row Level Security (RLS) are the actual security boundary; frontend checks are only an additional UI guard.

## Supabase setup

The existing `public.products` table should contain these columns:

| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key, default `gen_random_uuid()` |
| product_code | text | Unique product number |
| name | text | Required |
| size | text | Required |
| availability | text | Required |
| price | numeric(10,2) | Required; defaults to 0 for existing products |
| image_url | text | Nullable |
| created_at | timestamptz | Default `now()` |

### 1. Create the Supabase Auth admin
1. Open Supabase Dashboard → Authentication → Users.
2. Create the admin user with an email address and a newly chosen strong password.
3. Copy the user's UUID from the Users list.
4. The public login form shows the username `Hauslystudio.in`; Supabase Auth itself authenticates with the configured email behind that username.

The password previously pasted into chat should not be reused. Do not put any password into frontend environment variables or GitHub.

### 2. Apply database and Storage policies
1. Open the repository file `supabase_setup.sql`.
2. Replace every `REPLACE_WITH_ADMIN_AUTH_USER_UUID` with the Auth user's UUID.
3. Review the policy query at the top of the script. The script removes all existing write policies on `public.products` before creating single-admin policies. Use it only if this table is dedicated to this catalogue.
4. Before running, review existing `storage.objects` policies. Remove any older broad policy that would also allow other users to write to the `frame-images` bucket; permissive Supabase policies combine with OR.
5. Run the edited SQL in Supabase → SQL Editor.

The script enables public product reads, restricts product writes to the configured admin UUID, enables Supabase Realtime for live product changes when the standard publication exists, creates the public `frame-images` bucket, and grants public image reads with admin-only image writes.

### 3. Cloudflare environment variables
Set these for Production in Workers & Pages → your project → Settings → Variables and Secrets:

| Variable | Value |
|---|---|
| `VITE_SUPABASE_URL` | Supabase Project URL, e.g. `https://YOUR_PROJECT.supabase.co` (do not add `/rest/v1/`) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |
| `VITE_SUPABASE_ADMIN_EMAIL` | Email address of the Supabase Auth admin user |
| `VITE_SUPABASE_ADMIN_USER_ID` | UUID of the same Supabase Auth admin user |
| `VITE_ADMIN_USERNAME` | `Hauslystudio.in` (optional; this is the default) |

The frontend reads `VITE_SUPABASE_PUBLISHABLE_KEY`, not `VITE_SUPABASE_ANON_KEY`. Never use a Supabase secret/service-role key in a `VITE_` variable or public GitHub repository. The admin UUID and email are visible client-side and are identifiers, not secrets; RLS is what protects write access.

### 4. Deploy
The project has been configured previously with Cloudflare Workers & Pages. Keep:
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/`

Commit/push or merge the feature changes into the production branch watched by Cloudflare to trigger a deployment. Confirm the new environment variables are set for Production and redeploy. The `public/_redirects` file provides an SPA fallback for routes such as `/admin`.

## Local development
```bash
npm install
npm run dev
npm run build
```
Do not commit a real `.env` file.
