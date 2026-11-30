-- Luoghi: chi scrive, verifica a quattro occhi, spostamento, foto.
begin;
create extension if not exists pgtap with schema extensions;
select plan(14);

-- Utenti: uno studente e due moderatori (A e B).
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-000000000001', 'studente@test.it'),
  ('00000000-0000-0000-0000-0000000000a1', 'moderatore.a@test.it'),
  ('00000000-0000-0000-0000-0000000000b1', 'moderatore.b@test.it');
update public.profiles set role = 'moderator'
where id in ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000b1');

-- Dati di prova, indipendenti dal seed.
insert into public.categories (id, label_en, label_it) values ('t-cat', 'Test', 'Prova');
insert into public.buildings (id, campus_id, name) values ('t-bld', 'scientifico', 'Edificio di prova');
insert into public.building_floors (building_id, level) values ('t-bld', 0), ('t-bld', 1);
insert into public.places (id, category_id, building_id, name, floor)
values ('00000000-0000-0000-0000-0000000000f0', 't-cat', 't-bld', 'Luogo senza autore', 0);

-- Come studente.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-000000000001", "role": "authenticated"}';

select throws_ok(
  $$ insert into public.places (category_id, building_id, name, floor) values ('t-cat', 't-bld', 'Abusivo', 0) $$,
  '42501', null, 'uno studente non inserisce luoghi');
select is_empty(
  $$ update public.places set name = 'Cambiato' where building_id = 't-bld' returning id $$,
  'uno studente non modifica luoghi (0 righe)');
select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values ('place-photos', 'x/foto.jpg') $$,
  '42501', null, 'uno studente non carica foto in place-photos');
reset role;

-- Come moderatore A: inserisce un luogo, non può verificarlo.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}';

select lives_ok(
  $$ insert into public.places (category_id, building_id, name, floor) values ('t-cat', 't-bld', 'Microonde di prova', 0) $$,
  'un moderatore inserisce un luogo');
select is(
  (select entered_by from public.places where name = 'Microonde di prova'),
  '00000000-0000-0000-0000-0000000000a1'::uuid, 'chi inserisce diventa l''autore');
select throws_ok(
  $$ update public.places set is_verified = true where name = 'Microonde di prova' $$,
  '42501', null, 'nessuno scrive is_verified direttamente');
select throws_ok(
  $$ select public.verify_place((select id from public.places where name = 'Microonde di prova')) $$,
  '42501', null, 'l''autore non può verificare il proprio luogo');
select lives_ok(
  $$ insert into storage.objects (bucket_id, name) values ('place-photos', 'x/foto.jpg') $$,
  'un moderatore carica foto');
reset role;

-- Come moderatore B: verifica, poi sposta il luogo.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000b1", "role": "authenticated"}';

select lives_ok(
  $$ select public.verify_place((select id from public.places where name = 'Microonde di prova')) $$,
  'un altro moderatore verifica il luogo');
select results_eq(
  $$ select is_verified, verified_by, verified_at is not null from public.places where name = 'Microonde di prova' $$,
  $$ values (true, '00000000-0000-0000-0000-0000000000b1'::uuid, true) $$,
  'la verifica salva chi e quando');
select lives_ok(
  $$ update public.places set floor = 1 where name = 'Microonde di prova' $$,
  'un moderatore sposta il luogo al piano 1');
select results_eq(
  $$ select is_verified, verified_by, verified_at, entered_by from public.places where name = 'Microonde di prova' $$,
  $$ values (false, null::uuid, null::timestamptz, '00000000-0000-0000-0000-0000000000b1'::uuid) $$,
  'spostare un luogo verificato annulla la verifica e cambia autore');

-- Un luogo verificato lo cancella solo un admin.
select lives_ok($$ select public.verify_place('00000000-0000-0000-0000-0000000000f0') $$,
  'un luogo senza autore (es. dal seed) lo verifica qualsiasi moderatore');
select is_empty(
  $$ delete from public.places where id = '00000000-0000-0000-0000-0000000000f0' returning id $$,
  'un moderatore non cancella un luogo verificato');
reset role;

select * from finish();
rollback;
