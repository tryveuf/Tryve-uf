-- =====================================================================
-- Tryves produkter. Kör EFTER schema.sql (SQL Editor → New query → Run).
-- Filen går att köra igen: befintliga produkter uppdateras, och produkter
-- som inte finns med här döljs i butiken (active = false) i stället för att
-- raderas, så att gamla ordrar fortfarande hänger ihop.
--
-- Flare tights finns i tre färger. Varje färg är en egen produkt (så att
-- färgen syns i ordern, t.ex. "Flare tights – Vinröd"), och produktsidan
-- visar färgerna som ett val (se src/client/productInfo.ts).
--
-- Varianterna är storlek och längd, t.ex. "M Regular". Varje kombination har
-- eget lager. Produktsidan visar dem som två val: Storlek och Längd.
--
-- Ändra sedan namn, pris, text och lager i Supabase Table Editor
-- (tabellerna "products" och "product_sizes"). Priser är hela kronor inkl. moms.
-- =====================================================================

insert into products (id, name, description, price_sek, image, gallery, featured, active, sort_order, variant_label) values
  ('flare-tights-svart', 'Flare tights – Svart',
   'Flare tights med hög midja och utsvängda ben, med TRYVE i vitt på midjebandet.',
   379, '/bilder/flare-tights/svart.jpg', '{}', true, true, 10, 'Storlek'),
  ('flare-tights-vinrod', 'Flare tights – Vinröd',
   'Flare tights med hög midja och utsvängda ben, med TRYVE i vitt på midjebandet.',
   379, '/bilder/flare-tights/vinrod.jpg', '{}', true, true, 20, 'Storlek'),
  ('flare-tights-morkgron', 'Flare tights – Mörkgrön',
   'Flare tights med hög midja och utsvängda ben, med TRYVE i vitt på midjebandet.',
   379, '/bilder/flare-tights/morkgron.jpg', '{}', true, true, 30, 'Storlek')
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

-- Dölj alla andra produkter (t.ex. den tidigare "flare-tights" i XS–XL).
update products set active = false
 where id not in ('flare-tights-svart', 'flare-tights-vinrod', 'flare-tights-morkgron');

insert into product_sizes (product_id, size, stock, sort_order)
select p.id, v.size, 10, v.sort_order
  from (values ('flare-tights-svart'), ('flare-tights-vinrod'), ('flare-tights-morkgron')) as p(id)
 cross join (values
   ('S Short', 1), ('S Regular', 2),
   ('M Short', 3), ('M Regular', 4),
   ('L Short', 5), ('L Regular', 6)
 ) as v(size, sort_order)
-- Lagret ändras inte om raden redan finns, men ordningen uppdateras.
on conflict (product_id, size) do update set sort_order = excluded.sort_order;
