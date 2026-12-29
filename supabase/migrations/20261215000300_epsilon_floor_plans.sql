-- MyCampus: le piantine dei piani di Epsilon
-- I PNG stanno in supabase/storage/floor-plans/epsilon/ e si caricano nel bucket con
-- `bunx supabase seed buckets` (in locale) e `bunx supabase seed buckets --linked` (in cloud).
-- Sono generati da scripts/floor-plans/epsilon.py (istruzioni in build.py), ricalcati dal PDF dei
-- piani di evacuazione dell'edificio Epsilon (5 pagine: interrato, terra, primo, secondo, terzo),
-- semplificati.
--
-- Sul PDF la stecca è disegnata in verticale: ogni piano è girato di 90° in senso orario, così il
-- nord (freccia della planimetria) è in alto e la piantina è orizzontale. Tutti i piani hanno lo
-- stesso verso. Ai piani alti la doppia facciata e la passerella di manutenzione sul lato sud
-- restano fuori; al piano terra il portico esterno che attraversa l'edificio è disegnato come
-- spazio aperto. Il piano interrato comprende l'autorimessa (è tutto sulla pagina di Epsilon).

update public.building_floors as f set
  plan_light_path = p.light,
  plan_dark_path  = p.dark,
  plan_width      = p.width,
  plan_height     = p.height
from (values
  ('epsilon', 'Epsilon -1', 'epsilon/epsilon-m1-light.png', 'epsilon/epsilon-m1-dark.png', 2120, 782),
  ('epsilon', 'Epsilon 0',  'epsilon/epsilon-0-light.png',  'epsilon/epsilon-0-dark.png',  2120, 660),
  ('epsilon', 'Epsilon 1',  'epsilon/epsilon-1-light.png',  'epsilon/epsilon-1-dark.png',  2120, 691),
  ('epsilon', 'Epsilon 2',  'epsilon/epsilon-2-light.png',  'epsilon/epsilon-2-dark.png',  2120, 693),
  ('epsilon', 'Epsilon 3',  'epsilon/epsilon-3-light.png',  'epsilon/epsilon-3-dark.png',  2120, 693)
) as p(building, label, light, dark, width, height)
where f.id = private.floor_id(p.building, p.label);

-- Dove stanno i luoghi. Restano senza posizione quelli che sul disegno non si riconoscono:
-- Aula Epsilon 1, 2, 3 (sul cartello le aule del piano terra si chiamano "Aula informatica" e
-- "Aule didattiche", senza numero), Vending machines e Water dispenser (non disegnati).
-- Se un nome non esiste più, la riga non tocca nulla.
update public.places as pl set
  plan_x = p.x,
  plan_y = p.y
from (values
  ('epsilon', 'Epsilon 0', 'Front office Servizi di Campus', 0.5765, 0.2102),
  ('epsilon', 'Epsilon 0', 'Sala studenti',                  0.7196, 0.2102)
) as p(building, label, name, x, y)
where pl.building_id = p.building
  and pl.floor_id = private.floor_id(p.building, p.label)
  and pl.name = p.name;
