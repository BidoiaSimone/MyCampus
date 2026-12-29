-- MyCampus: le piantine dei piani di Gamma
-- I PNG stanno in supabase/storage/floor-plans/gamma/ e si caricano nel bucket con
-- `bunx supabase seed buckets` (in locale) e `bunx supabase seed buckets --linked` (in cloud).
-- Sono generati da scripts/floor-plans/gamma.py (istruzioni in build.py), ricalcati dal PDF del
-- piano di evacuazione di Gamma (due pagine, tutte e due "Piano terra"), semplificati.
--
-- Gamma sono due stecche affiancate, ognuna un piano a level 0:
-- - Gamma OFF: le officine (pagina 2: officina, falegnameria, saldatura, soffieria, lab. elettrico);
-- - Gamma LAB: i laboratori G0LabR1–R5, gli uffici G0Uff1–4 e i locali CIS (pagina 1).
-- Sul PDF le due stecche sono disegnate ruotate di 90° l'una rispetto all'altra: la piantina di LAB
-- è girata di 90° in senso antiorario, così tutte e due sono orizzontali e nello stesso verso
-- (la corte esterna di LAB e la rientranza di OFF, che si guardano, stanno in basso e in alto).
-- Gamma non ha ancora luoghi, quindi niente plan_x / plan_y qui.

update public.building_floors as f set
  plan_light_path = p.light,
  plan_dark_path  = p.dark,
  plan_width      = p.width,
  plan_height     = p.height
from (values
  ('gamma', 'Gamma OFF', 'gamma/gamma-off-light.png', 'gamma/gamma-off-dark.png', 2120, 1098),
  ('gamma', 'Gamma LAB', 'gamma/gamma-lab-light.png', 'gamma/gamma-lab-dark.png', 2120, 1035)
) as p(building, label, light, dark, width, height)
where f.id = private.floor_id(p.building, p.label);
