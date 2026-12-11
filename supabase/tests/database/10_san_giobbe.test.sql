-- Il campus San Giobbe: c'è, si può scegliere, e i suoi edifici non si mescolano con lo scientifico.
-- Si esegue con: bun run db:test (ogni file gira in una transazione annullata alla fine).
begin;
create extension if not exists pgtap with schema extensions;
select plan(6);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-000000000091', 'sangiobbe.studente@test.it');

-- I dati arrivati con la migrazione.
select results_eq(
  $$ select name, address from public.campuses where id = 'san-giobbe' $$,
  $$ values ('Campus economico San Giobbe', 'Cannaregio 873, Fondamenta San Giobbe, 30121 Venezia') $$,
  'il campus San Giobbe esiste con il suo indirizzo');
select results_eq(
  $$ select map_light_path, map_dark_path, map_width, map_height from public.campuses where id = 'san-giobbe' $$,
  $$ values ('san-giobbe/light.png', 'san-giobbe/dark.png', 1440, 2560) $$,
  'San Giobbe ha la sua mappa, chiara e scura');
select results_eq(
  $$ select campus_id from public.buildings where id = 'bec' $$,
  array['san-giobbe'], 'la BEC sta a San Giobbe');
select results_eq(
  $$ select count(*)::int from public.buildings where campus_id = 'scientifico' and id = 'bec' $$,
  array[0], 'la BEC non compare tra gli edifici dello scientifico');

-- Come studente: vede il campus nella lista e lo sceglie.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-000000000091", "role": "authenticated"}';

select results_eq(
  $$ select count(*)::int from public.campuses where id = 'san-giobbe' $$,
  array[1], 'uno studente vede San Giobbe tra i campus');
select results_eq(
  $$ update public.profiles set campus_id = 'san-giobbe'
     where id = '00000000-0000-0000-0000-000000000091' returning campus_id $$,
  array['san-giobbe'], 'uno studente sceglie San Giobbe come campus');
reset role;

select * from finish();
rollback;
