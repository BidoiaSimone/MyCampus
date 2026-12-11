-- MyCampus: i luoghi dell'edificio Zeta
-- Dati veri: stanno in una migrazione così arrivano anche in cloud con `supabase db push`.
--
-- Una riga per luogo. Le colonne:
--   category_id  lo slug della categoria (elenco qui sotto)
--   building_id  sempre 'zeta'
--   name         come è scritto al campus (es. 'Aula 1', 'Laboratorio 3'); unico sullo stesso piano
--   room_code    il codice sulla porta, es. '1.4'; null se non c'è
--   floor_id     private.floor_id('zeta', '<nome del piano>'); null = all'aperto
--   description  in inglese: come trovarlo, es. 'Next to the lifts, on the left.'; null se non serve
--
-- Piani di Zeta (il nome va scritto esattamente così):
--   Zeta A   (livello 0)
--   Zeta C   (livello 0)
--   Zeta B   (livello 1)
--
-- Categorie:
--   studio:     room · study-room · library · office
--   servizi:    student-office · help-desk · printer · book-crossing
--   mangiare:   cafeteria · bar · vending · microwave · lunch-room · water-dispenser
--   edificio:   bathroom · elevator · trash-can
--   all'aperto: green-area · relax-area · smoking · bike-rack · parking   (floor_id null)
--   sicurezza:  aed · fire-extinguisher
-- Ascensore: mettetelo sul piano da cui si entra e scrivete in description quali piani serve.
-- I laboratori non hanno una categoria loro: per ora stanno in 'room' (Classroom).

insert into public.places (category_id, building_id, name, room_code, floor_id, description) values
  -- Zeta A
  ('lunch-room',     'zeta', 'Caffetteria',      null,   private.floor_id('zeta', 'Zeta A'), 'Where Bar Zeta used to be.'),
  ('study-room',     'zeta', 'Aula Studio',      'AS1',  private.floor_id('zeta', 'Zeta A'), null),
  ('student-office', 'zeta', 'Student office',   null,   private.floor_id('zeta', 'Zeta A'), null),
  ('room',           'zeta', 'Aula 1',           '1',    private.floor_id('zeta', 'Zeta A'), null),
  ('room',           'zeta', 'Aula 2',           '2',    private.floor_id('zeta', 'Zeta A'), null),
  ('room',           'zeta', 'Laboratorio 3',    'LAB3', private.floor_id('zeta', 'Zeta A'), null),
  ('room',           'zeta', 'Laboratorio 5',    'LAB5', private.floor_id('zeta', 'Zeta A'), null),
  ('room',           'zeta', 'Aula 8',           '8',    private.floor_id('zeta', 'Zeta A'), null),
  ('vending',        'zeta', 'Vending machines', null,   private.floor_id('zeta', 'Zeta A'), null),
  ('bathroom',       'zeta', 'Bathroom 1',       null,   private.floor_id('zeta', 'Zeta A'), null),
  ('bathroom',       'zeta', 'Bathroom 2',       null,   private.floor_id('zeta', 'Zeta A'), null),
  -- Zeta B
  ('room',           'zeta', 'Aula A',           null,   private.floor_id('zeta', 'Zeta B'), null),
  ('room',           'zeta', 'Aula B',           null,   private.floor_id('zeta', 'Zeta B'), null),
  ('room',           'zeta', 'Aula C',           null,   private.floor_id('zeta', 'Zeta B'), null),
  ('room',           'zeta', 'Aula D',           null,   private.floor_id('zeta', 'Zeta B'), null),
  ('relax-area',     'zeta', 'Break room',       null,   private.floor_id('zeta', 'Zeta B'), null),
  ('vending',        'zeta', 'Vending machines', null,   private.floor_id('zeta', 'Zeta B'), null),
  ('bathroom',       'zeta', 'Bathroom',         null,   private.floor_id('zeta', 'Zeta B'), null);
