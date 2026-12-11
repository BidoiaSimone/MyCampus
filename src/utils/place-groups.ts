import { CATEGORY_GROUPS, OTHER_GROUP_TITLE } from './category-groups';

/** Un gruppo di luoghi di un piano (i filtri della pagina del piano). */
export type PlaceGroup<T> = {
  /** Lo stesso titolo dei gruppi della ricerca guidata, es. 'Food & drinks'. */
  title: string;
  places: T[];
};

/**
 * Divide i luoghi negli stessi gruppi della ricerca guidata (vedi `CATEGORY_GROUPS`), nello
 * stesso ordine; dentro un gruppo i luoghi restano nell'ordine in cui arrivano. Le categorie che
 * non sono in nessun gruppo finiscono in "Other", in fondo. I gruppi vuoti non ci sono.
 */
export function groupPlaces<T extends { category_id: string }>(
  places: readonly T[],
): PlaceGroup<T>[] {
  const groupOf = new Map<string, string>();
  for (const group of CATEGORY_GROUPS) {
    for (const id of group.ids) groupOf.set(id, group.title);
  }

  const byTitle = new Map<string, T[]>();
  for (const place of places) {
    const title = groupOf.get(place.category_id) ?? OTHER_GROUP_TITLE;
    const list = byTitle.get(title);
    if (list) list.push(place);
    else byTitle.set(title, [place]);
  }

  return [...CATEGORY_GROUPS.map((group) => group.title), OTHER_GROUP_TITLE].flatMap((title) => {
    const list = byTitle.get(title);
    return list ? [{ title, places: list }] : [];
  });
}
