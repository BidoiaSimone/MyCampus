import type { Category } from '@/data/types';

/**
 * Le quattro scorciatoie della home, uguali per tutti: le domande più frequenti di chi arriva
 * (dov'è l'aula, dove studio, dove scaldo il pranzo, dov'è il bar). Sono id di `categories`.
 * Prima si potevano scegliere dal profilo; ora sono fisse (vedi ADR 0006).
 */
export const HOME_SHORTCUTS: readonly string[] = ['room', 'study-room', 'microwave', 'bar'];

/**
 * Trasforma gli id nelle categorie da mostrare, nello stesso ordine.
 * Gli id di categorie che non esistono più vengono ignorati.
 */
export function pickShortcutCategories(
  ids: readonly string[],
  categories: readonly Category[],
): Category[] {
  const byId = new Map(categories.map((category) => [category.id, category]));
  return ids.flatMap((id) => {
    const category = byId.get(id);
    return category ? [category] : [];
  });
}
