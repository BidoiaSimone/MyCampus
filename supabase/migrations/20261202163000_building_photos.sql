-- MyCampus: una foto per ogni edificio
-- La foto dell'ingresso (o della facciata) aiuta chi arriva per la prima volta a riconoscere
-- l'edificio. È facoltativa: un edificio senza foto si mostra come prima.
-- Come per le altre foto, nel database salviamo il percorso del file, mai l'URL completo.

alter table public.buildings
  add column photo_path text;   -- es. 'gamma/ingresso.jpg', nel bucket building-photos

comment on column public.buildings.photo_path is
  'Percorso nel bucket building-photos. Se vuoto l''app non mostra la foto.';

-- Nessun permesso nuovo sulla tabella: la colonna segue quelli degli edifici
-- (li modificano i moderatori).

-- Dove stanno le foto ----------------------------------------------------------------
-- Stesse regole di place-photos: chi ha l'URL la vede (è la facciata di un edificio,
-- niente di riservato); caricarle, sostituirle e toglierle spetta ai moderatori.
-- Dove mettere i file: building-photos/<id edificio>/<file>

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('building-photos', 'building-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "I moderatori caricano foto degli edifici" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'building-photos' and (select private.is_moderator()));
create policy "I moderatori sostituiscono foto degli edifici" on storage.objects
  for update to authenticated
  using (bucket_id = 'building-photos' and (select private.is_moderator()))
  with check (bucket_id = 'building-photos' and (select private.is_moderator()));
create policy "I moderatori cancellano foto degli edifici" on storage.objects
  for delete to authenticated
  using (bucket_id = 'building-photos' and (select private.is_moderator()));
