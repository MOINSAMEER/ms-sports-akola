# MS Sports Akola

Next.js storefront with a Supabase backed administration area at `/admin`.

## Supabase setup

1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the Supabase project API settings. These are public client values; never add a service role or secret key to this app.
2. In the Supabase Dashboard, open **SQL Editor → New query**, paste `supabase/migrations/20261202000000_catalog_admin.sql`, and click **Run**. The migration creates tables only when absent and does not delete catalog rows. It enables RLS, applies policies, and creates or configures the `product-images` bucket.
3. Open **Authentication → Users → Add user → Create new user**. Create the administrator account yourself; the app has no public signup flow. Copy that user's UUID from the user details.
4. In **SQL Editor → New query**, run `insert into public.admin_users (user_id) values ('<AUTH_USER_UUID>');` after replacing the placeholder with the copied UUID. This allowlists the user for admin access.
5. Start the app with `npm run dev`, sign in at `/admin/login`, and create the top-level categories and subcategories in **Categories** before adding products.

To verify setup in **Database → Tables**, confirm `admin_users`, `categories`, `products`, and `product_images` exist and show RLS enabled. Select each table and inspect its **Policies** tab for the policies from the migration. In **Storage → Buckets**, confirm `product-images` is public with a 5 MB file limit and JPEG, PNG, WebP, and AVIF allowed; inspect **Policies** for the admin-only insert, update, and delete rules. Public bucket reads are intentional for storefront product images, so any image object URL is directly readable. Catalog rows are public only when the product and its categories are active/visible; only allowlisted authenticated admins can mutate catalog records or upload, replace, and remove image objects.

The role check is repeated on the server for every admin API mutation, and the database and Storage policies independently require an authorised admin. Uploads accept JPEG, PNG, WebP and AVIF files up to 5 MB each, with a maximum of 10 images per product. No Supabase credentials are included in the repository.

## Development

```bash
npm run dev
npm run lint
npm run build
```

When Supabase is configured, visible products load from PostgreSQL and their images from Storage. If the public project settings are not present, the existing demo catalog continues to render.

## Cloudflare Workers (OpenNext)

This project uses the official OpenNext Cloudflare adapter. For local Worker-runtime preview, copy `.dev.vars.example` to `.dev.vars`; it contains only `NEXTJS_ENV=development`, so Next.js loads your ignored `.env.local` values. Then run:

```bash
npm run preview
```

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in Cloudflare Workers **Build variables and secrets** and in the Worker's **Settings → Variables and Secrets** before deployment. These public client values are needed during build and at runtime. Do not add a Supabase service-role/secret key. The `.env.local` and `.dev.vars` files remain local and ignored by Git.

`npm run deploy` is available for deployment when you are ready; it has not been run. `npm run cf-typegen` regenerates Cloudflare binding types when bindings are added.
