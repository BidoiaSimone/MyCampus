import type { Category } from '@/data/types';

export type CategoryGroup = {
  title: string;
  categories: Category[];
};

/**
 * I gruppi della ricerca guidata, nell'ordine in cui compaiono (sono id di `categories`).
 * Una categoria nuova che non è in nessun gruppo finisce in "Other": aggiungetela qui.
 */
export const CATEGORY_GROUPS: readonly { title: string; ids: readonly string[] }[] = [
  { title: 'Study', ids: ['room', 'study-room', 'library', 'office'] },
  { title: 'Student services', ids: ['student-office', 'help-desk', 'printer', 'book-crossing'] },
  {
    title: 'Food & drinks',
    ids: ['cafeteria', 'bar', 'vending', 'microwave', 'lunch-room', 'water-dispenser'],
  },
  { title: 'In the building', ids: ['bathroom', 'elevator', 'trash-can'] },
  { title: 'Outdoors & relax', ids: ['green-area', 'relax-area', 'smoking', 'bike-rack', 'parking'] },
  { title: 'Safety', ids: ['aed', 'fire-extinguisher'] },
];

export const OTHER_GROUP_TITLE = 'Other';

/**
 * Divide le categorie nei gruppi, nell'ordine di `CATEGORY_GROUPS`. Quelle in `exclude` (le
 * "Most asked", già mostrate sopra) non compaiono; i gruppi rimasti vuoti si saltano.
 */
export function groupCategories(
  categories: readonly Category[],
  exclude: readonly string[] = [],
): CategoryGroup[] {
  const skip = new Set(exclude);
  const byId = new Map(categories.map((category) => [category.id, category]));
  const grouped = new Set<string>();
  const groups: CategoryGroup[] = [];

  for (const group of CATEGORY_GROUPS) {
    const items = group.ids.flatMap((id) => {
      const category = byId.get(id);
      if (!category) return [];
      grouped.add(id);
      return skip.has(id) ? [] : [category];
    });
    if (items.length > 0) groups.push({ title: group.title, categories: items });
  }

  const rest = categories
    .filter((category) => !grouped.has(category.id) && !skip.has(category.id))
    .sort((a, b) => a.sort_order - b.sort_order);
  if (rest.length > 0) groups.push({ title: OTHER_GROUP_TITLE, categories: rest });

  return groups;
}

/** Minuscole e senza accenti, per confrontare "caffe" con "Caffè". */
function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** Le categorie il cui nome (inglese o italiano) contiene il testo scritto nel filtro. */
export function filterCategories(categories: readonly Category[], query: string): Category[] {
  const wanted = normalize(query);
  if (!wanted) return [...categories];
  return categories.filter(
    (category) =>
      normalize(category.label_en).includes(wanted) || normalize(category.label_it).includes(wanted),
  );
}
