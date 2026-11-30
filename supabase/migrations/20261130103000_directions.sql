-- MyCampus: indicazioni a schede fotografiche
-- Un percorso porta a un luogo oppure a un intero edificio: così il tratto
-- "cancello → edificio" lo scriviamo una volta e lo riusiamo per tutte le aule dentro.
-- Si parte dall'ingresso di un edificio o da un punto descritto a parole (es. il cancello di via Torino).

create type public.route_setting as enum ('indoor', 'outdoor');

create table public.routes (
  id                      uuid primary key default gen_random_uuid(),
  destination_place_id    uuid references public.places (id) on delete cascade,
  destination_building_id text references public.buildings (id) on delete cascade,
  start_building_id       text references public.buildings (id),
  start_label             text,   -- in inglese, es. 'Via Torino gate'
  is_published            boolean not null default false,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now(),
  constraint routes_one_destination
    check (num_nonnulls(destination_place_id, destination_building_id) = 1),
  constraint routes_has_start
    check (start_building_id is not null or nullif(trim(start_label), '') is not null)
);

create index routes_destination_place_idx on public.routes (destination_place_id);
create index routes_destination_building_idx on public.routes (destination_building_id);

create trigger routes_set_updated_at
  before update on public.routes
  for each row execute function private.set_updated_at();

create table public.route_steps (
  route_id       uuid not null references public.routes (id) on delete cascade,
  step_number    smallint not null check (step_number > 0),
  instruction_en text not null,   -- l'inglese serve sempre: molti utenti sono studenti internazionali
  instruction_it text,
  photo_path     text,            -- percorso nel bucket route-photos
  setting        public.route_setting not null,
  primary key (route_id, step_number)
);

revoke all on public.routes, public.route_steps from anon, authenticated;
grant select, insert, update, delete on public.routes, public.route_steps to authenticated;

alter table public.routes enable row level security;
alter table public.route_steps enable row level security;

-- Gli studenti vedono i percorsi pubblicati; i moderatori anche quelli ancora in lavorazione.
create policy "Gli utenti registrati leggono i percorsi pubblicati" on public.routes
  for select to authenticated
  using (is_published or (select private.is_moderator()));
create policy "I moderatori aggiungono percorsi" on public.routes
  for insert to authenticated with check ((select private.is_moderator()));
create policy "I moderatori modificano i percorsi" on public.routes
  for update to authenticated using ((select private.is_moderator())) with check ((select private.is_moderator()));
create policy "Gli admin cancellano i percorsi" on public.routes
  for delete to authenticated using ((select private.is_admin()));

-- Una scheda si vede se si vede il suo percorso (la sottoquery rispetta già le regole di routes).
create policy "Le schede seguono il percorso" on public.route_steps
  for select to authenticated
  using (exists (select 1 from public.routes r where r.id = route_steps.route_id));
create policy "I moderatori aggiungono schede" on public.route_steps
  for insert to authenticated with check ((select private.is_moderator()));
create policy "I moderatori modificano le schede" on public.route_steps
  for update to authenticated using ((select private.is_moderator())) with check ((select private.is_moderator()));
-- Togliere una scheda è normale quando si sistema un percorso, quindi lo fanno i moderatori.
create policy "I moderatori cancellano le schede" on public.route_steps
  for delete to authenticated using ((select private.is_moderator()));
