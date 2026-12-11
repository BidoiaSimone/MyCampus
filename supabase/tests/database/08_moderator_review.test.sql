-- La revisione dei moderatori: approvare (pubblicare, verificare) e rifiutare (cancellare).
begin;
create extension if not exists pgtap with schema extensions;
select plan(12);

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-000000000001', 'studente@test.it', '{"display_name": "Giulia"}'),
  ('00000000-0000-0000-0000-0000000000a1', 'moderatore@test.it', '{"display_name": "Marco"}'),
  ('00000000-0000-0000-0000-0000000000a2', 'admin@test.it', '{"display_name": "Team"}');
update public.profiles set role = 'moderator' where id = '00000000-0000-0000-0000-0000000000a1';
update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-0000000000a2';

insert into public.buildings (id, campus_id, name) values ('t-bld', 'scientifico', 'Edificio di prova');
insert into public.events (id, campus_id, title, starts_at, is_published, created_by) values
  ('00000000-0000-0000-0000-0000000000e1', 'scientifico', 'Proposta da approvare', now() + interval '1 day', false, '00000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-0000000000e2', 'scientifico', 'Proposta da rifiutare', now() + interval '1 day', false, '00000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-0000000000e3', 'scientifico', 'Evento pubblico', now() + interval '1 day', true, '00000000-0000-0000-0000-0000000000a2');
insert into public.places (id, category_id, building_id, name, entered_by) values
  ('00000000-0000-0000-0000-0000000000f1', 'microwave', 't-bld', 'Microonde di prova', '00000000-0000-0000-0000-0000000000a2'),
  ('00000000-0000-0000-0000-0000000000f2', 'vending', 't-bld', 'Distributori di prova', '00000000-0000-0000-0000-0000000000a2');

-- Come studente: niente revisione.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-000000000001", "role": "authenticated"}';
delete from public.events where id = '00000000-0000-0000-0000-0000000000e2';
select is_empty(
  $$ select 1 from public.profiles where id <> '00000000-0000-0000-0000-000000000001' $$,
  'uno studente non legge i profili degli altri');
reset role;
select isnt_empty(
  $$ select 1 from public.events where id = '00000000-0000-0000-0000-0000000000e2' $$,
  'uno studente non cancella le proposte');

-- Come moderatore.
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}';
select results_eq(
  $$ select display_name from public.profiles where id = '00000000-0000-0000-0000-000000000001' $$,
  $$ values ('Giulia'::text) $$,
  'un moderatore vede chi ha proposto un evento');
select lives_ok(
  $$ update public.events set is_published = true where id = '00000000-0000-0000-0000-0000000000e1' $$,
  'un moderatore approva (pubblica) una proposta');
delete from public.events where id = '00000000-0000-0000-0000-0000000000e2';
delete from public.events where id = '00000000-0000-0000-0000-0000000000e3';
select lives_ok(
  $$ select public.verify_place('00000000-0000-0000-0000-0000000000f1') $$,
  'un moderatore approva (verifica) un luogo inserito da altri');
delete from public.places where id = '00000000-0000-0000-0000-0000000000f2';
reset role;

-- Undo: l'approvazione si annulla, la proposta torna in attesa.
insert into public.events (id, campus_id, title, starts_at, is_published, created_by) values
  ('00000000-0000-0000-0000-0000000000e4', 'scientifico', 'Approvata per sbaglio', now() + interval '1 day', true, '00000000-0000-0000-0000-000000000001');
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}';
update public.events set is_published = false where id = '00000000-0000-0000-0000-0000000000e4';
select lives_ok(
  $$ select public.verify_place('00000000-0000-0000-0000-0000000000f1', false) $$,
  'un moderatore annulla la verifica di un luogo');
reset role;
select is(
  (select is_published from public.events where id = '00000000-0000-0000-0000-0000000000e4'),
  false, 'un moderatore rimette in attesa un evento approvato');

select is(
  (select is_published from public.events where id = '00000000-0000-0000-0000-0000000000e1'),
  true, 'la proposta approvata è pubblica');
select is_empty(
  $$ select 1 from public.events where id = '00000000-0000-0000-0000-0000000000e2' $$,
  'un moderatore rifiuta (cancella) una proposta');
select is_empty(
  $$ select 1 from public.events where id = '00000000-0000-0000-0000-0000000000e3' $$,
  'un moderatore cancella anche un evento già pubblico (migrazione news)');
select is(
  (select is_verified from public.places where id = '00000000-0000-0000-0000-0000000000f1'),
  false, 'il luogo approvato e poi annullato torna da verificare');
select is_empty(
  $$ select 1 from public.places where id = '00000000-0000-0000-0000-0000000000f2' $$,
  'un moderatore rifiuta (cancella) un luogo non verificato');

select * from finish();
rollback;
