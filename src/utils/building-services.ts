import type { Category } from '@/data/types';

type ServicePlace = {
  category: Pick<Category, 'id' | 'label_en' | 'icon' | 'sort_order'>;
};

/** Un servizio disponibile in un edificio: la categoria e quanti luoghi ne ha. */
export type BuildingService = {
  category: Pick<Category, 'id' | 'label_en' | 'icon' | 'sort_order'>;
  count: number;
};

/**
 * I servizi di un edificio a partire dai suoi luoghi: una voce per categoria, con il numero di
 * luoghi, nell'ordine delle categorie (lo stesso della ricerca guidata).
 */
export function servicesOf(places: readonly ServicePlace[]): BuildingService[] {
  const byCategory = new Map<string, BuildingService>();
  for (const { category } of places) {
    const service = byCategory.get(category.id);
    if (service) service.count += 1;
    else byCategory.set(category.id, { category, count: 1 });
  }
  return [...byCategory.values()].sort(
    (a, b) =>
      a.category.sort_order - b.category.sort_order ||
      a.category.label_en.localeCompare(b.category.label_en),
  );
}

/** "1 place", "3 places". */
export function countPlaces(count: number): string {
  return `${count} ${count === 1 ? 'place' : 'places'}`;
}
