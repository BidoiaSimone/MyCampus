-- MyCampus: gli edifici veri del Campus scientifico di via Torino, con la loro mappa
-- Sono dati reali, non di esempio: stanno in una migrazione (come il campus) così arrivano
-- anche in cloud con `supabase db push`. I file della pianta si caricano a parte:
-- in locale da supabase/storage/campus-maps, in cloud con `supabase seed buckets --linked`.
--
-- Posizioni dei pin e colori dalla grafica della mappa (map-pins.json). I colori sono quelli del
-- testo sul pin: uno per il vetro chiaro, uno per il vetro scuro.

update public.campuses set
  map_light_path = 'scientifico/light.png',
  map_dark_path  = 'scientifico/dark.png',
  map_width      = 1440,
  map_height     = 2560
where id = 'scientifico';

insert into public.buildings
  (id, campus_id, name, map_label, map_x, map_y, map_color_light, map_color_dark)
values
  ('alfa',      'scientifico', 'Alfa',                    'ALFA',      0.2205, 0.3438, '#E7124D', '#FF8AC4'),
  ('beta',      'scientifico', 'Beta',                    'BETA',      0.4400, 0.2768, '#008932', '#4AD968'),
  ('gamma',     'scientifico', 'Gamma',                   'GAMMA',     0.3932, 0.4389, '#C55300', '#FFA056'),
  ('delta',     'scientifico', 'Delta',                   'DELTA',     0.3540, 0.5425, '#1E6EF4', '#5CB8FF'),
  ('epsilon',   'scientifico', 'Epsilon',                 'EPSILON',   0.2291, 0.4653, '#008575', '#54DFCB'),
  ('zeta',      'scientifico', 'Zeta',                    'ZETA',      0.7484, 0.4116, '#564ADE', '#A7AAFF'),
  ('eta',       'scientifico', 'Eta',                     'ETA',       0.6039, 0.5336, '#A16A00', '#FEDF43'),
  ('residenza', 'scientifico', 'Residenza Universitaria', 'RESIDENZA', 0.3041, 0.6853, '#B02FC2', '#EA8DFF');

-- I piani non ci sono ancora: un luogo con un piano si può inserire solo dopo aver creato
-- quel piano in building_floors (vincolo places_building_floor_fkey).
