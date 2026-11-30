-- Percorsi ed eventi: cosa vede uno studente, iscrizioni, campus degli eventi.
begin;
create extension if not exists pgtap with schema extensions;
select plan(11);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-000000000001', 'studente1@test.it'),
  ('00000000-0000-0000-0000-000000000002', 'studente2@test.it'),
  ('00000000-0000-0000-0000-0000000000a1', 'moderatore@test.it');
update public.profiles set role = 'moderator' where id = '00000000-0000-0000-0000-0000000000a1';

insert into public.campuses (id, name) values ('altro', 'Altro campus');
insert into public.categories (id, label_en, label_it) values ('t-cat', 'Test', 'Prova');
insert into public.buildings (id, campus_id, name) values
  ('t-bld', 'scientifico', 'Edificio di prova'),
  ('altro-bld', 'altro', 'Edificio di un altro campus');
insert into public.building_floors (building_id, level) values ('t-bld', 0);
insert into public.places (id, category_id, building_id, name, floor)
values ('00000000-0000-0000-0000-0000000000f0', 't-cat', 't-bld', 'Aula di prova', 0);

-- Un percorso pubblicato (al luogo) e uno in bozza (all'edificio), con una scheda ciascuno.
insert into public.routes (id, destination_place_id, start_building_id, is_published) values
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000f0', 't-bld', true);
insert into public.routes (id, destination_building_id, start_label, is_published) values
  ('00000000-0000-0000-0000-0000000000c2', 't-bld', 'Via Torino gate', false);
insert into public.route_steps (route_id, step_number, instruction_en, setting) values
  ('00000000-0000-0000-0000-0000000000c1', 1, 'Take the stairs', 'indoor'),
  ('00000000-0000-0000-0000-0000000000c2', 1, 'Walk past the gate', 'outdoor');

-- Un evento pubblicato tra un giorno e uno in bozza.
insert into public.events (id, campus_id, building_id, title, starts_at, is_published) values
  ('00000000-0000-0000-0000-0000000000e1', 'scientifico', 't-bld', 'Evento pubblicato', now() + interval '1 day', true),
  ('00000000-0000-0000-0000-0000000000e2', 'scientifico', null, 'Evento in bozza', now() + interval '1 day', false);

-- Come studente 1.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-000000000001", "role": "authenticated"}';

select results_eq(
  $$ select id from public.routes where id in ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000c2') $$,
  array['00000000-0000-0000-0000-0000000000c1'::uuid], 'uno studente vede solo i percorsi pubblicati');
select is_empty(
  $$ select 1 from public.route_steps where route_id = '00000000-0000-0000-0000-0000000000c2' $$,
  'le schede di un percorso in bozza sono nascoste');
select results_eq(
  $$ select id from public.events where id in ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000e2') $$,
  array['00000000-0000-0000-0000-0000000000e1'::uuid], 'uno studente vede solo gli eventi pubblicati');
select lives_ok(
  $$ insert into public.event_subscriptions (event_id) values ('00000000-0000-0000-0000-0000000000e1') $$,
  'uno studente si iscrive a un evento pubblicato');
select throws_ok(
  $$ insert into public.event_subscriptions (profile_id, event_id)
     values ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-0000000000e1') $$,
  '42501', null, 'uno studente non iscrive qualcun altro');
select throws_ok(
  $$ insert into public.event_subscriptions (event_id) values ('00000000-0000-0000-0000-0000000000e2') $$,
  '42501', null, 'non ci si iscrive a un evento in bozza');
select results_eq(
  $$ select id from public.my_upcoming_events $$,
  array['00000000-0000-0000-0000-0000000000e1'::uuid], 'my_upcoming_events mostra l''evento a cui sei iscritto');
reset role;

-- Lo studente 2 si iscrive allo stesso evento; lo studente 1 non vede la sua iscrizione.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-000000000002", "role": "authenticated"}';
insert into public.event_subscriptions (event_id) values ('00000000-0000-0000-0000-0000000000e1');
reset role;

set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-000000000001", "role": "authenticated"}';
select results_eq($$ select count(*)::int from public.event_subscriptions $$, array[1],
  'uno studente vede solo le proprie iscrizioni');
reset role;

-- Come moderatore.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}';
select throws_ok(
  $$ insert into public.events (campus_id, building_id, title, starts_at)
     values ('scientifico', 'altro-bld', 'Evento nel posto sbagliato', now() + interval '2 days') $$,
  '23514', null, 'un evento non può stare in un edificio di un altro campus');
select lives_ok(
  $$ insert into public.events (campus_id, title, starts_at)
     values ('scientifico', 'Evento per tutto il campus', now() + interval '2 days') $$,
  'un moderatore crea un evento per tutto il campus');
reset role;

-- Cancellare un evento cancella anche le iscrizioni.
delete from public.events where id = '00000000-0000-0000-0000-0000000000e1';
select is((select count(*)::int from public.event_subscriptions where event_id = '00000000-0000-0000-0000-0000000000e1'),
  0, 'cancellare un evento cancella le sue iscrizioni');

select * from finish();
rollback;
