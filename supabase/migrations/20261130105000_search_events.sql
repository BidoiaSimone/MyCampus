-- MyCampus: come viene usata la ricerca guidata, senza sapere chi la usa
-- Ogni passo della ricerca aggiunge una riga: solo la categoria al passo 1, poi
-- l'edificio, poi il luogo quando si apre la scheda. Niente utente, dispositivo o IP.
-- Ci serve per capire cosa cercano davvero gli studenti (e cosa non cerca nessuno).

create table public.search_events (
  id          bigint generated always as identity primary key,
  category_id text not null references public.categories (id) on delete cascade,
  building_id text references public.buildings (id) on delete cascade,
  place_id    uuid references public.places (id) on delete cascade,
  created_at  timestamptz not null default now()
);

create index search_events_category_idx on public.search_events (category_id);

revoke all on public.search_events from anon, authenticated;
grant insert (category_id, building_id, place_id) on public.search_events to authenticated;
grant select on public.search_events to authenticated;

alter table public.search_events enable row level security;

create policy "Gli utenti registrati registrano le ricerche" on public.search_events
  for insert to authenticated with check (true);
create policy "I moderatori leggono le ricerche" on public.search_events
  for select to authenticated using ((select private.is_moderator()));

-- Il riassunto per categoria: quante ricerche, quante schede aperte, l'ultima ricerca.
-- La leggono i moderatori; per uno studente risulta vuota.
create view public.category_search_stats
with (security_invoker = true)
as
select
  c.id       as category_id,
  c.label_en,
  count(e.id) filter (where e.building_id is null and e.place_id is null) as searches,
  count(e.id) filter (where e.place_id is not null)                        as place_cards_opened,
  max(e.created_at)                                                         as last_search
from public.categories c
left join public.search_events e on e.category_id = c.id
group by c.id, c.label_en;

revoke all on public.category_search_stats from anon, authenticated;
grant select on public.category_search_stats to authenticated;
