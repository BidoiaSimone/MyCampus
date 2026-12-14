-- Ca' Foscari Zattere: campus, edificio, piani e luoghi arrivati con la migrazione.
-- Si esegue con: bun run db:test (ogni file gira in una transazione annullata alla fine).
begin;
create extension if not exists pgtap with schema extensions;
select plan(5);

select results_eq(
  $$ select name from public.campuses where id = 'zattere' $$,
  array['Ca'' Foscari Zattere'], 'il campus Zattere esiste');
select results_eq(
  $$ select campus_id from public.buildings where id = 'cfz' $$,
  array['zattere'], 'CFZ sta a Zattere');
select results_eq(
  $$ select level::int from public.building_floors where building_id = 'cfz' order by level $$,
  array[0, 1], 'CFZ ha piano terra e primo piano');
select results_eq(
  $$ select floor::int from public.places where building_id = 'cfz' and name = 'Tesa 3' order by floor $$,
  array[0, 1], 'Tesa 3 è su tutti e due i piani, e floor segue il piano');
select results_eq(
  $$ select count(*)::int from public.places where building_id = 'cfz' and is_verified $$,
  array[0], 'i luoghi di CFZ aspettano la verifica di un moderatore');

select * from finish();
rollback;
