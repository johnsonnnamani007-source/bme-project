create table if not exists public.site_content (
  id text primary key check (id = 'public'),
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

drop policy if exists "Public can read BME site content" on public.site_content;
create policy "Public can read BME site content"
  on public.site_content for select to anon, authenticated
  using (id = 'public');

drop policy if exists "Admins can manage BME site content" on public.site_content;
create policy "Admins can manage BME site content"
  on public.site_content for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'bme-site-assets',
  'bme-site-assets',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view BME site assets" on storage.objects;
create policy "Public can view BME site assets"
  on storage.objects for select to public
  using (bucket_id = 'bme-site-assets');

drop policy if exists "Admins can upload BME site assets" on storage.objects;
create policy "Admins can upload BME site assets"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'bme-site-assets'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Admins can update BME site assets" on storage.objects;
create policy "Admins can update BME site assets"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'bme-site-assets'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  with check (
    bucket_id = 'bme-site-assets'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Admins can delete BME site assets" on storage.objects;
create policy "Admins can delete BME site assets"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'bme-site-assets'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );
