# LexVista Law Partners LLP – website

A plain HTML / CSS / JavaScript site. No build step and no server of its own.
Enquiries from the booking form are stored in a free Supabase database, and the firm reads them
on a private dashboard at `/admin/login/`.

## Contents
- Public site: home, 4 practice-area pages, 2 advocate pages, booking form, legal pages (English + Hindi on the home page, menu, footer and booking form).
- Firm dashboard: `admin/login/` (sign in) and `admin/` (enquiries: search, filter by status or advocate, move between New / Contacted / Scheduled / Closed, Delete, Export CSV).

## 1. Put it on GitHub Pages (about 5 minutes)
1. Create a new public repository on GitHub (for example `lexvista`).
2. Click **Add file → Upload files** and drag in **everything in this folder**, including the
   folders `assets`, `admin`, `book`, `practice-areas`, `advocates`, `supabase` and the rest.
   Drag the folders themselves. Commit.
3. Open **Settings → Pages**. Under **Build and deployment** choose **Deploy from a branch**,
   branch **main**, folder **/ (root)**, then Save.
4. After a minute the site is live at `https://YOUR-USERNAME.github.io/lexvista/`.

## 2. Fill in the firm's details
Edit `assets/site-config.js` on GitHub (pencil icon): phone, WhatsApp, email, address, hours and map
link. Each `[CONFIRM: ...]` placeholder on the site is replaced automatically, and the Call /
WhatsApp / Directions buttons appear. A value left empty keeps its placeholder.

## 3. Turn on the enquiry database and dashboard (about 10 minutes, free)
GitHub Pages cannot store data, so enquiries go to a free Supabase project.
1. Sign up at supabase.com, click **New project**, choose a region near India (for example Mumbai),
   set a database password and wait until it is ready.
2. Open `supabase/setup.sql` from this folder. Replace `admin@lexvista.in` (3 places) with the firm's
   real admin email. Copy the whole file, open **SQL Editor → New query** in Supabase, paste and **Run**.
3. **Authentication → Users → Add user → Create new user.** Use the same email, a strong password,
   and tick **Auto Confirm User**.
4. **Authentication → Sign In / Providers**: turn **OFF "Allow new users to sign up"**.
5. **Project Settings → API**: copy the **Project URL** and the **anon / publishable** key into
   `supabaseUrl` and `supabaseKey` in `assets/site-config.js`. Commit.
   The anon key is meant to be public: the rules from step 2 let visitors only ADD an enquiry,
   and only the admin email can read, change or delete. Never put the `service_role` key anywhere in this site.
6. Test: send an enquiry from the Book page, then open `/admin/login/` and sign in.

Good to know:
- The free Supabase plan pauses a project after about a week with no use. Opening the dashboard wakes it.
- Add a second staff member: create the user (step 3) and add their email to the three
  `array['...']` lists in the policies (SQL Editor, or re-run the file with both emails).
- Enquiries are personal data. Fill in the privacy policy blanks (region and retention period).

## Before you publish: review these
- Advocate pages show `[CONFIRM: ...]` placeholders (enrolment, education, languages, courts).
- The practice-area text, Disclaimer, Privacy policy and Terms are DRAFTS. The firm's advocates must
  review and approve them, including the Bar Council of India advertising rules.
- Visitors see a notice they must accept on first visit (remembered for 30 days).

## Notes
- Hindi wording is in `assets/app.js` (the `HI` list); other pages are English only.
- Fonts load from Google Fonts. If they cannot load, the site falls back to Georgia and system fonts.
- With a custom domain, add a `sitemap.xml` with your real address.

## Hero photo (optional)
Put a photo (for example a Lady Justice statue you have the rights to use) at `assets/hero.jpg`. It replaces the line drawing in the home-page hero automatically. If the file is missing, the drawing stays.
