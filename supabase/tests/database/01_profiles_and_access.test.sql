-- Profili, ruoli e accesso senza account.
-- Si esegue con: bun run db:test (ogni file gira in una transazione annullata alla fine).
begin;
create extension if not exists pgtap with schema extensions;
select plan(13);

-- Utenti di prova: lo studente 1, lo studente 2, un admin.
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-000000000001', 'studente1@test.it', '{"display_name": "Studente Uno"}'),
  ('00000000-0000-0000-0000-000000000002', 'studente2@test.it', '{}'),
  ('00000000-0000-0000-0000-0000000000ad', 'admin@test.it', '{}');
update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-0000000000ad';

-- Chi si registra riceve un profilo da studente, con le email spente.
select results_eq(
  $$ select role::text, notify_by_email, display_name from public.profiles
     where id = '00000000-0000-0000-0000-000000000001' $$,
  $$ values ('student', false, 'Studente Uno') $$,
  'chi si registra riceve un profilo da studente, notifiche spente'
);

-- Senza account non si legge nulla.
set local role anon;
select throws_ok($$ select * from public.places $$, '42501', null, 'senza account: luoghi non leggibili');
select throws_ok($$ select * from public.categories $$, '42501', null, 'senza account: categorie non leggibili');
select throws_ok($$ select * from public.my_upcoming_events $$, '42501', null, 'senza account: eventi non leggibili');
reset role;

-- Come studente 1.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-000000000001", "role": "authenticated"}';

select results_eq($$ select count(*)::int from public.profiles $$, array[1],
  'uno studente vede solo il proprio profilo');
select lives_ok(
  $$ update public.profiles set display_name = 'Nuovo nome', notify_by_email = true
     where id = '00000000-0000-0000-0000-000000000001' $$,
  'uno studente modifica nome e notifiche del proprio profilo');
select is((select display_name from public.profiles where id = '00000000-0000-0000-0000-000000000001'),
  'Nuovo nome', 'la modifica è salvata');
select is_empty(
  $$ update public.profiles set display_name = 'Intruso'
     where id = '00000000-0000-0000-0000-000000000002' returning id $$,
  'uno studente non modifica il profilo di un altro');
select throws_ok(
  $$ update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-000000000001' $$,
  '42501', null, 'nessuno cambia il proprio ruolo scrivendo la colonna');
select throws_ok(
  $$ select public.set_user_role('00000000-0000-0000-0000-000000000001', 'admin') $$,
  '42501', null, 'uno studente non usa set_user_role');
reset role;

-- Come admin.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000ad", "role": "authenticated"}';

select throws_ok(
  $$ select public.set_user_role('00000000-0000-0000-0000-0000000000ad', 'student') $$,
  'P0001', null, 'un admin non si toglie il ruolo da solo');
select lives_ok(
  $$ select public.set_user_role('00000000-0000-0000-0000-000000000002', 'moderator') $$,
  'un admin promuove uno studente a moderatore');
select results_eq(
  $$ select role::text from public.profiles where id = '00000000-0000-0000-0000-000000000002' $$,
  array['moderator'], 'il nuovo ruolo è salvato e l''admin vede gli altri profili');
reset role;

select * from finish();
rollback;
