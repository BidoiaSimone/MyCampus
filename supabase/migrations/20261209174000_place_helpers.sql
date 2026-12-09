-- MyCampus: strumenti per inserire i luoghi a mano nelle migrazioni
-- (es. 20261209174100_zeta_places.sql, 20261209174200_alfa_places.sql).
--
-- 1. private.floor_id('alfa', 'BAS 0') dà l'id del piano partendo dal nome sui cartelli,
--    così nelle migrazioni non si scrivono mai numeri di id. Se il nome è sbagliato
--    la migrazione si ferma con un errore chiaro, invece di salvare il luogo come "all'aperto".
--
-- 2. Ogni luogo si riconosce da edificio + piano + nome: due luoghi sullo stesso piano non
--    possono chiamarsi allo stesso modo (es. 'Toilets (east wing)' e 'Toilets (west wing)').
--    Così una migrazione successiva può correggere un luogo con
--      update public.places set ... where floor_id = private.floor_id('alfa', 'BAS 0') and name = '...';
--    sicura di toccare un luogo solo. All'aperto (senza piano) il nome è unico nell'edificio.

create function private.floor_id(building text, floor_label text) returns bigint
language plpgsql stable set search_path = ''
as $$
declare
  result bigint;
begin
  select id into result
  from public.building_floors
  where building_id = building and label = floor_label;
  if result is null then
    raise exception 'Nessun piano "%" nell''edificio %', floor_label, building
      using hint = 'I nomi dei piani sono in 20261202170800_buildings_floors.sql';
  end if;
  return result;
end;
$$;

revoke all on function private.floor_id(text, text) from public;

alter table public.places
  add constraint places_floor_name_key unique (floor_id, name);

create unique index places_outdoor_name_key
  on public.places (building_id, name) where floor_id is null;
