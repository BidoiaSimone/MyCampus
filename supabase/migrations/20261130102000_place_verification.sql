-- MyCampus: verifica dei luoghi
-- Un luogo è verificato quando un moderatore è andato a controllarlo di persona.
-- Chi l'ha inserito non può verificarlo da solo: serve un secondo paio d'occhi.
-- Se poi il luogo viene spostato, la verifica non vale più.

alter table public.places
  add column is_verified boolean not null default false,
  add column verified_by uuid references public.profiles (id) on delete set null,
  add column verified_at timestamptz,
  add column entered_by  uuid references public.profiles (id) on delete set null,
  add column source      text,      -- da dove viene l'informazione
  add column step_free   boolean,   -- si arriva senza gradini? vuoto = non l'abbiamo ancora controllato
  add column photo_path  text,      -- percorso nel bucket place-photos
  add constraint places_verification_consistent check (
    (is_verified and verified_at is not null)
    or (not is_verified and verified_by is null and verified_at is null)
  ),
  add constraint places_four_eyes check (
    verified_by is null or entered_by is null or verified_by <> entered_by
  );

-- Chi inserisce o sposta un luogo ne diventa l'autore. Se un luogo verificato
-- cambia edificio, piano o aula va ricontrollato, quindi la verifica si azzera.
-- Correggere un refuso nel nome o nella descrizione invece non tocca la verifica.
create function private.places_before_write() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.entered_by := coalesce((select auth.uid()), new.entered_by);
  elsif (new.building_id, new.floor, new.room_code)
        is distinct from (old.building_id, old.floor, old.room_code) then
    new.entered_by  := coalesce((select auth.uid()), new.entered_by);
    new.is_verified := false;
    new.verified_by := null;
    new.verified_at := null;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function private.places_before_write() from public;

create trigger places_before_write
  before insert or update on public.places
  for each row execute function private.places_before_write();

-- Dall'app si scrivono solo i contenuti del luogo. Verifica e autore li cambiano
-- solo verify_place e il trigger, così "verificato" vuol dire davvero qualcosa.
revoke all on public.places from anon, authenticated;
grant select, delete on public.places to authenticated;
grant insert (category_id, building_id, name, room_code, floor, description, location,
              source, step_free, photo_path)
  on public.places to authenticated;
grant update (category_id, building_id, name, room_code, floor, description, location,
              source, step_free, photo_path)
  on public.places to authenticated;

drop policy "Lettura pubblica dei luoghi" on public.places;

-- Chi ha fatto login vede tutti i luoghi; quelli non ancora verificati l'app li segna come tali.
create policy "Gli utenti registrati leggono i luoghi" on public.places
  for select to authenticated using (true);
create policy "I moderatori aggiungono luoghi" on public.places
  for insert to authenticated with check ((select private.is_moderator()));
create policy "I moderatori modificano i luoghi" on public.places
  for update to authenticated using ((select private.is_moderator())) with check ((select private.is_moderator()));
-- Un luogo sbagliato non si corregge: si cancella e se ne inserisce uno giusto.
-- I moderatori possono cancellare quelli non ancora verificati, gli admin qualsiasi.
create policy "I moderatori cancellano i luoghi non verificati" on public.places
  for delete to authenticated
  using ((select private.is_admin()) or ((select private.is_moderator()) and not is_verified));

-- Segna un luogo come verificato (o toglie la verifica). La chiamano i moderatori
-- dopo il controllo sul posto: supabase.rpc('verify_place', { target_place: id })
create function public.verify_place(target_place uuid, verified boolean default true)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  author uuid;
begin
  if not (select private.is_moderator()) then
    raise exception 'Only moderators can verify places' using errcode = '42501';
  end if;

  select p.entered_by into author from public.places p where p.id = target_place for update;
  if not found then
    raise exception 'Place not found' using errcode = 'P0002';
  end if;
  if verified and author = (select auth.uid()) then
    raise exception 'The author of a place cannot verify it' using errcode = '42501';
  end if;

  update public.places
  set is_verified = verified,
      verified_by = case when verified then (select auth.uid()) end,
      verified_at = case when verified then now() end
  where id = target_place;
end;
$$;

revoke all on function public.verify_place(uuid, boolean) from public, anon, authenticated;
grant execute on function public.verify_place(uuid, boolean) to authenticated;
