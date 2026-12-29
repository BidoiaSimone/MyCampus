-- MyCampus: le piantine dei piani di Beta
-- I PNG stanno in supabase/storage/floor-plans/beta/ e si caricano nel bucket con
-- `bunx supabase seed buckets` (in locale) e `bunx supabase seed buckets --linked` (in cloud).
-- Sono generati da scripts/floor-plans/beta.py (istruzioni in build.py), ricalcati dal PDF dei
-- piani di evacuazione dell'Edificio Beta (5 pagine: interrato, terra, primo, secondo, terzo),
-- semplificati.
--
-- Verso: quello del piano terra, con la facciata lunga e dritta in alto e il lato inclinato a
-- ovest (a sinistra). Sul PDF i piani 1, 2 e 3 sono disegnati ruotati di 180° e l'interrato in
-- verticale: le piantine li girano, così tutti i piani hanno lo stesso verso.
-- Ai piani 1–3 è disegnato anche il ballatoio esterno (sud e ovest) con la scala esterna.
-- Nell'interrato restano fuori il cunicolo impianti e le prese d'aria fuori dal muro est; in
-- fondo agli archivi il PDF taglia il disegno con la cornice, e la piantina si ferma lì.
-- Beta non ha ancora luoghi, quindi niente plan_x / plan_y qui.

update public.building_floors as f set
  plan_light_path = p.light,
  plan_dark_path  = p.dark,
  plan_width      = p.width,
  plan_height     = p.height
from (values
  ('beta', 'Beta -1', 'beta/beta-m1-light.png', 'beta/beta-m1-dark.png', 2120, 825),
  ('beta', 'Beta 0',  'beta/beta-0-light.png',  'beta/beta-0-dark.png',  2120, 818),
  ('beta', 'Beta 1',  'beta/beta-1-light.png',  'beta/beta-1-dark.png',  2120, 846),
  ('beta', 'Beta 2',  'beta/beta-2-light.png',  'beta/beta-2-dark.png',  2120, 850),
  ('beta', 'Beta 3',  'beta/beta-3-light.png',  'beta/beta-3-dark.png',  2120, 859)
) as p(building, label, light, dark, width, height)
where f.id = private.floor_id(p.building, p.label);
