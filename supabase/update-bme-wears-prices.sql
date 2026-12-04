-- Add or refresh the proposed 2027 BME Wears prices.
-- These prices are marked proposed in the supplied price list; confirm final
-- approval with BME before treating them as final retail prices.
-- Existing uploaded image paths are preserved. Apparel photos are supplied
-- locally by the website for the products with matching design samples.
insert into public.shop_products (slug, name, description, price_ngn, sort_order)
values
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
  ('bme-shorts', 'BME Shorts', 'Training / athletic shorts. Proposed 2027 retail price; confirm available colours and stock with BME.', 14000, 10),
  ('bme-sweater', 'BME Sweater', 'Crewneck sweatshirt. Proposed 2027 retail price; confirm available colours and stock with BME.', 28000, 130)
on conflict (slug) do update
  set name = excluded.name,
      description = excluded.description,
      price_ngn = excluded.price_ngn,
      active = true,
      sort_order = excluded.sort_order,
      updated_at = now();
