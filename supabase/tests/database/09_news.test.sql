-- News: le leggono tutti, le scrivono solo moderatori e admin, subito visibili.
-- Gli eventi creati da un moderatore nascono pubblicati.
begin;
create extension if not exists pgtap with schema extensions;
select plan(15);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-000000000001', 'studente@test.it'),
  ('00000000-0000-0000-0000-0000000000a1', 'moderatore@test.it');
update public.profiles set role = 'moderator' where id = '00000000-0000-0000-0000-0000000000a1';

insert into public.campuses (id, name) values ('altro', 'Altro campus') on conflict do nothing;
insert into public.buildings (id, campus_id, name) values
  ('t-bld', 'scientifico', 'Edificio di prova'),
  ('altro-bld', 'altro', 'Edificio altrove');

-- Come moderatore: scrive le news.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}';

select lives_ok(
  $$ insert into public.news (id, campus_id, building_id, spot, title, description, starts_on, ends_on)
     values ('00000000-0000-0000-0000-0000000000b1', 'scientifico', 't-bld', 'Library', 'Biblioteca aperta',
             'Aperta fino a mezzanotte', current_date, current_date + 4) $$,
  'un moderatore scrive una news di più giorni con un luogo');
select results_eq(
  $$ select created_by from public.news where id = '00000000-0000-0000-0000-0000000000b1' $$,
  $$ values ('00000000-0000-0000-0000-0000000000a1'::uuid) $$,
  'la news è a nome di chi l''ha scritta');
select lives_ok(
  $$ insert into public.news (campus_id, title, description) values ('scientifico', 'Wi-Fi', 'Nuovo accesso') $$,
  'luogo e data sono facoltativi');
select throws_ok(
  $$ insert into public.news (campus_id, title, description) values ('scientifico', 'Senza testo', '  ') $$,
  '23514', null, 'la descrizione è obbligatoria');
select throws_ok(
  $$ insert into public.news (campus_id, title, description, starts_on, ends_on)
     values ('scientifico', 'Al contrario', 'x', current_date, current_date - 1) $$,
  '23514', null, 'l''ultimo giorno non viene prima del primo');
select throws_ok(
  $$ insert into public.news (campus_id, title, description, spot) values ('scientifico', 'Punto', 'x', 'Atrium') $$,
  '23514', null, 'il punto preciso richiede un edificio');
select throws_ok(
  $$ insert into public.news (campus_id, building_id, title, description)
     values ('scientifico', 'altro-bld', 'Posto sbagliato', 'x') $$,
  '23514', null, 'l''edificio deve essere dello stesso campus');

-- Un evento creato dal moderatore è subito pubblicato, anche se l'app non lo dice.
insert into public.events (id, campus_id, title, starts_at)
  values ('00000000-0000-0000-0000-0000000000e1', 'scientifico', 'Evento del moderatore', now() + interval '1 day');
select is(
  (select is_published from public.events where id = '00000000-0000-0000-0000-0000000000e1'),
  true, 'l''evento di un moderatore nasce pubblicato');
reset role;

-- Come studente: non cancella un evento pubblicato.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-000000000001", "role": "authenticated"}';
delete from public.events where id = '00000000-0000-0000-0000-0000000000e1';
reset role;
select is(
  (select count(*)::int from public.events where id = '00000000-0000-0000-0000-0000000000e1'),
  1, 'uno studente non cancella un evento');

-- Come studente: legge le news, non le scrive né le tocca.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-000000000001", "role": "authenticated"}';
select results_eq(
  $$ select count(*)::int from public.news where created_by = '00000000-0000-0000-0000-0000000000a1' $$, array[2],
  'uno studente legge le news');
select throws_ok(
  $$ insert into public.news (campus_id, title, description) values ('scientifico', 'Mia news', 'x') $$,
  '42501', null, 'uno studente non scrive news');
delete from public.news where id = '00000000-0000-0000-0000-0000000000b1';
insert into public.events (id, campus_id, title, starts_at)
  values ('00000000-0000-0000-0000-0000000000e2', 'scientifico', 'Proposta', now() + interval '1 day');
reset role;

select is(
  (select count(*)::int from public.news where id = '00000000-0000-0000-0000-0000000000b1'),
  1, 'uno studente non cancella le news');
select is(
  (select is_published from public.events where id = '00000000-0000-0000-0000-0000000000e2'),
  false, 'la proposta di uno studente resta da approvare');

-- Come moderatore: cancella un evento pubblicato e una news.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}';
delete from public.events where id = '00000000-0000-0000-0000-0000000000e1';
delete from public.news where id = '00000000-0000-0000-0000-0000000000b1';
reset role;
select is_empty(
  $$ select 1 from public.events where id = '00000000-0000-0000-0000-0000000000e1' $$,
  'un moderatore cancella un evento pubblicato');
select is_empty(
  $$ select 1 from public.news where id = '00000000-0000-0000-0000-0000000000b1' $$,
  'un moderatore cancella una news');

select * from finish();
rollback;
