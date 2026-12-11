-- MyCampus: i luoghi dell'edificio Alfa
-- Dati veri: stanno in una migrazione così arrivano anche in cloud con `supabase db push`.
--
-- Una riga per luogo. Le colonne:
--   category_id  lo slug della categoria (elenco qui sotto)
--   building_id  sempre 'alfa'
--   name         come è scritto al campus (es. 'Aula 1', 'Laboratorio 3'); unico sullo stesso piano
--   room_code    il codice sulla porta, es. '1.4'; null se non c'è
--   floor_id     private.floor_id('alfa', '<nome del piano>'); null = all'aperto
--   description  in inglese: come trovarlo, es. 'Next to the lifts, on the left.'; null se non serve
--
-- Piani di Alfa (il nome va scritto esattamente così):
--   Alfa -1 · BAS -1   (livello -1)
--   Alfa 0  · BAS 0    (livello 0)
--   Alfa 1  · BAS 1    (livello 1)
--   Alfa 2  · BAS 2    (livello 2)
--   Alfa 3 · Alfa 4 · Alfa 5 · Alfa 6 · Alfa 7 · Alfa 8 · Alfa 9
--
-- Categorie:
--   studio:     room · study-room · library · office
--   servizi:    student-office · help-desk · printer · book-crossing
--   mangiare:   cafeteria · bar · vending · microwave · lunch-room · water-dispenser
--   edificio:   bathroom · elevator · trash-can
--   all'aperto: green-area · relax-area · smoking · bike-rack · parking   (floor_id null)
--   sicurezza:  aed · fire-extinguisher
-- Ascensore: mettetelo sul piano da cui si entra e scrivete in description quali piani serve.

insert into public.places (category_id, building_id, name, room_code, floor_id, description) values
  -- Alfa -1
  ('bar',            'alfa', 'Caffetteria',                null, private.floor_id('alfa', 'Alfa -1'), null),
  ('study-room',     'alfa', 'Aula Studio',                null, private.floor_id('alfa', 'Alfa -1'), null),
  ('bathroom',       'alfa', 'Bathroom 1',                 null, private.floor_id('alfa', 'Alfa -1'), null),
  ('bathroom',       'alfa', 'Bathroom 2',                 null, private.floor_id('alfa', 'Alfa -1'), null),
  ('bathroom',       'alfa', 'Bathroom 3',                 null, private.floor_id('alfa', 'Alfa -1'), null),
  ('vending',        'alfa', 'Vending machines',           null, private.floor_id('alfa', 'Alfa -1'), null),
  ('library',        'alfa', 'BAS library entrance',       null, private.floor_id('alfa', 'Alfa -1'), null),
  ('room',           'alfa', 'Auditorium Danilo Mainardi', null, private.floor_id('alfa', 'Alfa -1'), null),
  ('room',           'alfa', 'Sala conferenze "Angelo Antonio Orio Gabriele Zanetto"', null, private.floor_id('alfa', 'Alfa -1'), null),
  ('trash-can',      'alfa', 'Trash cans',                 null, private.floor_id('alfa', 'Alfa -1'), null),
  ('water-dispenser','alfa', 'Water dispenser',            null, private.floor_id('alfa', 'Alfa -1'), null),
  ('elevator',       'alfa', 'Lift',                       null, private.floor_id('alfa', 'Alfa -1'), 'Serves floors -1 to 9.'),  
  -- Alfa 0
  ('student-office', 'alfa', 'Student office',             null, private.floor_id('alfa', 'Alfa 0'),  null),
  ('elevator',       'alfa', 'Lift',                       null, private.floor_id('alfa', 'Alfa 0'),  'Serves floors -1 to 9.'),
  -- BAS -1
  ('study-room',     'alfa', 'Sitting area 1',             null, private.floor_id('alfa', 'BAS -1'),  null),
  ('study-room',     'alfa', 'Sitting area 2',             null, private.floor_id('alfa', 'BAS -1'),  null),
  ('study-room',     'alfa', 'Study area',                 null, private.floor_id('alfa', 'BAS -1'),  'No reservation needed.'),
  ('elevator',       'alfa', 'Lift',                       null, private.floor_id('alfa', 'BAS -1'),  'Serves floors -1 to 1. Floor 2 only with a key from the library staff.'),
  -- BAS 0
  ('study-room',     'alfa', 'Acquario grande',            null, private.floor_id('alfa', 'BAS 0'),   'Group study room of the BAS library. Needs reservation.'),
  -- BAS 1
  ('help-desk',      'alfa', 'Library student office',     null, private.floor_id('alfa', 'BAS 1'),   null),
  ('study-room',     'alfa', 'Library sitting area',       null, private.floor_id('alfa', 'BAS 1'),   null),
  ('printer',        'alfa', 'Printer',                    null, private.floor_id('alfa', 'BAS 1'),   null),
  ('office',         'alfa', 'Director''s office (Mariangela Bertelle)', null, private.floor_id('alfa', 'BAS 1'), null),
  -- BAS 2
  ('study-room',     'alfa', 'Library sitting area',       null, private.floor_id('alfa', 'BAS 2'),   null),
  ('study-room',     'alfa', 'Acquario Bianco',            null, private.floor_id('alfa', 'BAS 2'),   'Group study room of the BAS library. Needs reservation.'),
  ('study-room',     'alfa', 'Acquario Nero',              null, private.floor_id('alfa', 'BAS 2'),   'Group study room of the BAS library. Needs reservation.'),
  ('study-room',     'alfa', 'Acquario Rosso',             null, private.floor_id('alfa', 'BAS 2'),   'Group study room of the BAS library. Needs reservation.'),
  ('bathroom',       'alfa', 'Bathroom (men)',             null, private.floor_id('alfa', 'BAS 2'),   'Men only.'),
  ('bathroom',       'alfa', 'Bathroom (women)',           null, private.floor_id('alfa', 'BAS 2'),   'Women only.');
