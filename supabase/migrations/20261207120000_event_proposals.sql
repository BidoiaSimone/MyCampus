-- MyCampus: eventi proposti da tutti
-- Fino a oggi solo i moderatori creavano eventi. Ora chiunque abbia fatto l'accesso può
-- proporne uno: nasce non pubblicato e lo vede solo chi l'ha proposto (e i moderatori).
-- Diventa visibile a tutti quando un moderatore lo pubblica (is_published = true): la policy
-- "I moderatori modificano gli eventi" resta com'è, quindi pubblicare resta cosa loro.
-- La schermata dei moderatori per approvare o rifiutare arriverà con una migrazione a parte.

-- Il punto preciso, scritto a mano ("Atrium", "Room A1"), da affiancare all'edificio.
alter table public.events
  add column spot text check (spot is null or length(trim(spot)) between 1 and 80),
  add constraint events_title_length check (length(title) <= 80),
  add constraint events_description_length check (description is null or length(description) <= 500);

create index events_created_by_idx on public.events (created_by);

-- Chi propone vede le proprie proposte, anche prima della pubblicazione.
drop policy "Gli utenti registrati leggono gli eventi pubblicati" on public.events;
create policy "Si leggono gli eventi pubblicati e le proprie proposte"
  on public.events
  for select to authenticated
  using (
    is_published
    or created_by = (select auth.uid())
    or (select private.is_moderator())
  );

-- I moderatori inseriscono come prima (anche già pubblicati). Tutti gli altri propongono:
-- l'evento parte non pubblicato, è a nome loro e non può essere già passato.
-- created_by lo scrive il trigger events_before_write, che gira prima di questo controllo.
drop policy "I moderatori aggiungono eventi" on public.events;
create policy "Chi ha fatto l'accesso propone eventi" on public.events
  for insert to authenticated
  with check (
    (select private.is_moderator())
    or (
      not is_published
      and created_by = (select auth.uid())
      and starts_at > now()
    )
  );

-- Ci si iscrive solo agli eventi pubblicati: ora che si leggono anche le proprie proposte,
-- la sottoquery deve controllarlo esplicitamente.
drop policy "Ognuno si iscrive per sé" on public.event_subscriptions;
create policy "Ognuno si iscrive per sé" on public.event_subscriptions
  for insert to authenticated
  with check (
    profile_id = (select auth.uid())
    and exists (
      select 1 from public.events e
      where e.id = event_subscriptions.event_id and e.is_published
    )
  );
