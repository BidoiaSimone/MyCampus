-- MyCampus: piantine di Zeta A 1, Zeta B e Zeta C ridisegnate sul PDF ufficiale dei piani di
-- emergenza dell'Edificio Zeta (pag. 2 "Piano terra C" = Zeta C, pag. 3 "Piano primo" = Zeta A 1,
-- pag. 4 "Piano primo" con la rotonda = Zeta B). Prima erano ricalcate dalle foto dei cartelli.
-- Il piano terra di Zeta A (zeta-a) non cambia.
-- Ogni piantina tiene il verso di prima: Zeta A 1 e Zeta C come sul PDF; Zeta B sul PDF è
-- disegnata girata di 180° rispetto al cartello, quindi la giriamo (aule a ovest, torre scale
-- verso Zeta A a est, zona soppalcata Z.B18 disegnata a parte sotto).
-- Nomi dei locali dai cartelli (il PDF non li riporta); dove il PDF mostra un muro che il
-- cartello non aveva (Zeta B: Aula C è divisa da una stanzetta), vale il PDF.
-- Immagini generate da scripts/floor-plans/build.py; si caricano con `bunx supabase seed buckets`.

update public.building_floors as f set
  plan_light_path = p.light,
  plan_dark_path  = p.dark,
  plan_width      = p.width,
  plan_height     = p.height
from (values
  ('zeta', 'Zeta A 1', 'zeta/zeta-a-1-light.png', 'zeta/zeta-a-1-dark.png', 2120, 509),
  ('zeta', 'Zeta B',   'zeta/zeta-b-light.png',   'zeta/zeta-b-dark.png',   2120, 1220),
  ('zeta', 'Zeta C',   'zeta/zeta-c-light.png',   'zeta/zeta-c-dark.png',   2120, 1750)
) as p(building, label, light, dark, width, height)
where f.id = private.floor_id(p.building, p.label);

-- Dove stanno i luoghi di Zeta B sulla nuova piantina. I distributori restano senza posizione
-- (né il cartello né il PDF li indicano). Zeta A 1 e Zeta C non hanno luoghi.
update public.places as pl set
  plan_x = p.x,
  plan_y = p.y
from (values
  ('zeta', 'Zeta B', 'Aula A',     0.0853, 0.5807),
  ('zeta', 'Zeta B', 'Aula B',     0.0853, 0.3251),
  ('zeta', 'Zeta B', 'Aula C',     0.2606, 0.3251),
  ('zeta', 'Zeta B', 'Aula D',     0.2014, 0.5807),
  ('zeta', 'Zeta B', 'Break room', 0.3485, 0.3251),
  ('zeta', 'Zeta B', 'Bathroom',   0.3976, 0.2915)
) as p(building, label, name, x, y)
where pl.building_id = p.building
  and pl.floor_id = private.floor_id(p.building, p.label)
  and pl.name = p.name;
