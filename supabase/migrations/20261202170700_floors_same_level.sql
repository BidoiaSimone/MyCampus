-- MyCampus: più piani allo stesso livello nello stesso edificio
-- Alcuni edifici hanno due ali con piani numerati a parte ma alla stessa altezza
-- (es. 'Alfa 0' e 'BAS 0', 'Delta LAB 1' e 'Delta AULE 1'). Con la chiave (building_id, level)
-- ne poteva esistere uno solo per livello: il secondo veniva scartato.
--
-- Da qui in poi un piano ha un suo id, e un luogo dice su quale piano sta con floor_id.
-- places.floor resta (il livello, per ordinare e per "Ground floor"/"Floor 2"), ma lo
-- tiene allineato il database: deve essere il livello del piano floor_id.

-- 1. I piani hanno un id ----------------------------------------------------------------

-- Il vecchio vincolo dei luoghi si appoggia alla chiave che stiamo per togliere.
alter table public.places drop constraint places_building_floor_fkey;

alter table public.building_floors
  drop constraint building_floors_pkey,
  add column id bigint generated always as identity primary key;

-- Due piani dello stesso edificio non possono chiamarsi allo stesso modo...
alter table public.building_floors
  add constraint building_floors_building_label_key unique (building_id, label);
-- ...e senza nome (l'app usa il numero) ce ne può essere uno solo per livello,
-- altrimenti nell'app comparirebbero due "Ground floor" identici.
create unique index building_floors_unnamed_level_key
  on public.building_floors (building_id, level) where label is null;
-- Serve al vincolo dei luoghi qui sotto (piano, edificio e livello devono combaciare).
alter table public.building_floors
  add constraint building_floors_id_building_level_key unique (id, building_id, level);

-- 2. I luoghi dicono su quale piano stanno -------------------------------------------------

alter table public.places add column floor_id bigint;

-- I luoghi che ci sono già: a ogni livello c'era un solo piano, quindi è quello.
update public.places p
set floor_id = f.id
from public.building_floors f
where f.building_id = p.building_id and f.level = p.floor;

alter table public.places
  add constraint places_floor_fkey
    foreign key (floor_id, building_id, floor)
    references public.building_floors (id, building_id, level),
  add constraint places_floor_consistent check ((floor is null) = (floor_id is null));

create index places_floor_idx on public.places (floor_id);

-- Chi inserisce un luogo può dare floor_id (consigliato) oppure solo floor, come prima.
-- Con floor_id, floor si ricava dal piano. Con solo floor va bene finché a quel livello
-- c'è un piano solo; se ce ne sono due bisogna dire quale, altrimenti errore.
-- Il nome inizia per 'places_assign' così gira prima di places_before_write
-- (i trigger dello stesso momento partono in ordine alfabetico).
create function private.places_assign_floor() returns trigger
language plpgsql set search_path = ''
as $$
declare
  floor_count int;
begin
  if tg_op = 'UPDATE' and new.floor_id is not distinct from old.floor_id
     and new.floor is distinct from old.floor then
    -- Si è cambiato solo il livello: il vecchio floor_id non vale più, va ricalcolato.
    new.floor_id := null;
  end if;

  if new.floor_id is not null then
    select level into new.floor
    from public.building_floors
    where id = new.floor_id and building_id = new.building_id;
    if not found then
      raise exception 'Il piano % non appartiene all''edificio %', new.floor_id, new.building_id
        using errcode = 'foreign_key_violation';
    end if;
  elsif new.floor is not null then
    select count(*), min(id) into floor_count, new.floor_id
    from public.building_floors
    where building_id = new.building_id and level = new.floor;
    if floor_count > 1 then
      raise exception 'L''edificio % ha più piani al livello %: indica floor_id', new.building_id, new.floor
        using errcode = 'not_null_violation';
    end if;
    -- floor_count = 0: floor_id resta vuoto e places_floor_consistent blocca l'insert.
  end if;
  return new;
end;
$$;

revoke all on function private.places_assign_floor() from public;

create trigger places_assign_floor
  before insert or update on public.places
  for each row execute function private.places_assign_floor();

-- Spostare un luogo nell'altra ala allo stesso livello è uno spostamento:
-- come per edificio, piano e aula, la verifica si azzera.
create or replace function private.places_before_write() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.entered_by := coalesce((select auth.uid()), new.entered_by);
  elsif (new.building_id, new.floor_id, new.floor, new.room_code)
        is distinct from (old.building_id, old.floor_id, old.floor, old.room_code) then
    new.entered_by  := coalesce((select auth.uid()), new.entered_by);
    new.is_verified := false;
    new.verified_by := null;
    new.verified_at := null;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

-- Dall'app si può scegliere il piano anche con floor_id.
grant insert (floor_id) on public.places to authenticated;
grant update (floor_id) on public.places to authenticated;
