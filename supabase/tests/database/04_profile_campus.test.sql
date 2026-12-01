-- Il campus scelto nel profilo.
-- Si esegue con: bun run db:test (ogni file gira in una transazione annullata alla fine).
begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

-- Un secondo campus di prova (senza edifici, così si può cancellare) e due studenti.
insert into public.campuses (id, name) values ('test-campus', 'Campus di prova');
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-000000000011', 'campus1@test.it'),
  ('00000000-0000-0000-0000-000000000012', 'campus2@test.it');

select is(
  (select campus_id from public.profiles where id = '00000000-0000-0000-0000-000000000011'),
  null, 'chi si registra parte senza campus');

-- Come studente 1.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-000000000011", "role": "authenticated"}';

select lives_ok(
  $$ update public.profiles set campus_id = 'scientifico'
     where id = '00000000-0000-0000-0000-000000000011' $$,
  'uno studente sceglie il proprio campus');
select is(
  (select campus_id from public.profiles where id = '00000000-0000-0000-0000-000000000011'),
  'scientifico', 'la scelta è salvata');
select is_empty(
  $$ update public.profiles set campus_id = 'scientifico'
     where id = '00000000-0000-0000-0000-000000000012' returning id $$,
  'uno studente non cambia il campus di un altro');
select throws_ok(
  $$ update public.profiles set campus_id = 'non-esiste'
     where id = '00000000-0000-0000-0000-000000000011' $$,
  '23503', null, 'non si sceglie un campus che non esiste');
select lives_ok(
  $$ update public.profiles set campus_id = 'test-campus'
     where id = '00000000-0000-0000-0000-000000000011' $$,
  'il campus si può cambiare');
reset role;

-- Se il campus viene cancellato, il profilo torna senza campus.
delete from public.campuses where id = 'test-campus';
select is(
  (select campus_id from public.profiles where id = '00000000-0000-0000-0000-000000000011'),
  null, 'cancellato il campus, il profilo torna senza campus');

select * from finish();
rollback;
