-- MyCampus: le piantine dei piani di Delta
-- I PNG stanno in supabase/storage/floor-plans/delta/ e si caricano nel bucket con
-- `bunx supabase seed buckets` (in locale) e `bunx supabase seed buckets --linked` (in cloud).
-- Sono generati da scripts/floor-plans/delta.py (istruzioni in build.py), ricalcati dal PDF dei
-- piani di evacuazione di Delta (02_Piano_Emergenza_CampusDELTA_Planimetrie), semplificati.
--
-- Ogni livello ha due piani: AULE è la parte tonda (con le scale centrali, che servono solo le
-- aule), LAB la parte a punta. Il piano interrato è uno solo e sul PDF è disegnato ruotato di 180°:
-- la piantina lo gira, così ha lo stesso verso dei piani sopra.
-- Delta non ha ancora luoghi, quindi niente plan_x / plan_y qui.

update public.building_floors as f set
  plan_light_path = p.light,
  plan_dark_path  = p.dark,
  plan_width      = p.width,
  plan_height     = p.height
from (values
  ('delta', 'Delta -1',     'delta/delta-m1-light.png',     'delta/delta-m1-dark.png',     2120, 662),
  ('delta', 'Delta AULE 0', 'delta/delta-aule-0-light.png', 'delta/delta-aule-0-dark.png', 2120, 1461),
  ('delta', 'Delta AULE 1', 'delta/delta-aule-1-light.png', 'delta/delta-aule-1-dark.png', 2120, 1474),
  ('delta', 'Delta AULE 2', 'delta/delta-aule-2-light.png', 'delta/delta-aule-2-dark.png', 2120, 1480),
  ('delta', 'Delta AULE 3', 'delta/delta-aule-3-light.png', 'delta/delta-aule-3-dark.png', 2120, 1482),
  ('delta', 'Delta LAB 0',  'delta/delta-lab-0-light.png',  'delta/delta-lab-0-dark.png',  2120, 905),
  ('delta', 'Delta LAB 1',  'delta/delta-lab-1-light.png',  'delta/delta-lab-1-dark.png',  2120, 918),
  ('delta', 'Delta LAB 2',  'delta/delta-lab-2-light.png',  'delta/delta-lab-2-dark.png',  2120, 896),
  ('delta', 'Delta LAB 3',  'delta/delta-lab-3-light.png',  'delta/delta-lab-3-dark.png',  2120, 896)
) as p(building, label, light, dark, width, height)
where f.id = private.floor_id(p.building, p.label);
