-- =====================================================================
-- Tryves produkter. Kör EFTER schema.sql (SQL Editor → New query → Run).
-- Filen går att köra igen: befintliga produkter uppdateras, och produkter
-- som inte finns med här döljs i butiken (active = false) i stället för att
-- raderas, så att gamla ordrar fortfarande hänger ihop.
--
-- Ändra sedan namn, pris, text och lager i Supabase Table Editor
-- (tabellerna "products" och "product_sizes"). Priser är hela kronor inkl. moms.
-- =====================================================================

insert into products (id, name, description, price_sek, image, gallery, featured, active, sort_order, variant_label) values
  ('flare-tights', 'Flare tights',
   'Flare tights med hög midja och utsvängda ben. Svarta, med TRYVE i vitt på midjebandet.',
   450, '/bilder/flare-tights/svart-sida.jpg', '{}', true, true, 10, 'Storlek')
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  price_sek = excluded.price_sek,
  image = excluded.image,
  gallery = excluded.gallery,
  featured = excluded.featured,
  active = excluded.active,
  sort_order = excluded.sort_order,
  variant_label = excluded.variant_label;

-- Dölj alla andra produkter (t.ex. tidigare exempelprodukter).
update products set active = false where id <> 'flare-tights';

insert into product_sizes (product_id, size, stock, sort_order) values
  ('flare-tights', 'XS', 10, 1),
  ('flare-tights', 'S', 10, 2),
  ('flare-tights', 'M', 10, 3),
  ('flare-tights', 'L', 10, 4),
  ('flare-tights', 'XL', 10, 5)
-- Lagret ändras inte om raden redan finns, men ordningen uppdateras.
on conflict (product_id, size) do update set sort_order = excluded.sort_order;
