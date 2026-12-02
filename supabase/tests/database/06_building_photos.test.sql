-- La foto di ogni edificio: colonna, bucket e chi può caricarla.
-- Si esegue con: bun run db:test (ogni file gira in una transazione annullata alla fine).
begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-000000000031', 'foto.studente@test.it'),
  ('00000000-0000-0000-0000-000000000032', 'foto.moderatore@test.it');
update public.profiles set role = 'moderator' where id = '00000000-0000-0000-0000-000000000032';

select has_column('public', 'buildings', 'photo_path', 'gli edifici hanno il percorso della foto');
select results_eq(
  $$ select public, file_size_limit from storage.buckets where id = 'building-photos' $$,
  $$ values (true, 5242880::bigint) $$,
  'il bucket delle foto degli edifici esiste, è pubblico e accetta fino a 5 MB');

select results_eq(
  $$ select id from public.buildings where campus_id = 'scientifico' and photo_path is null order by id $$,
  $$ values ('epsilon'), ('eta') $$,
  'tutti gli edifici del campus scientifico hanno la foto, tranne Epsilon ed Eta');

-- Come studente: vede la foto, non la cambia e non carica file.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-000000000031", "role": "authenticated"}';

select lives_ok(
  $$ select photo_path from public.buildings where id = 'gamma' $$,
  'uno studente legge il percorso della foto');
select is_empty(
  $$ update public.buildings set photo_path = 'gamma/abusiva.jpg' where id = 'gamma' returning id $$,
  'uno studente non cambia la foto di un edificio');
select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values ('building-photos', 'gamma/abusiva.jpg') $$,
  '42501', null, 'uno studente non carica foto degli edifici');
reset role;

-- Come moderatore: carica la foto e la collega all'edificio.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-000000000032", "role": "authenticated"}';

select lives_ok(
  $$ insert into storage.objects (bucket_id, name) values ('building-photos', 'gamma/ingresso.jpg') $$,
  'un moderatore carica la foto di un edificio');
select isnt_empty(
  $$ update public.buildings set photo_path = 'gamma/ingresso.jpg' where id = 'gamma' returning id $$,
  'un moderatore collega la foto all''edificio');
reset role;

select * from finish();
rollback;
