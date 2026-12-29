-- MyCampus: piantine di Alfa (piani da -1 a 9) ridisegnate sui piani di emergenza ufficiali
-- (Edificio Alfa, planimetrie 2025) e piano terra di Zeta A ridisegnato sulla pianta CAD del piano
-- di evacuazione (piano operativo del concorso del 21/12/2021, pag. 26).
-- Tutti i piani di Alfa sono nello stesso verso (quello dei cartelli dei piani -1 e 1): i
-- disegni ufficiali dei piani 0 e 2 sono girati di 180°. Correzioni di Simone (14/12): piazza
-- interrata scoperta, caffetteria a est della piazza con i bagni, ingresso BAS (non segreteria),
-- vuoti sul -1 al piano 0, auditorium come gradinata dal piano 0 al palco al -1, Acquario grande
-- nell'angolo del piano 0 (BAS 0 usa la stessa piantina di Alfa 0).
-- Immagini generate da scripts/floor-plans/build.py; si caricano con `bunx supabase seed buckets`.

update public.building_floors as f set
  plan_light_path = p.light,
  plan_dark_path  = p.dark,
  plan_width      = p.width,
  plan_height     = p.height
from (values
  ('alfa', 'Alfa -1', 'alfa/alfa-m1-light.png', 'alfa/alfa-m1-dark.png', 2120, 1254),
  ('alfa', 'BAS -1',  'alfa/alfa-m1-light.png', 'alfa/alfa-m1-dark.png', 2120, 1254),
  ('alfa', 'Alfa 0',  'alfa/alfa-0-light.png',  'alfa/alfa-0-dark.png',  2120, 1386),
  ('alfa', 'BAS 0',   'alfa/alfa-0-light.png',  'alfa/alfa-0-dark.png',  2120, 1386),
  ('alfa', 'Alfa 1',  'alfa/alfa-1-light.png',  'alfa/alfa-1-dark.png',  2120, 1079),
  ('alfa', 'BAS 1',   'alfa/alfa-1-light.png',  'alfa/alfa-1-dark.png',  2120, 1079),
  ('alfa', 'Alfa 2',  'alfa/alfa-2-light.png',  'alfa/alfa-2-dark.png',  2120, 1061),
  ('alfa', 'BAS 2',   'alfa/alfa-2-light.png',  'alfa/alfa-2-dark.png',  2120, 1061),
  ('alfa', 'Alfa 3',  'alfa/alfa-3-light.png',  'alfa/alfa-3-dark.png',  2120, 1063),
  ('alfa', 'Alfa 4',  'alfa/alfa-4-light.png',  'alfa/alfa-4-dark.png',  2120, 1063),
  ('alfa', 'Alfa 5',  'alfa/alfa-5-light.png',  'alfa/alfa-5-dark.png',  2120, 1063),
  ('alfa', 'Alfa 6',  'alfa/alfa-6-light.png',  'alfa/alfa-6-dark.png',  2120, 1063),
  ('alfa', 'Alfa 7',  'alfa/alfa-7-light.png',  'alfa/alfa-7-dark.png',  2120, 1038),
  ('alfa', 'Alfa 8',  'alfa/alfa-8-light.png',  'alfa/alfa-8-dark.png',  2120, 1006),
  ('alfa', 'Alfa 9',  'alfa/alfa-9-light.png',  'alfa/alfa-9-dark.png',  2120, 987),
  ('zeta', 'Zeta A',  'zeta/zeta-a-light.png',  'zeta/zeta-a-dark.png',  2120, 1044)
) as p(building, label, light, dark, width, height)
where f.id = private.floor_id(p.building, p.label);

-- Dove stanno i luoghi. Restano senza posizione quelli che sui disegni non si riconoscono
-- (stampante e ufficio della direttrice in BAS 1, acquari Bianco/Nero/Rosso e bagni in BAS 2:
-- "sala studio" e "WC" senza dire quale è quale). Se un nome non esiste più, la riga non tocca nulla.
update public.places as pl set
  plan_x = p.x,
  plan_y = p.y
from (values
  ('alfa', 'Alfa -1', 'Caffetteria',                0.8694, 0.3290),
  ('alfa', 'Alfa -1', 'Aula Studio',                0.7704, 0.4686),
  ('alfa', 'Alfa -1', 'Bathroom 1',                 0.7745, 0.5886),
  ('alfa', 'Alfa -1', 'Bathroom 2',                 0.7827, 0.6431),
  ('alfa', 'Alfa -1', 'Bathroom 3',                 0.8818, 0.5349),
  ('alfa', 'Alfa -1', 'Auditorium Danilo Mainardi', 0.5351, 0.5384),
  ('alfa', 'Alfa -1', 'Sala conferenze "Angelo Antonio Orio Gabriele Zanetto"', 0.3700, 0.8595),
  ('alfa', 'Alfa -1', 'BAS library entrance',       0.3370, 0.2369),
  ('alfa', 'BAS 0',   'Acquario grande',            0.1957, 0.2016),
  ('alfa', 'BAS 1',   'Library student office',     0.5523, 0.6037),
  ('alfa', 'BAS 1',   'Library sitting area',       0.6582, 0.3024),
  ('alfa', 'BAS 2',   'Library sitting area',       0.7397, 0.3127),
  ('zeta', 'Zeta A',  'Caffetteria',   0.1103, 0.8032),
  ('zeta', 'Zeta A',  'Aula Studio',   0.2232, 0.6261),
  ('zeta', 'Zeta A',  'Aula 1',        0.5397, 0.4398),
  ('zeta', 'Zeta A',  'Aula 2',        0.5397, 0.2763),
  ('zeta', 'Zeta A',  'Laboratorio 3', 0.7041, 0.2604),
  ('zeta', 'Zeta A',  'Laboratorio 5', 0.7566, 0.3603),
  ('zeta', 'Zeta A',  'Aula 8',        0.5397, 0.1582),
  ('zeta', 'Zeta A',  'Bathroom 1',    0.6224, 0.2740),
  ('zeta', 'Zeta A',  'Bathroom 2',    0.6224, 0.4444)
) as p(building, label, name, x, y)
where pl.building_id = p.building
  and pl.floor_id = private.floor_id(p.building, p.label)
  and pl.name = p.name;
