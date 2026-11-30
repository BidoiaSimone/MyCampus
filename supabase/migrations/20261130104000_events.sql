-- MyCampus: eventi e iscrizioni
-- Ogni evento è di un campus. Può svolgersi in un edificio o in un luogo preciso;
-- se non ha né l'uno né l'altro riguarda tutto il campus.
-- Ci si iscrive agli eventi e la home mostra i prossimi a cui sei iscritto.

create table public.events (
  id           uuid primary key default gen_random_uuid(),
  campus_id    text not null references public.campuses (id),
  building_id  text references public.buildings (id),
  place_id     uuid references public.places (id),
  title        text not null check (length(trim(title)) > 0),
  description  text,
  starts_at    timestamptz not null,
  ends_at      timestamptz,
  is_published boolean not null default false,
  created_by   uuid references public.profiles (id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint events_one_location check (num_nonnulls(building_id, place_id) <= 1),
  constraint events_ends_after_start check (ends_at is null or ends_at > starts_at)
);

create index events_starts_at_idx on public.events (starts_at);
create index events_campus_idx on public.events (campus_id);

-- Segna chi ha creato l'evento, aggiorna updated_at e controlla che edificio o luogo
-- stiano davvero nel campus dell'evento.
create function private.events_before_write() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  location_campus text;
begin
  if tg_op = 'INSERT' then
    new.created_by := coalesce((select auth.uid()), new.created_by);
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

create trigger events_before_write
  before insert or update on public.events
  for each row execute function private.events_before_write();

revoke all on public.events from anon, authenticated;
grant select, insert, update, delete on public.events to authenticated;

alter table public.events enable row level security;

create policy "Gli utenti registrati leggono gli eventi pubblicati" on public.events
  for select to authenticated
  using (is_published or (select private.is_moderator()));
create policy "I moderatori aggiungono eventi" on public.events
  for insert to authenticated with check ((select private.is_moderator()));
create policy "I moderatori modificano gli eventi" on public.events
  for update to authenticated using ((select private.is_moderator())) with check ((select private.is_moderator()));
create policy "Gli admin cancellano gli eventi" on public.events
  for delete to authenticated using ((select private.is_admin()));

-- Iscrizioni: una riga per ogni persona iscritta a un evento.
-- Se si cancella l'evento o l'account, le iscrizioni se ne vanno con loro.
create table public.event_subscriptions (
  profile_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  event_id   uuid not null references public.events (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, event_id)
);

-- Per le email serve chiedere "chi è iscritto a questo evento?": questo indice lo rende veloce.
create index event_subscriptions_event_idx on public.event_subscriptions (event_id);

revoke all on public.event_subscriptions from anon, authenticated;
grant select, delete on public.event_subscriptions to authenticated;
grant insert (event_id) on public.event_subscriptions to authenticated;

alter table public.event_subscriptions enable row level security;

create policy "Ognuno vede le proprie iscrizioni" on public.event_subscriptions
  for select to authenticated using (profile_id = (select auth.uid()));
-- Ci si iscrive solo per sé e solo a eventi pubblicati (la sottoquery rispetta le regole di events).
create policy "Ognuno si iscrive per sé" on public.event_subscriptions
  for insert to authenticated
  with check (
    profile_id = (select auth.uid())
    and exists (select 1 from public.events e where e.id = event_subscriptions.event_id)
  );
create policy "Ognuno si disiscrive per sé" on public.event_subscriptions
  for delete to authenticated using (profile_id = (select auth.uid()));

-- I prossimi eventi a cui sei iscritto, anche quelli già iniziati ma non finiti.
-- Dall'app: supabase.from('my_upcoming_events').select('*').order('starts_at')
create view public.my_upcoming_events
with (security_invoker = true)
as
select
  e.id,
  e.title,
  e.description,
  e.starts_at,
  e.ends_at,
  e.campus_id,
  e.building_id,
  e.place_id,
  s.created_at as subscribed_at
from public.event_subscriptions s
join public.events e on e.id = s.event_id
where s.profile_id = (select auth.uid())
  and e.is_published
  and coalesce(e.ends_at, e.starts_at) >= now();

revoke all on public.my_upcoming_events from anon, authenticated;
grant select on public.my_upcoming_events to authenticated;
