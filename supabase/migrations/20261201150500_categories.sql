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
-- icon: il nome di un'icona Lucide (https://lucide.dev/icons), in kebab-case come sul sito.
-- La colonna nasce in 20261201150000_category_icons.sql, che toglie anche emoji: per questo
-- questa migrazione viene subito dopo. Ogni nome usato qui deve stare anche in CATEGORY_ICONS
-- (src/components/category-icon.tsx), altrimenti l'app mostra l'icona generica (map-pin).
--
-- on conflict: se qualcuno le ha già inserite a mano dalla dashboard, la migrazione non fallisce
-- (e non sovrascrive quello che c'è).

insert into public.categories (id, label_en, label_it, icon, sort_order) values
  -- Studio
  ('room',              'Classroom',              'Aula',                       'presentation',       10),
  ('study-room',        'Study room',             'Aula studio',                'book-open-text',     20),
  ('library',           'Library',                'Biblioteca',                 'library-big',        30),
  ('office',            'Professor''s office',    'Studio di un docente',       'briefcase-business', 40),

  -- Servizi per gli studenti
  ('student-office',    'Student office',         'Segreteria studenti',        'folder-open',        50),
  ('help-desk',         'Info point / reception', 'Punto informazioni',         'info',               60),
  ('printer',           'Printer / copier',       'Stampante / fotocopiatrice', 'printer',            70),
  ('book-crossing',     'Book crossing',          'Bookcrossing',               'book-copy',          80),

  -- Mangiare e bere
  ('cafeteria',         'Cafeteria',              'Mensa',                      'utensils',           85),
  ('bar',               'Café / bar',             'Bar',                        'croissant',          90),
  ('vending',           'Vending machine',        'Distributori automatici',    'can-soda',           100),
  ('microwave',         'Microwave',              'Microonde',                  'microwave',          110),
  ('lunch-room',        'Lunch room',             'Sala pranzo',                'sandwich',           120),
  ('water-dispenser',   'Water dispenser',        'Erogatore d''acqua',         'glass-water',        130),

  -- Servizi dell'edificio
  ('bathroom',          'Toilets',                'Bagni',                      'toilet',             140),
  ('elevator',          'Elevator',               'Ascensore',                  'elevator',           150),
  ('trash-can',         'Recycling bins',         'Raccolta differenziata',     'recycle',            160),

  -- All'aperto e relax
  ('green-area',        'Green area',             'Area verde',                 'trees',              170),
  ('relax-area',        'Place to relax',         'Zona relax',                 'sofa',               180),
  ('smoking',           'Smoking area',           'Area fumatori',              'cigarette',          190),
  ('bike-rack',         'Bike rack',              'Rastrelliera bici',          'bike',               200),
  ('parking',           'Parking',                'Parcheggio',                 'square-parking',     210),

  -- Sicurezza
  ('aed',               'Defibrillator (AED)',    'Defibrillatore (DAE)',       'heart-pulse',        220),
  ('fire-extinguisher', 'Fire extinguisher',      'Estintore',                  'fire-extinguisher',  230)
on conflict (id) do nothing;

-- Ascensore: un luogo sta su un solo piano (places_building_floor_fkey). Mettetelo sul piano
-- da cui si entra (di solito 0) e scrivete nella descrizione quali piani serve, es. "piani -1 → 3".
-- Luoghi all'aperto (area verde, rastrelliera, parcheggio, area fumatori): floor vuoto.
