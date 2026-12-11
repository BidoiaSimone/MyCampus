-- MyCampus: i luoghi dell'edificio Epsilon
-- Dati veri: stanno in una migrazione così arrivano anche in cloud con `supabase db push`.
--
-- Una riga per luogo. Le colonne:
--   category_id  lo slug della categoria (elenco qui sotto)
--   building_id  sempre 'epsilon'
--   name         come è scritto al campus (es. 'Aula 1', 'Laboratorio 3'); unico sullo stesso piano
--   room_code    il codice sulla porta, es. '1.4'; null se non c'è
--   floor_id     private.floor_id('epsilon', '<nome del piano>'); null = all'aperto
--   description  in inglese: come trovarlo, es. 'Next to the lifts, on the left.'; null se non serve
--
-- Piani di Epsilon (il nome va scritto esattamente così):
--   Epsilon -1 · Epsilon 0 · Epsilon 1 · Epsilon 2 · Epsilon 3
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
  -- Epsilon 0
  ('room',            'epsilon', 'Aula Epsilon 1',                 null, private.floor_id('epsilon', 'Epsilon 0'), null),
  ('room',            'epsilon', 'Aula Epsilon 2',                 null, private.floor_id('epsilon', 'Epsilon 0'), null),
  ('room',            'epsilon', 'Aula Epsilon 3',                 null, private.floor_id('epsilon', 'Epsilon 0'), null),
  ('help-desk',       'epsilon', 'Front office Servizi di Campus', null, private.floor_id('epsilon', 'Epsilon 0'), null),
  ('study-room',      'epsilon', 'Sala studenti',                  null, private.floor_id('epsilon', 'Epsilon 0'), null),
  ('vending',         'epsilon', 'Vending machines',               null, private.floor_id('epsilon', 'Epsilon 0'), null),
  ('water-dispenser', 'epsilon', 'Water dispenser',                null, private.floor_id('epsilon', 'Epsilon 0'), null);
