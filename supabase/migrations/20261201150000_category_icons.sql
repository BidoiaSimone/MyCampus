-- MyCampus: le categorie passano dalle emoji alle icone Lucide
-- Al posto dell'emoji ogni categoria salva il nome di un'icona Lucide (https://lucide.dev/icons),
-- in kebab-case come sul sito, es. 'microwave'. L'app la disegna con <CategoryIcon>;
-- un nome che l'app non conosce, o nessun nome, mostra 'map-pin'.

alter table public.categories add column icon text;

comment on column public.categories.icon is
  'Nome di un''icona Lucide in kebab-case (es. ''microwave''). Vuoto = icona generica (map-pin).';

-- Le categorie già presenti nei database esistenti.
update public.categories as c
set icon = v.icon
from (values
  ('room',       'presentation'),
  ('study-room', 'book-open-text'),
  ('library',    'library-big'),
  ('office',     'briefcase-business'),
  ('microwave',  'microwave'),
  ('vending',    'can-soda'),
  ('bar',        'croissant'),
  ('smoking',    'cigarette')
) as v (id, icon)
where c.id = v.id;

alter table public.categories drop column emoji;
