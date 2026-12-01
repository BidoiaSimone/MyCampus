-- MyCampus: le categorie della ricerca guidata (passo 1: "cosa ti serve?")
-- Sono dati veri, non di esempio: senza categorie la ricerca è vuota e nessun luogo si può
-- inserire (places.category_id). Per questo stanno in una migrazione, come campus ed edifici,
-- e arrivano anche in cloud con `supabase db push`. Prima erano in seed.sql, che in cloud non arriva.
--
-- Gli id sono slug stabili: li usano i luoghi, le scorciatoie degli utenti (user_shortcuts) e
-- l'app (DEFAULT_SHORTCUTS in src/utils/shortcuts.ts). Una volta in cloud non si rinominano.
-- Per togliere una categoria dalla ricerca si spegne con is_active = false, senza cancellarla.
--
-- sort_order va di dieci in dieci, per gruppi, così una categoria nuova si infila senza
-- rinumerare le altre: studio · servizi · mangiare e bere · servizi dell'edificio ·
-- all'aperto · sicurezza.
--
-- on conflict: se qualcuno le ha già inserite a mano dalla dashboard, la migrazione non fallisce
-- (e non sovrascrive quello che c'è).

insert into public.categories (id, label_en, label_it, emoji, sort_order) values
  -- Studio
  ('room',              'Classroom',              'Aula',                       '🏫', 10),
  ('study-room',        'Study room',             'Aula studio',                '📚', 20),
  ('library',           'Library',                'Biblioteca',                 '📖', 30),
  ('office',            'Professor''s office',    'Studio di un docente',       '🧑‍🏫', 40),

  -- Servizi per gli studenti
  ('student-office',    'Student office',         'Segreteria studenti',        '🗂️', 50),
  ('help-desk',         'Info point / reception', 'Punto informazioni',         '🛎️', 60),
  ('printer',           'Printer / copier',       'Stampante / fotocopiatrice', '🖨️', 70),
  ('book-crossing',     'Book crossing',          'Bookcrossing',               '📙', 80),

  -- Mangiare e bere
  ('cafeteria',         'Cafeteria',              'Mensa',                      '🍝', 85),
  ('bar',               'Café / bar',             'Bar',                        '☕', 90),
  ('vending',           'Vending machine',        'Distributori automatici',    '🥤', 100),
  ('microwave',         'Microwave',              'Microonde',                  '🍲', 110),
  ('lunch-room',        'Lunch room',             'Sala pranzo',                '🍽️', 120),
  ('water-dispenser',   'Water dispenser',        'Erogatore d''acqua',         '🚰', 130),

  -- Servizi dell'edificio
  ('bathroom',          'Toilets',                'Bagni',                      '🚻', 140),
  ('elevator',          'Elevator',               'Ascensore',                  '🛗', 150),
  ('trash-can',         'Recycling bins',         'Raccolta differenziata',     '♻️', 160),

  -- All'aperto e relax
  ('green-area',        'Green area',             'Area verde',                 '🌳', 170),
  ('relax-area',        'Place to relax',         'Zona relax',                 '🛋️', 180),
  ('smoking',           'Smoking area',           'Area fumatori',              '🚬', 190),
  ('bike-rack',         'Bike rack',              'Rastrelliera bici',          '🚲', 200),
  ('parking',           'Parking',                'Parcheggio',                 '🅿️', 210),

  -- Sicurezza
  ('aed',               'Defibrillator (AED)',    'Defibrillatore (DAE)',       '❤️‍🩹', 220),
  ('fire-extinguisher', 'Fire extinguisher',      'Estintore',                  '🧯', 230)
on conflict (id) do nothing;

-- Ascensore: un luogo sta su un solo piano (places_building_floor_fkey). Mettetelo sul piano
-- da cui si entra (di solito 0) e scrivete nella descrizione quali piani serve, es. "piani -1 → 3".
-- Luoghi all'aperto (area verde, rastrelliera, parcheggio, area fumatori): floor vuoto.
