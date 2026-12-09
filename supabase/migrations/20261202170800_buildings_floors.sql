-- MyCampus: i piani e i luoghi veri dell'edificio Zeta
-- Dati reali, non di esempio: stanno in una migrazione (come campus, edifici e categorie)
-- così arrivano anche in cloud con `supabase db push`. L'edificio 'zeta' esiste già
-- (20261201141000_scientifico_buildings.sql).
--
-- Ordine obbligato: prima i piani, poi i luoghi. Un luogo con un piano si può inserire solo
-- se quel piano esiste in building_floors (vincolo places_building_floor_fkey).
-- Tutto il file gira in una sola transazione: se un insert fallisce, non resta nulla a metà.

-- 1. Piani -------------------------------------------------------------------------------
--
-- level: il numero per ordinare. 0 = piano terra, 1 = primo piano, -1 = interrato.
--        È anche il valore che i luoghi mettono in places.floor.
-- label: il nome sui cartelli quando l'edificio chiama i piani con una lettera (es. 'ZETA B').
--        null se i cartelli usano il numero: l'app lo calcola da level (src/utils/format-floor.ts).
--
-- Più piani possono avere lo stesso level (es. 'Alfa 0' e 'BAS 0'): li distingue label
-- (20261202170700_floors_same_level.sql).
--
-- on conflict: se un piano con lo stesso nome è già stato creato a mano dalla dashboard,
-- la migrazione non fallisce (e non sovrascrive quello che c'è).

insert into public.building_floors (building_id, level, label) values
  ('alfa', -1, 'Alfa -1'),
  ('alfa', -1, 'BAS -1'),
  ('alfa', 0, 'Alfa 0'),
  ('alfa', 0, 'BAS 0'),
  ('alfa', 1, 'Alfa 1'),
  ('alfa', 1, 'BAS 1'),
  ('alfa', 2, 'Alfa 2'),
  ('alfa', 2, 'BAS 2'),
  ('alfa', 3, 'Alfa 3'),
  ('alfa', 4, 'Alfa 4'),
  ('alfa', 5, 'Alfa 5'),
  ('alfa', 6, 'Alfa 6'),
  ('alfa', 7, 'Alfa 7'),
  ('alfa', 8, 'Alfa 8'),
  ('alfa', 9, 'Alfa 9'),
  ('beta', -1, 'Beta -1'),
  ('beta', 0, 'Beta 0'),
  ('beta', 1, 'Beta 1'),
  ('beta', 2, 'Beta 2'),
  ('beta', 3, 'Beta 3'),
  ('gamma', 0, 'Gamma OFF'),
  ('gamma', 0, 'Gamma LAB'),
  ('delta', -1, 'Delta -1'),
  ('delta', 0, 'Delta LAB 0'),
  ('delta', 0, 'Delta AULE 0'),
  ('delta', 1, 'Delta LAB 1'),
  ('delta', 1, 'Delta AULE 1'),
  ('delta', 2, 'Delta LAB 2'),
  ('delta', 2, 'Delta AULE 2'),
  ('delta', 3, 'Delta LAB 3'),
  ('delta', 3, 'Delta AULE 3'),
  ('epsilon', -1, 'Epsilon -1'),
  ('epsilon', 0, 'Epsilon 0'),
  ('epsilon', 1, 'Epsilon 1'),
  ('epsilon', 2, 'Epsilon 2'),
  ('epsilon', 3, 'Epsilon 3'),
  ('zeta', 0, 'Zeta A'),
  ('zeta', 1, 'Zeta B'),
  ('zeta', 0, 'Zeta C'),
  ('eta', 0, 'Eta 0'),
  ('eta', 1, 'Eta 1'),
  ('residenza', 0, 'Residenza Universitaria 0')
on conflict do nothing;


