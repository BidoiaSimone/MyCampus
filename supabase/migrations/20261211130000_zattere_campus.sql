-- MyCampus: Ca' Foscari Zattere (CFZ), un campus con un solo edificio
-- Dati reali, non di esempio: stanno in una migrazione così arrivano anche in cloud con
-- `supabase db push`. Fonti:
--   - indirizzo: pagina delle sedi di unive.it (https://www.unive.it/pag/10150/);
--   - piani e sale: pagina della biblioteca BALI (https://www.unive.it/pag/4758/), dove la
--     prenotazione su EasyPlanning chiama le sale "CFZ - Tesa 3 Piano Terra" e
--     "CFZ - Tesa 3 Primo Piano".
--
-- Qui c'è solo ciò che le fonti collocano a un piano. Aula Tesa 1, Tesa 2, Tesa 4, Learning
-- Commons e Radio Ca' Foscari sono a CFZ ma non si sa a che piano: si aggiungono dopo il
-- sopralluogo (elenco in docs/zattere.md). I luoghi arrivano non verificati, come tutti quelli
-- delle migrazioni: un moderatore li controlla di persona dalla schermata "To review".
--
-- Niente mappa: con un edificio solo non serve per orientarsi. L'edificio si trova dalla
-- ricerca guidata; senza mappa l'app mostra "There's no map for this campus yet.".

insert into public.campuses (id, name, address) values
  ('zattere', 'Ca'' Foscari Zattere', 'Dorsoduro 1392, Fondamenta Zattere, 30123 Venezia');

insert into public.buildings (id, campus_id, name, address, map_label) values
  ('cfz', 'zattere', 'CFZ', 'Dorsoduro 1392, Fondamenta Zattere, 30123 Venezia', 'CFZ');

-- Due piani. I cartelli non hanno un nome di piano noto, quindi label resta vuoto e l'app
-- scrive "Ground floor" e "Floor 1" (src/utils/format-floor.ts). Se al sopralluogo i cartelli
-- hanno un nome, si aggiorna label con una migrazione successiva.
insert into public.building_floors (building_id, level, label) values
  ('cfz', 0, null),
  ('cfz', 1, null);

-- private.floor_id() cerca il piano per nome, e questi piani non ne hanno: qui si cerca per level.
insert into public.places (category_id, building_id, name, room_code, floor_id, description)
select p.category_id, 'cfz', p.name, null, f.id, p.description
from (values
  ('study-room', 'Tesa 3', 0, 'Reading room of the BALI library. Book a seat on EasyPlanning: "CFZ - Tesa 3 Piano Terra".'),
  ('study-room', 'Tesa 3', 1, 'Reading room of the BALI library. Book a seat on EasyPlanning: "CFZ - Tesa 3 Primo Piano".'),
  ('elevator',   'Lift',   0, 'Serves the ground floor and floor 1.')
) as p (category_id, name, level, description)
join public.building_floors f on f.building_id = 'cfz' and f.level = p.level and f.label is null;
