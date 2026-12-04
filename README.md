# BME — Body, Mind, Energy

The BME website is built with Next.js and Supabase Auth.

The site has dedicated pages for Fitness, Wellness, Membership, Book a Coach, Education, Online Programmes, BME Talks, Media, Community, Corporate Wellness, Shop, About, and Contact, alongside the homepage and member account pages.

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Add your Supabase project URL to `NEXT_PUBLIC_SUPABASE_URL` and its publishable key to `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Legacy anon keys are also accepted via `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Never put a Supabase secret or service-role key in the browser or commit it to the repository.
4. Set `NEXT_PUBLIC_SITE_URL` to the origin where the app runs, such as `http://localhost:3000`.
5. In Supabase Authentication URL settings, set the Site URL to that origin and add both `${NEXT_PUBLIC_SITE_URL}/auth/callback` and `${NEXT_PUBLIC_SITE_URL}/auth/callback?next=%2Freset-password` to the allowed redirect URLs.
6. Run `npm run dev`.

New members sign up with their name, email, and password. When Supabase email confirmation is enabled, they must follow the confirmation email before logging in.

Members can request a password-reset link from the login page. The link returns through `/auth/callback` and opens the new-password form. Configure Supabase email delivery and allow the recovery redirect URL above before testing password recovery.

## Member dashboard

Members can view their membership pass and status, manage their training profile, and track workouts from `/account`. Class booking and the separate progress log are not currently exposed in the member dashboard; contact BME to confirm class availability.

## Member training profiles

Run `supabase/member-profiles.sql` in the Supabase SQL Editor to enable optional phone, age, sex, weight, height, training goal, experience, weekly availability, and movement-limitations fields. Members enter height in inches; the existing database column stores it in centimeters for compatibility. Their profile shows saved personal details and a live BMI estimate as weight and height are edited. BMI is informational, not medical advice. Members control what they share. Row-level security lets each member read and update only their own profile; accounts with the trusted `app_metadata.role = "admin"` claim can read profiles at `/admin/members` so BME can plan classes and coaching. Treat profile information as confidential and use it only for exercise planning. It is not a medical record or a substitute for professional medical advice.

## Membership passes, payments, and attendance

Run `supabase/member-memberships.sql` after `supabase/member-profiles.sql`. It adds a sequential `BME-000001`-style number and random QR token to existing and newly registered accounts, plus private membership, manual payment, and attendance tables with row-level security. Published plans are Daily — 24-hour access (NGN 1,500), 7 days — flexible access (NGN 6,000, selected within two weeks), 21 days — consecutive access (NGN 11,000), Monthly — one calendar month (NGN 17,000), 31 days — flexible access (NGN 25,000, selected within two months), and 3 months — consecutive access (NGN 40,000). Plan requests go to WhatsApp; the site does not take payment or automatically activate a subscription. An admin records confirmed payments and updates the member's plan, status, and expiry at `/admin/members`. Flexible-day schedules are coordinated manually; the current membership record tracks a plan and expiry date, not remaining visit-days. Members see their current pass, status, payments, and check-ins in `/account`. The login page includes a staff check-in shortcut that requests camera access after it is clicked and opens the protected check-in flow after scanning a pass; staff authentication is still required. Camera scanning requires browser permission and HTTPS in production; localhost works for development. Only active, unexpired memberships can be checked in. During QR check-in, staff choose a workout type and record it with the attendance event.

## Install BME and track workouts

Run `supabase/member-workouts.sql` in the Supabase SQL Editor to enable private workout history. The signed-in account page can be installed from a supported mobile browser as a PWA. Workout tracking is opt-in and runs only while a workout is active: members can log activity and duration, estimate steps from phone motion, record GPS distance, optionally save their GPS route, and connect compatible Bluetooth heart-rate monitors where the browser supports Web Bluetooth. Phone step counts are estimates. Browser, device, Bluetooth, permission, and background-execution support varies; keep the app open during a workout. GPS routes are private to the member and are not available to admins. Workout data is private to the member. Use a secure HTTPS deployment for mobile sensor permissions.

The music shortcut opens YouTube Music separately. YouTube Music does not offer a supported public embedded streaming player for this app to play its catalogue inside the BME dashboard; in-app streaming would require a provider-supported integration or licensing arrangement.

## Manage shop products

Run `supabase/shop-management.sql` in the Supabase SQL Editor. It creates the product catalogue, seeds the current BME products and prices, creates the public product-image bucket, and applies row-level security so only admins can change products or upload images.

Grant admin access only to trusted staff accounts. In `supabase/grant-admin-role.sql`, replace the example email with the exact Supabase Auth sign-in email, then run the script as the project owner in Supabase SQL Editor. It updates the protected `raw_app_meta_data` claim used by the website and its Row Level Security policies, and stops if the account does not exist. Do not grant the role through User Metadata; users can edit their own User Metadata. After a successful grant, the user must sign out and back in so the new claim is included in the session.

Open `/admin/shop` to create products, edit descriptions and NGN prices, change display order, publish or hide items, and upload JPG, PNG, or WebP images up to 5 MB. Open `/admin/members` to review training profiles members choose to share. Product images are public for storefront display; uploads and catalogue changes are restricted to admins. No service-role key is needed in the website.

## Manage website content

Run `supabase/site-content.sql` in the Supabase SQL Editor to enable the website content manager and public media bucket. Open `/admin` (or `/admin/content`) to edit shared contact details, the homepage, featured programs, page headings and introductions, and membership prices. Changes are saved to Supabase and read by the public site. The current content editor uses the existing site layout; it does not rearrange page sections.

If Supabase is temporarily unreachable, public pages use the bundled default site copy and log the connection failure on the server. Admin content updates require Supabase to be available.

The `/shop` cart saves in the visitor's browser and opens a WhatsApp order message addressed to the number configured in the website settings. BME confirms availability, delivery fees, and payment instructions in chat. The site does not take payment or reserve inventory.

The wider BME brief includes current, planned, and potential offerings. Each page labels catalogue items as available, enquiry-only, coming soon, or future development. Do not treat all catalogue entries as live services, stocked products, or scheduled events.

Membership prices are denominated in NGN. The site can display approximate conversions using exchange-rate data; converted amounts are estimates. No online payment is collected yet.

## Go-live checklist

Before launch, apply the scripts from the `supabase` directory in the Supabase SQL Editor: `member-profiles.sql`, `member-memberships.sql` (rerun it to add workout types to attendance), `member-workouts.sql`, `member-data.sql`, `shop-management.sql`, and `site-content.sql`. Run `update-membership-plans.sql` afterward only if a `public` row already exists in `site_content`; without that row, the website uses its default plans. Run `update-fitness-programs.sql` after deploying the updated code if the `public` content row already exists, so the editable homepage and Fitness page show the current programme descriptions. Grant the intended staff account using `grant-admin-role.sql`, then have that user sign out and back in.

### Deploy this project to Vercel

1. Import the GitHub repository and deploy the branch containing the current site code. Vercel's project must be connected to the repository and branch that include the Membership and Shop routes.
2. In Vercel project settings, add these environment variables for Production. Use the values from the same Supabase project that contains the BME tables. The publishable key is public; never use a Supabase secret or service-role key here.

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-supabase-publishable-key>
   NEXT_PUBLIC_SITE_URL=https://bme-project-nu.vercel.app
   ```

3. In Supabase Authentication URL settings, set the Site URL to `https://bme-project-nu.vercel.app` and add these allowed redirect URLs:
   - `https://bme-project-nu.vercel.app/auth/callback`
   - `https://bme-project-nu.vercel.app/auth/callback?next=%2Freset-password`
4. Save the environment variables and redeploy the Vercel Production deployment; Next.js reads these public variables at build time. Then check `/login`, `/membership`, and `/shop` on the deployed domain, followed by sign-up, email confirmation, sign-in, and password reset.

For Vercel Preview deployments, set a Preview-specific `NEXT_PUBLIC_SITE_URL` and allow that preview callback origin in Supabase before testing email sign-in or password reset there. The ignored local `.env.local` file only configures this computer; it does not configure Vercel.

Set the deployed `/auth/callback` and password-recovery callback URLs in Supabase Auth settings, configure email delivery, then test membership status, QR check-in, and mobile workout permissions on the deployed site. QR scans and phone sensors require the HTTPS origin to work from members' phones.

Membership requests currently go to WhatsApp; staff confirm payment and update membership status manually. Online payment processing, automatic renewals, and in-app music streaming are not part of this release.
