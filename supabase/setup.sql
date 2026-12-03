-- LexVista enquiry database. Paste this whole file into Supabase > SQL Editor > Run.
-- BEFORE running: replace admin@lexvista.in below (3 places) with the email you will sign in with.

create table if not exists public.enquiries (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  name           text not null check (char_length(name) between 1 and 120),
  mobile         text not null check (char_length(mobile) between 8 and 20),
  email          text check (email is null or char_length(email) <= 160),
  area           text check (area is null or char_length(area) <= 120),
  matter         text check (matter is null or char_length(matter) <= 120),
  advocate       text check (advocate is null or char_length(advocate) <= 80),
  preferred_date date,
  slot           text check (slot is null or char_length(slot) <= 30),
  language       text check (language is null or char_length(language) <= 30),
  message        text check (message is null or char_length(message) <= 500),
  consent        boolean not null default false,
  status         text not null default 'new' check (status in ('new','contacted','scheduled','closed'))
);

alter table public.enquiries enable row level security;

-- Anyone visiting the website may ADD an enquiry (and nothing else).
drop policy if exists "public can submit" on public.enquiries;
create policy "public can submit" on public.enquiries
  for insert to anon
  with check (status = 'new' and consent = true);

-- Only the admin email may read, update or delete.
drop policy if exists "admin can read" on public.enquiries;
create policy "admin can read" on public.enquiries
  for select to authenticated
  using ((auth.jwt() ->> 'email') = any (array['admin@lexvista.in']));

drop policy if exists "admin can update" on public.enquiries;
create policy "admin can update" on public.enquiries
  for update to authenticated
  using ((auth.jwt() ->> 'email') = any (array['admin@lexvista.in']))
  with check ((auth.jwt() ->> 'email') = any (array['admin@lexvista.in']));

drop policy if exists "admin can delete" on public.enquiries;
create policy "admin can delete" on public.enquiries
  for delete to authenticated
  using ((auth.jwt() ->> 'email') = any (array['admin@lexvista.in']));

grant insert on public.enquiries to anon;
grant select, update, delete on public.enquiries to authenticated;
