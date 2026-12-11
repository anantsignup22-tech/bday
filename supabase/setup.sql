-- ════════════════════════════════════════════════════════════════
--  Birthday site — Supabase setup
--  Run this once in: Supabase dashboard → SQL Editor → New query → Run
-- ════════════════════════════════════════════════════════════════

-- 1) Who is allowed to edit. After creating your login user
--    (Authentication → Users → Add user), run the INSERT at the bottom.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;
-- admins can see their own row (used by the editor to confirm access); nobody can write via the API
drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins
  for select to authenticated using (user_id = auth.uid());

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- 2) The site content (a single JSON row with id = 'main')
create table if not exists public.site_content (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;

drop policy if exists "anyone can read content" on public.site_content;
create policy "anyone can read content" on public.site_content
  for select to anon, authenticated using (true);

drop policy if exists "admins insert content" on public.site_content;
create policy "admins insert content" on public.site_content
  for insert to authenticated with check (public.is_admin());

drop policy if exists "admins update content" on public.site_content;
create policy "admins update content" on public.site_content
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- live updates: open pages refresh automatically when you save
do $$ begin
  alter publication supabase_realtime add table public.site_content;
exception when duplicate_object then null; end $$;

-- 3) Photo storage: public bucket, only admins can upload/replace/delete
insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do update set public = true;

drop policy if exists "admins upload photos" on storage.objects;
create policy "admins upload photos" on storage.objects
  for insert to authenticated with check (bucket_id = 'photos' and public.is_admin());

drop policy if exists "admins update photos" on storage.objects;
create policy "admins update photos" on storage.objects
  for update to authenticated using (bucket_id = 'photos' and public.is_admin());

drop policy if exists "admins delete photos" on storage.objects;
create policy "admins delete photos" on storage.objects
  for delete to authenticated using (bucket_id = 'photos' and public.is_admin());

-- 4) Make yourself an admin — replace the email with the user you created, then run:
-- insert into public.admins (user_id)
--   select id from auth.users where email = 'YOUR-LOGIN-EMAIL@example.com';
