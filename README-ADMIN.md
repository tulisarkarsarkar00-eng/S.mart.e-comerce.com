# S.mart — Full Admin Dashboard Package

This package includes the S.mart storefront, a separate admin dashboard, product and image management, customer order requests, order status tracking, editable website text, Supabase SQL setup, and deployment instructions.

## What is included

- Public catalogue with search, category filters, product details, prices, and WhatsApp order links.
- Admin sign-in using Supabase Auth.
- Admin allowlist: only users explicitly added to `admin_users` can open admin data.
- Products: add, edit, delete, show/hide, edit price/category/description/authenticity note/sort order, upload image (up to 5 MB).
- Orders: view incoming requests, see item/quantity/total, update Pending / Confirmed / Completed / Cancelled.
- Website content: edit hero text, founder name, contact number, store notice, schedule, and authenticity text in the database.
- SQL schema with Row Level Security (RLS) policies.
- Existing 12 catalogue entries are seeded by `supabase-seed-products.sql`.

## Important: this is a real backend-connected app, but you must connect your own Supabase project

A ZIP cannot contain your private database, admin account, or secret keys. GitHub Pages is static hosting, so it cannot securely run a private admin database by itself. Supabase provides the database, login, and image storage. Until the setup below is complete, the public site uses its local catalogue fallback and the admin login will show a setup message.

## Setup (one time)

1. Have a parent/guardian help create a Supabase project at https://supabase.com/ and keep account access private.
2. In Supabase, open **Project Settings → API**. Copy the **Project URL** and **anon/public key** only.
3. Open `supabase-config.js` and replace the two placeholder strings. Do not paste a `service_role` key here. Never share it.
4. In Supabase **SQL Editor**, run `supabase-schema.sql` first, then run `supabase-seed-products.sql`.
5. In Supabase **Authentication → Users**, create the admin login email/password. Use a strong, unique password; do not share it.
6. Copy that user's UUID from Authentication → Users. In SQL Editor run:

   ```sql
   insert into public.admin_users(user_id)
   values ('PASTE_THE_AUTH_USER_UUID_HERE');
   ```

7. Upload the complete folder contents to the root of the GitHub repository that publishes the S.mart website. Keep `assets/` as a folder. Do not upload just `index.html`.
8. Open `https://YOUR-GITHUB-USERNAME.github.io/YOUR-REPOSITORY/admin.html` and sign in with the account created in step 5.

## How to use the dashboard

- **Products** → Add product to create a new item. Edit changes name, category, selling price, unit note, description, authenticity note, image, sort order, and visibility.
- **Orders** → New customer requests appear as Pending. Review each request and set its status. A status change is not a payment or proof of handover.
- **Website content** → Save text fields to update the database. (The current package exposes the fields for management; the public page's fixed copy can be wired to these settings in the next iteration if you want live text replacement across all sections.)

## Privacy and safety notes

- The order form collects only a name, optional class, optional contact, chosen product, and quantity. It does not ask for student ID, gender, password, payment data, or home address.
- Only collect information that is actually needed. Because this store is student-focused, involve a parent/guardian and follow school rules.
- Public visitors can submit order requests, but cannot read orders. Only allowlisted admins can view or change orders and products.
- Public order insertion can still receive spam. For a public launch with real customers, add CAPTCHA / rate limiting or a server-side Edge Function before relying on it for business operations.
- Do not put Supabase service-role keys, passwords, or private admin credentials in the ZIP, GitHub repository, screenshots, or chat.
- Review product authenticity and photos before publishing. The Venusaur Holo listing intentionally uses a neutral placeholder because the provided assets did not include a verified Venusaur photo; it no longer reuses the Mega Card photo.

## Troubleshooting

- **Admin says setup required:** check the Project URL and anon key in `supabase-config.js`.
- **Admin login works but says not allowlisted:** add the signed-in user's UUID to `public.admin_users` using the SQL above.
- **Product save/image upload denied:** confirm the SQL schema and storage policies were run, and that the user is allowlisted.
- **No live products:** run `supabase-seed-products.sql`; if the products table is empty, the public page falls back to the included catalogue.
- **Orders do not submit:** confirm the orders table and public insert RLS policy exist. The WhatsApp links remain available as a fallback.

## Deployment checklist

- [ ] Supabase project created with adult guidance.
- [ ] Project URL and anon/public key added to `supabase-config.js`.
- [ ] Schema SQL executed.
- [ ] Product seed SQL executed.
- [ ] Admin user created in Supabase Auth.
- [ ] Admin UUID added to `admin_users`.
- [ ] Full ZIP extracted and all files uploaded to GitHub Pages repository.
- [ ] Test admin login, add/edit/hide a test product, and submit a test order.
- [ ] Remove test orders/products before launch.

S.mart is an independent catalogue and is not affiliated with or endorsed by The Pokémon Company. Pokémon is a trademark of its respective owner.
