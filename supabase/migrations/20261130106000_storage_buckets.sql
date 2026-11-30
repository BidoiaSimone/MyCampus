-- MyCampus: dove stanno le foto
-- Chi ha l'URL di una foto la vede: sono foto di corridoi e ingressi, niente di riservato,
-- e così si caricano più in fretta. Caricarle o toglierle invece spetta ai moderatori.
-- Nel database salviamo il percorso del file, mai l'URL completo, così vale sia in locale sia in cloud.
-- Il bucket per la mappa del campus arriverà insieme alla mappa.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('place-photos', 'place-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('route-photos', 'route-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Dove mettere i file: place-photos/<id luogo>/<file> e route-photos/<id percorso>/<file>
create policy "I moderatori caricano foto" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('place-photos', 'route-photos') and (select private.is_moderator()));
create policy "I moderatori sostituiscono foto" on storage.objects
  for update to authenticated
  using (bucket_id in ('place-photos', 'route-photos') and (select private.is_moderator()))
  with check (bucket_id in ('place-photos', 'route-photos') and (select private.is_moderator()));
create policy "I moderatori cancellano foto" on storage.objects
  for delete to authenticated
  using (bucket_id in ('place-photos', 'route-photos') and (select private.is_moderator()));
