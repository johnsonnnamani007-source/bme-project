create table if not exists public.shop_products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null check (char_length(name) between 1 and 100),
  description text not null default '' check (char_length(description) <= 1000),
  price_ngn integer not null check (price_ngn > 0),
  image_path text,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.shop_products enable row level security;

drop policy if exists "Public can view active BME shop products" on public.shop_products;
create policy "Public can view active BME shop products"
  on public.shop_products for select to anon, authenticated
  using (
    active
    or coalesce((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
  );

drop policy if exists "Admins can manage BME shop products" on public.shop_products;
create policy "Admins can manage BME shop products"
  on public.shop_products for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

grant select on public.shop_products to anon, authenticated;
grant insert, update, delete on public.shop_products to authenticated;

insert into public.shop_products (slug, name, description, price_ngn, sort_order)
values
  ('bme-shorts', 'BME Shorts', 'Training / athletic shorts. Proposed 2027 retail price; confirm available colours and stock with BME.', 14000, 10),
  ('bme-hoodie', 'BME Hoodie', 'Premium fleece / pullover hoodie. Proposed 2027 retail price; confirm available colours and stock with BME.', 35000, 20),
  ('bme-shirt', 'BME Shirt', 'Round-neck T-shirt in regular or oversized fit. Proposed 2027 retail price; confirm available colours and stock with BME.', 12000, 30),
  ('bme-vest', 'BME Vest', 'Sleeveless gym vest / tank top. Proposed 2027 retail price; confirm available colours and stock with BME.', 10000, 40),
  ('bme-leggings', 'BME Leggings', 'Stretchable, high-waist fitness leggings. Proposed 2027 retail price; confirm available colours and stock with BME.', 18000, 50),
  ('bme-jersey', 'BME Jersey', 'Breathable sports performance jersey. Proposed 2027 retail price; confirm available colours and stock with BME.', 18000, 60),
  ('bme-socks', 'BME Socks', 'One branded pair of sports socks. Proposed 2027 retail price; confirm available colours and stock with BME.', 6000, 70),
  ('bme-standard-towel', 'BME Standard Towel', 'Standard gym towel. Proposed 2027 retail price; confirm availability with BME.', 8000, 80),
  ('bme-bath-towel', 'BME Bath Towel', 'Larger bath towel. Proposed 2027 retail price; confirm availability with BME.', 18000, 90),
  ('bme-joggers', 'BME Joggers', 'Tapered-fit training joggers. Proposed 2027 retail price; confirm available colours and stock with BME.', 22000, 100),
  ('bme-face-cap', 'BME Face Cap', 'BME branded face cap. Proposed 2027 retail price; confirm availability with BME.', 10000, 110),
  ('bme-beanie', 'BME Beanie', 'BME branded beanie. Proposed 2027 retail price; confirm availability with BME.', 8000, 120),
  ('bme-sweater', 'BME Sweater', 'Crewneck sweatshirt. Proposed 2027 retail price; confirm available colours and stock with BME.', 28000, 130),
  ('bme-polo-shirt', 'BME Polo Shirt', '', 15000, 140),
  ('creatine', 'Creatine', '', 50000, 150)
on conflict (slug) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'bme-products',
  'bme-products',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view BME product images" on storage.objects;
create policy "Public can view BME product images"
  on storage.objects for select to public
  using (bucket_id = 'bme-products');

drop policy if exists "Admins can upload BME product images" on storage.objects;
create policy "Admins can upload BME product images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'bme-products'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Admins can update BME product images" on storage.objects;
create policy "Admins can update BME product images"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'bme-products'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  with check (
    bucket_id = 'bme-products'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Admins can delete BME product images" on storage.objects;
create policy "Admins can delete BME product images"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'bme-products'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );
