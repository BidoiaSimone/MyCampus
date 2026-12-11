-- MyCampus: la piantina di ogni piano
-- Ogni piano di un edificio può avere la sua piantina: un'immagine (una chiara e, se c'è, una
-- scura) nel bucket floor-plans, come la mappa del campus. Finché non c'è, l'app mostra
-- "No floor plan yet".
-- Un luogo può avere la sua posizione sulla piantina del suo piano, in (plan_x, plan_y): frazioni
-- di larghezza e altezza dell'immagine (0 = bordo sinistro/alto, 1 = destro/basso), come i pin
-- degli edifici sulla mappa. Senza posizione la piantina si vede lo stesso, senza segno.

-- Piani: la piantina ------------------------------------------------------------------

alter table public.building_floors
  add column plan_light_path text,                             -- es. 'alfa/bas-2-light.png'
  add column plan_dark_path  text,                             -- se vuoto, anche col tema scuro si usa la chiara
  add column plan_width      integer check (plan_width > 0),   -- in pixel: servono al rapporto d'aspetto
  add column plan_height     integer check (plan_height > 0),
  -- La piantina o c'è tutta (immagine e dimensioni) o non c'è.
  add constraint building_floors_plan_complete
    check (num_nulls(plan_light_path, plan_width, plan_height) in (0, 3));

comment on column public.building_floors.plan_light_path is
  'Percorso nel bucket floor-plans. Senza piantina l''app mostra un segnaposto.';

-- Luoghi: dove stanno sulla piantina ---------------------------------------------------

alter table public.places
  add column plan_x real check (plan_x between 0 and 1),
  add column plan_y real check (plan_y between 0 and 1),
  add constraint places_plan_position check (num_nulls(plan_x, plan_y) in (0, 2));

-- Come gli altri contenuti del luogo, la posizione si può scrivere dall'app
-- (le policy sulle righe restano quelle dei luoghi: moderatori).
grant insert (plan_x, plan_y) on public.places to authenticated;
grant update (plan_x, plan_y) on public.places to authenticated;

-- Dove stanno le piantine --------------------------------------------------------------
-- Come le foto degli edifici: chi ha l'URL la vede (niente di riservato);
-- caricarle, sostituirle e toglierle spetta ai moderatori, che curano edifici e piani.
-- In locale i file arrivano da supabase/storage/floor-plans (vedi [storage.buckets] in config.toml).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('floor-plans', 'floor-plans', true, 10485760, array['image/png', 'image/webp', 'image/jpeg'])
on conflict (id) do nothing;

create policy "I moderatori caricano le piantine" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'floor-plans' and (select private.is_moderator()));
create policy "I moderatori sostituiscono le piantine" on storage.objects
  for update to authenticated
  using (bucket_id = 'floor-plans' and (select private.is_moderator()))
  with check (bucket_id = 'floor-plans' and (select private.is_moderator()));
create policy "I moderatori cancellano le piantine" on storage.objects
  for delete to authenticated
  using (bucket_id = 'floor-plans' and (select private.is_moderator()));
