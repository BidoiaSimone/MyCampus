-- MyCampus: le prime piantine dei piani (Alfa e Zeta)
-- I PNG stanno in supabase/storage/floor-plans/<edificio>/ e si caricano nel bucket con
-- `bunx supabase seed buckets` (in locale) e `bunx supabase seed buckets --linked` (in cloud).
-- Sono generati da scripts/floor-plans/ (istruzioni in build.py), nello stile della piantina di
-- Alfa 2: ricalcati dai cartelli e dai piani di evacuazione appesi negli edifici, semplificati.
--
-- Alfa -1 e BAS -1 sono un solo piano sul cartello: usano la stessa immagine. Lo stesso per
-- Alfa 2 e BAS 2 (alfa-2: la piantina di riferimento, disegnata a parte, con la sala lettura
-- della biblioteca, le tre sale studio e l'area relax).
-- Zeta A è girata in orizzontale (sul cartello è verticale), così sta bene nel riquadro dell'app.
-- Il primo piano di Zeta A (sala riunioni A e studi Z.A11-Z.A17) non c'era: lo aggiungiamo qui.

-- 1. Il piano che mancava ------------------------------------------------------------------

insert into public.building_floors (building_id, level, label) values
  ('zeta', 1, 'Zeta A 1')
on conflict do nothing;

-- 2. Le piantine -----------------------------------------------------------------------------

update public.building_floors as f set
  plan_light_path = p.light,
  plan_dark_path  = p.dark,
  plan_width      = p.width,
  plan_height     = p.height
from (values
  ('alfa', 'Alfa -1',  'alfa/alfa-m1-light.png', 'alfa/alfa-m1-dark.png', 2120, 1329),
  ('alfa', 'BAS -1',   'alfa/alfa-m1-light.png', 'alfa/alfa-m1-dark.png', 2120, 1329),
  ('alfa', 'Alfa 0',   'alfa/alfa-0-light.png',  'alfa/alfa-0-dark.png',  2120, 1246),
  ('alfa', 'Alfa 2',   'alfa/alfa-2-light.png',  'alfa/alfa-2-dark.png',  2120, 1013),
  ('alfa', 'BAS 2',    'alfa/alfa-2-light.png',  'alfa/alfa-2-dark.png',  2120, 1013),
  ('zeta', 'Zeta A',   'zeta/zeta-a-light.png',  'zeta/zeta-a-dark.png',  2120, 1116),
  ('zeta', 'Zeta A 1', 'zeta/zeta-a-1-light.png','zeta/zeta-a-1-dark.png', 2120, 512),
  ('zeta', 'Zeta B',   'zeta/zeta-b-light.png',  'zeta/zeta-b-dark.png',  2120, 996),
  ('zeta', 'Zeta C',   'zeta/zeta-c-light.png',  'zeta/zeta-c-dark.png',  2120, 1801)
) as p(building, label, light, dark, width, height)
where f.id = private.floor_id(p.building, p.label);

-- 3. Dove stanno i luoghi sulla piantina -----------------------------------------------------
-- Solo quelli che si riconoscono sul cartello. Restano senza posizione: Student office e
-- distributori di Zeta A, distributori di Zeta B, e di Alfa -1 distributori, erogatore d'acqua,
-- raccolta differenziata e ascensore (sul cartello non sono indicati), i luoghi di BAS -1
-- (le sedute della biblioteca non si distinguono) e, in BAS 2, gli acquari Bianco, Nero e Rosso
-- e i due bagni: sulla piantina sono "Sala studio" e "WC" senza dire quale è quale. Se un nome non esiste più, la riga non tocca nulla.

update public.places as pl set
  plan_x = p.x,
  plan_y = p.y
from (values
  -- Zeta A
  ('zeta', 'Zeta A', 'Caffetteria', 0.0891, 0.8389),
  ('zeta', 'Zeta A', 'Aula Studio', 0.1996, 0.6614),
  ('zeta', 'Zeta A', 'Aula 1', 0.4486, 0.4726),
  ('zeta', 'Zeta A', 'Aula 2', 0.4486, 0.2999),
  ('zeta', 'Zeta A', 'Laboratorio 3', 0.6356, 0.2644),
  ('zeta', 'Zeta A', 'Laboratorio 5', 0.7163, 0.3967),
  ('zeta', 'Zeta A', 'Aula 8', 0.4503, 0.1707),
  ('zeta', 'Zeta A', 'Bathroom 1', 0.5438, 0.2579),
  ('zeta', 'Zeta A', 'Bathroom 2', 0.5438, 0.5065),
  -- Zeta B
  ('zeta', 'Zeta B', 'Aula A', 0.0847, 0.5173),
  ('zeta', 'Zeta B', 'Aula B', 0.0847, 0.1852),
  ('zeta', 'Zeta B', 'Aula C', 0.2338, 0.1852),
  ('zeta', 'Zeta B', 'Aula D', 0.2047, 0.5173),
  ('zeta', 'Zeta B', 'Break room', 0.3550, 0.1852),
  ('zeta', 'Zeta B', 'Bathroom', 0.4097, 0.1580),
  -- Alfa -1
  ('alfa', 'Alfa -1', 'Caffetteria', 0.8419, 0.4387),
  ('alfa', 'Alfa -1', 'Aula Studio', 0.8419, 0.5333),
  ('alfa', 'Alfa -1', 'Bathroom 1', 0.8463, 0.6024),
  ('alfa', 'Alfa -1', 'Bathroom 2', 0.8463, 0.6725),
  ('alfa', 'Alfa -1', 'Bathroom 3', 0.9445, 0.5587),
  ('alfa', 'Alfa -1', 'Auditorium Danilo Mainardi', 0.5862, 0.5569),
  ('alfa', 'Alfa -1', 'Sala conferenze "Angelo Antonio Orio Gabriele Zanetto"', 0.4204, 0.8283),
  ('alfa', 'Alfa -1', 'BAS library entrance', 0.2865, 0.3906),
  -- BAS 2
  ('alfa', 'BAS 2', 'Library sitting area', 0.4415, 0.7991)
) as p(building, label, name, x, y)
where pl.building_id = p.building
  and pl.floor_id = private.floor_id(p.building, p.label)
  and pl.name = p.name;
