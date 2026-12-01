-- MyCampus: la mappa di ogni campus
-- Ogni campus ha la sua pianta: un'immagine PNG (una chiara e, se c'è, una scura) nel bucket campus-maps.
-- Sopra la pianta ci sono i pin degli edifici. La punta del pin sta in (map_x, map_y): frazioni di
-- larghezza e altezza dell'immagine (0 = bordo sinistro/alto, 1 = destro/basso), così la posizione
-- vale a qualsiasi dimensione dello schermo e con qualsiasi zoom.

-- Campus -------------------------------------------------------------------------

alter table public.campuses
  add column map_light_path text,                            -- es. 'scientifico/light.png'
  add column map_dark_path  text,                            -- se vuoto, anche col tema scuro si usa la chiara
  add column map_width      integer check (map_width > 0),   -- in pixel: servono al rapporto d'aspetto
  add column map_height     integer check (map_height > 0),
  -- La mappa o c'è tutta (immagine e dimensioni) o non c'è.
  add constraint campuses_map_complete
    check (num_nulls(map_light_path, map_width, map_height) in (0, 3));

comment on column public.campuses.map_light_path is
  'Percorso nel bucket campus-maps. Senza mappa l''app mostra un segnaposto.';

-- Edifici: il loro pin sulla mappa ------------------------------------------------

alter table public.buildings
  add column map_label       text,   -- testo corto sul pin, es. 'GAMMA'; se vuoto l'app usa il nome
  add column map_x           real check (map_x between 0 and 1),
  add column map_y           real check (map_y between 0 and 1),
  add column map_color_light text check (map_color_light ~ '^#[0-9A-Fa-f]{6}$'),  -- testo del pin, tema chiaro
  add column map_color_dark  text check (map_color_dark  ~ '^#[0-9A-Fa-f]{6}$'),  -- testo del pin, tema scuro
  -- Un edificio senza posizione semplicemente non ha pin.
  add constraint buildings_map_position check (num_nulls(map_x, map_y) in (0, 2));

-- Nessun permesso nuovo: le colonne seguono quelli delle tabelle
-- (campus modificabili dagli admin, edifici dai moderatori).

-- Dove stanno le piante ------------------------------------------------------------
-- Come le foto: chi ha l'URL la vede (è la pianta del campus, niente di riservato);
-- caricarle, sostituirle e toglierle spetta agli admin, come aggiungere un campus.
-- In locale i file arrivano da supabase/storage/campus-maps (vedi [storage.buckets] in config.toml).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('campus-maps', 'campus-maps', true, 10485760, array['image/png', 'image/webp', 'image/jpeg'])
on conflict (id) do nothing;

create policy "Gli admin caricano le mappe" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'campus-maps' and (select private.is_admin()));
create policy "Gli admin sostituiscono le mappe" on storage.objects
  for update to authenticated
  using (bucket_id = 'campus-maps' and (select private.is_admin()))
  with check (bucket_id = 'campus-maps' and (select private.is_admin()));
create policy "Gli admin cancellano le mappe" on storage.objects
  for delete to authenticated
  using (bucket_id = 'campus-maps' and (select private.is_admin()));
