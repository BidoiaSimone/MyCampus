-- MyCampus: il campus di ogni utente
-- Ognuno sceglie il proprio campus dal profilo; la scelta segue l'account su ogni dispositivo.
-- Finché è vuoto (anche per chi era già registrato) la home mostra "campus non selezionato".

alter table public.profiles
  add column campus_id text references public.campuses (id) on delete set null;

comment on column public.profiles.campus_id is
  'Il campus scelto dall''utente. Vuoto = non ancora scelto; torna vuoto se il campus viene cancellato.';

-- Serve anche al "on delete set null": senza indice cancellare un campus scorrerebbe tutti i profili.
create index profiles_campus_idx on public.profiles (campus_id);

-- Si aggiunge solo il permesso sulla colonna: la policy "Ognuno modifica il proprio profilo"
-- vale già, quindi ognuno cambia solo il proprio campus.
grant update (campus_id) on public.profiles to authenticated;
