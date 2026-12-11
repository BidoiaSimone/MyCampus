-- MyCampus: news del campus, eventi dei moderatori senza approvazione, cancellazioni dei moderatori
--
-- 1. Le news: avvisi del campus (biblioteca aperta fino a tardi, microonde rotti…).
--    Le leggono tutti quelli che hanno fatto l'accesso; le scrivono solo moderatori e admin,
--    e sono subito visibili: non c'è nessuna approvazione, quindi niente is_published.
--    Titolo e descrizione sono obbligatori; luogo (edificio + punto) e data facoltativi.
--    La data è solo il giorno, senza orari: un giorno (starts_on) o più giorni (fino a ends_on).
--
-- 2. Gli eventi creati da un moderatore nascono già pubblicati: non passano dalla
--    schermata "To review". Lo fa il trigger, così non dipende da cosa manda l'app.
--
-- 3. I moderatori possono cancellare qualsiasi evento (e qualsiasi news), dalla sua pagina.

create table public.news (
  id          uuid primary key default gen_random_uuid(),
  campus_id   text not null references public.campuses (id),
  building_id text references public.buildings (id),
  title       text not null check (length(trim(title)) between 1 and 80),
  description text not null check (length(trim(description)) between 1 and 1000),
  spot        text check (spot is null or length(trim(spot)) between 1 and 80),
  starts_on   date,
  ends_on     date,
  created_by  uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  -- Il punto preciso ("Library, ground floor") ha senso solo dentro un edificio.
  constraint news_spot_needs_building check (spot is null or building_id is not null),
  -- Più giorni: l'ultimo giorno c'è solo se c'è il primo, e non viene prima.
  constraint news_days_in_order check (
    ends_on is null or (starts_on is not null and ends_on >= starts_on)
  )
);

-- L'elenco e l'ultima news della home: le news di un campus, dalla più recente.
create index news_campus_created_idx on public.news (campus_id, created_at desc);

-- Segna chi l'ha scritta, aggiorna updated_at e controlla che l'edificio sia del campus.
create function private.news_before_write() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  building_campus text;
begin
  if tg_op = 'INSERT' then
    new.created_by := coalesce((select auth.uid()), new.created_by);
  end if;
  new.updated_at := now();

  if new.building_id is not null then
    select b.campus_id into building_campus from public.buildings b where b.id = new.building_id;
    if building_campus is distinct from new.campus_id then
      raise exception 'The news''s building is on another campus' using errcode = '23514';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function private.news_before_write() from public;

create trigger news_before_write
  before insert or update on public.news
  for each row execute function private.news_before_write();

revoke all on public.news from anon, authenticated;
grant select, insert, update, delete on public.news to authenticated;

alter table public.news enable row level security;

create policy "Gli utenti registrati leggono le news" on public.news
  for select to authenticated using (true);
create policy "I moderatori scrivono le news" on public.news
  for insert to authenticated with check ((select private.is_moderator()));
create policy "I moderatori modificano le news" on public.news
  for update to authenticated
  using ((select private.is_moderator())) with check ((select private.is_moderator()));
create policy "I moderatori cancellano le news" on public.news
  for delete to authenticated using ((select private.is_moderator()));

-- Eventi: come prima (chi l'ha creato, updated_at, edificio o luogo nel campus giusto),
-- in più un moderatore che crea un evento lo pubblica subito.
create or replace function private.events_before_write() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  location_campus text;
begin
  if tg_op = 'INSERT' then
    new.created_by := coalesce((select auth.uid()), new.created_by);
    if (select private.is_moderator()) then
      new.is_published := true;
    end if;
  end if;
  new.updated_at := now();

  if new.building_id is not null then
    select b.campus_id into location_campus from public.buildings b where b.id = new.building_id;
  elsif new.place_id is not null then
    select b.campus_id into location_campus
    from public.places p join public.buildings b on b.id = p.building_id
    where p.id = new.place_id;
  end if;

  if location_campus is not null and location_campus <> new.campus_id then
    raise exception 'The event''s building or place is on another campus'
      using errcode = '23514';
  end if;
  return new;
end;
$$;

revoke all on function private.events_before_write() from public;

-- 3. I moderatori cancellano qualsiasi evento, anche già pubblicato (prima potevano solo
--    rifiutare le proposte; gli eventi pubblici li toglieva solo un admin). Le news le
--    cancellano già dalla policy "I moderatori cancellano le news" qui sopra.
drop policy "Gli admin cancellano gli eventi, i moderatori le proposte" on public.events;
create policy "I moderatori cancellano gli eventi" on public.events
  for delete to authenticated using ((select private.is_moderator()));
