-- MyCampus: le piantine dei piani di Eta
-- I PNG stanno in supabase/storage/floor-plans/eta/ e si caricano nel bucket con
-- `bunx supabase seed buckets` (in locale) e `bunx supabase seed buckets --linked` (in cloud).
-- Sono generati da scripts/floor-plans/eta.py (istruzioni in build.py), ricalcati dal PDF dei
-- piani di evacuazione di Eta (Campus Scientifico - ETA), semplificati.
--
-- Sul PDF la pianta è disegnata ruotata di 90°: la piantina la gira nel verso in cui si leggono
-- i cartelli (ingresso principale e facciata curva vetrata in alto), uguale per i due piani.
-- Il PDF non scrive nomi né codici dei locali: le stanze sono disegnate senza etichetta.
-- La terza pagina del PDF ("ETA RISERVETTE") è un corpo di soli depositi: nessun piano nuovo.
-- Eta non ha ancora luoghi, quindi niente plan_x / plan_y qui.

update public.building_floors as f set
  plan_light_path = p.light,
  plan_dark_path  = p.dark,
  plan_width      = p.width,
  plan_height     = p.height
from (values
  ('eta', 'Eta 0', 'eta/eta-0-light.png', 'eta/eta-0-dark.png', 2120, 2046),
  ('eta', 'Eta 1', 'eta/eta-1-light.png', 'eta/eta-1-dark.png', 2120, 2180)
) as p(building, label, light, dark, width, height)
where f.id = private.floor_id(p.building, p.label);
