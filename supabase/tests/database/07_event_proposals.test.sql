-- Eventi proposti da tutti: chi propone vede la sua proposta, gli altri no, finché un
-- moderatore non la pubblica. Nessuno studente pubblica da solo.
begin;
create extension if not exists pgtap with schema extensions;
select plan(11);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-000000000001', 'studente1@test.it'),
  ('00000000-0000-0000-0000-000000000002', 'studente2@test.it'),
  ('00000000-0000-0000-0000-0000000000a1', 'moderatore@test.it');
update public.profiles set role = 'moderator' where id = '00000000-0000-0000-0000-0000000000a1';

insert into public.buildings (id, campus_id, name) values ('t-bld', 'scientifico', 'Edificio di prova');

-- Come studente 1: propone un evento.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-000000000001", "role": "authenticated"}';

select lives_ok(
  $$ insert into public.events (id, campus_id, building_id, title, spot, starts_at, ends_at)
     values ('00000000-0000-0000-0000-0000000000e1', 'scientifico', 't-bld', 'Serata giochi', 'Atrium', now() + interval '2 days', now() + interval '2 days 3 hours') $$,
  'uno studente propone un evento');
select results_eq(
  $$ select is_published, created_by from public.events where id = '00000000-0000-0000-0000-0000000000e1' $$,
  $$ values (false, '00000000-0000-0000-0000-000000000001'::uuid) $$,
  'la proposta nasce non pubblicata, a nome di chi l''ha fatta');
select throws_ok(
  $$ insert into public.events (campus_id, title, starts_at, is_published)
     values ('scientifico', 'Pubblicato da solo', now() + interval '1 day', true) $$,
  '42501', null, 'uno studente non pubblica un evento da solo');
select throws_ok(
  $$ insert into public.events (campus_id, title, starts_at)
     values ('scientifico', 'Evento già passato', now() - interval '1 hour') $$,
  '42501', null, 'non si propone un evento già passato');
select throws_ok(
  $$ insert into public.events (campus_id, title, starts_at)
     values ('scientifico', repeat('x', 81), now() + interval '1 day') $$,
  '23514', null, 'il titolo non supera gli 80 caratteri');
-- Gli update di uno studente non toccano nessuna riga: restano ai moderatori.
update public.events set is_published = true where id = '00000000-0000-0000-0000-0000000000e1';
select throws_ok(
  $$ insert into public.event_subscriptions (event_id) values ('00000000-0000-0000-0000-0000000000e1') $$,
  '42501', null, 'non ci si iscrive alla propria proposta non pubblicata');
reset role;

select is(
  (select is_published from public.events where id = '00000000-0000-0000-0000-0000000000e1'),
  false, 'uno studente non pubblica la propria proposta');

-- Come studente 2: la proposta dell'altro non si vede.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-000000000002", "role": "authenticated"}';
select is_empty(
  $$ select 1 from public.events where id = '00000000-0000-0000-0000-0000000000e1' $$,
  'uno studente non vede le proposte degli altri');
reset role;

-- Come moderatore: la vede e la pubblica.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}';
select isnt_empty(
  $$ select 1 from public.events where id = '00000000-0000-0000-0000-0000000000e1' $$,
  'un moderatore vede le proposte');
update public.events set is_published = true where id = '00000000-0000-0000-0000-0000000000e1';
reset role;

-- Pubblicata, la vede anche lo studente 2.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-000000000002", "role": "authenticated"}';
select isnt_empty(
  $$ select 1 from public.events where id = '00000000-0000-0000-0000-0000000000e1' $$,
  'pubblicato da un moderatore, l''evento lo vedono tutti');
select lives_ok(
  $$ insert into public.event_subscriptions (event_id) values ('00000000-0000-0000-0000-0000000000e1') $$,
  'a un evento pubblicato ci si iscrive');
reset role;

select * from finish();
rollback;
