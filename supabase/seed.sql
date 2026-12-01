-- Dati di esempio caricati da `supabase db reset`.

insert into public.categories (id, label_en, label_it, icon, sort_order) values
  ('room',       'Classroom',             'Aula',                    'presentation',       1),
  ('study-room', 'Study room',            'Aula studio',             'book-open-text',     2),
  ('library',    'Library',               'Biblioteca',              'library-big',        3),
  ('office',     'Professor''s office',   'Studio di un docente',    'briefcase-business', 4),
  ('microwave',  'Microwave',             'Microonde',               'microwave',          5),
  ('vending',    'Vending machine',       'Distributori automatici', 'can-soda',           6),
  ('bar',        'Café / bar',            'Bar',                     'croissant',          7),
  ('smoking',    'Smoking area',          'Area fumatori',           'cigarette',          8);

-- Gli edifici veri del campus (con i pin della mappa) arrivano dalla migrazione
-- 20261201141000_scientifico_buildings.sql, non da qui. Piani e luoghi non ci sono ancora:
-- per provare la ricerca guidata in locale aggiungeteli qui, sugli edifici veri (alfa, beta…),
-- prima il piano in building_floors e poi il luogo.

-- Un evento di esempio tra una settimana, già pubblicato, per vedere la home piena.
-- Senza edificio: riguarda tutto il campus.
insert into public.events (campus_id, title, description, starts_at, ends_at, is_published) values
  ('scientifico', 'Welcome day (esempio)', 'Incontro di benvenuto per gli studenti appena arrivati.',
   date_trunc('hour', now()) + interval '7 days', date_trunc('hour', now()) + interval '7 days 2 hours', true);
