-- La mappa di ogni campus e i pin degli edifici.
-- Si esegue con: bun run db:test (ogni file gira in una transazione annullata alla fine).
begin;
create extension if not exists pgtap with schema extensions;
select plan(11);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-000000000021', 'mappa.studente@test.it'),
  ('00000000-0000-0000-0000-000000000022', 'mappa.admin@test.it');
update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-000000000022';

-- I dati arrivati con le migrazioni.
select results_eq(
  $$ select map_light_path, map_dark_path, map_width, map_height from public.campuses where id = 'scientifico' $$,
  $$ values ('scientifico/light.png', 'scientifico/dark.png', 1440, 2560) $$,
  'il campus scientifico ha la sua mappa');
select results_eq(
  $$ select count(*)::int from public.buildings
     where campus_id = 'scientifico' and map_x is not null and map_y is not null $$,
  array[8], 'gli 8 edifici del campus scientifico hanno il pin');
select results_eq(
  $$ select public from storage.buckets where id = 'campus-maps' $$,
  array[true], 'il bucket delle mappe esiste ed è pubblico');

-- I vincoli.
select throws_ok(
  $$ update public.buildings set map_x = 1.5 where id = 'alfa' $$,
  '23514', null, 'un pin non esce dall''immagine');
select throws_ok(
  $$ update public.buildings set map_y = null where id = 'alfa' $$,
  '23514', null, 'un pin ha entrambe le coordinate o nessuna');
select throws_ok(
  $$ update public.buildings set map_color_light = 'rosso' where id = 'alfa' $$,
  '23514', null, 'il colore del pin è un esadecimale #RRGGBB');
select throws_ok(
  $$ update public.campuses set map_width = null where id = 'scientifico' $$,
  '23514', null, 'la mappa ha sempre immagine e dimensioni');

-- Come studente: legge la mappa, non la cambia e non carica file.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-000000000021", "role": "authenticated"}';

select results_eq(
  $$ select map_label from public.buildings where id = 'gamma' $$,
  array['GAMMA'], 'uno studente legge i pin');
select is_empty(
  $$ update public.campuses set map_light_path = 'altro.png' where id = 'scientifico' returning id $$,
  'uno studente non cambia la mappa del campus');
select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values ('campus-maps', 'scientifico/abusiva.png') $$,
  '42501', null, 'uno studente non carica mappe');
reset role;

-- Come admin: carica una mappa.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-000000000022", "role": "authenticated"}';

select lives_ok(
  $$ insert into storage.objects (bucket_id, name) values ('campus-maps', 'scientifico/nuova.png') $$,
  'un admin carica una mappa');
reset role;

select * from finish();
rollback;
