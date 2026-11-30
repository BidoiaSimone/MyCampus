-- MyCampus: campus, piani degli edifici, categorie da accendere e spegnere
-- Da qui in poi l'app si usa solo con un account: chi non ha fatto login non legge più nulla.
-- I campi per la mappa a immagine (foto del campus, puntine sugli edifici) arriveranno con la mappa.

-- Campus ---------------------------------------------------------------------

create table public.campuses (
  id      text primary key,   -- slug stabile, es. 'scientifico'
  name    text not null,
  address text
);

-- Senza un campus non funziona niente, quindi lo crea la migrazione e non il seed.
insert into public.campuses (id, name, address) values
  ('scientifico', 'Campus scientifico via Torino', 'Via Torino 155, 30170 Venezia Mestre');

revoke all on public.campuses from anon, authenticated;
grant select, insert, update, delete on public.campuses to authenticated;

alter table public.campuses enable row level security;

create policy "Gli utenti registrati leggono i campus" on public.campuses
  for select to authenticated using (true);
create policy "Gli admin aggiungono campus" on public.campuses
  for insert to authenticated with check ((select private.is_admin()));
create policy "Gli admin modificano i campus" on public.campuses
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Gli admin cancellano i campus" on public.campuses
  for delete to authenticated using ((select private.is_admin()));

-- Edifici: ognuno sta in un campus -------------------------------------------------

alter table public.buildings add column campus_id text references public.campuses (id);
update public.buildings set campus_id = 'scientifico' where campus_id is null;
alter table public.buildings alter column campus_id set not null;
create index buildings_campus_idx on public.buildings (campus_id);

revoke all on public.buildings from anon, authenticated;
grant select, insert, update, delete on public.buildings to authenticated;

drop policy "Lettura pubblica degli edifici" on public.buildings;

create policy "Gli utenti registrati leggono gli edifici" on public.buildings
  for select to authenticated using (true);
create policy "I moderatori aggiungono edifici" on public.buildings
  for insert to authenticated with check ((select private.is_moderator()));
create policy "I moderatori modificano gli edifici" on public.buildings
  for update to authenticated using ((select private.is_moderator())) with check ((select private.is_moderator()));
create policy "Gli admin cancellano gli edifici" on public.buildings
  for delete to authenticated using ((select private.is_admin()));

-- La vista della mappa legge gli edifici con i permessi di chi la usa (security_invoker),
-- quindi vale lo stesso discorso: solo chi ha fatto login.
revoke all on public.building_locations from anon, authenticated;
grant select on public.building_locations to authenticated;

-- Piani: così un luogo non può finire su un piano che non c'è ----------------------

create table public.building_floors (
  building_id text not null references public.buildings (id) on delete cascade,
  level       smallint not null,   -- per ordinare: 0 = piano terra, -1 = interrato
  label       text,                -- come lo chiamano i cartelli, es. 'ZETA B'; se vuoto l'app usa il numero
  primary key (building_id, level)
);

revoke all on public.building_floors from anon, authenticated;
grant select, insert, update, delete on public.building_floors to authenticated;

alter table public.building_floors enable row level security;

create policy "Gli utenti registrati leggono i piani" on public.building_floors
  for select to authenticated using (true);
create policy "I moderatori aggiungono piani" on public.building_floors
  for insert to authenticated with check ((select private.is_moderator()));
create policy "I moderatori modificano i piani" on public.building_floors
  for update to authenticated using ((select private.is_moderator())) with check ((select private.is_moderator()));
create policy "Gli admin cancellano i piani" on public.building_floors
  for delete to authenticated using ((select private.is_admin()));

-- Prima di aggiungere il vincolo creiamo i piani che i luoghi esistenti usano già,
-- altrimenti la migrazione fallirebbe sui dati che ci sono.
insert into public.building_floors (building_id, level)
select distinct building_id, floor from public.places where floor is not null
on conflict do nothing;

-- I luoghi all'aperto non hanno piano: con floor vuoto il vincolo non si controlla.
alter table public.places
  add constraint places_building_floor_fkey
  foreign key (building_id, floor) references public.building_floors (building_id, level);

-- Categorie: se una non serve si spegne, senza cancellare i suoi luoghi -------------

alter table public.categories add column is_active boolean not null default true;

revoke all on public.categories from anon, authenticated;
grant select, insert, update, delete on public.categories to authenticated;

drop policy "Lettura pubblica delle categorie" on public.categories;

create policy "Gli utenti registrati leggono le categorie" on public.categories
  for select to authenticated using (true);
create policy "Gli admin aggiungono categorie" on public.categories
  for insert to authenticated with check ((select private.is_admin()));
create policy "Gli admin modificano le categorie" on public.categories
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Gli admin cancellano le categorie" on public.categories
  for delete to authenticated using ((select private.is_admin()));
