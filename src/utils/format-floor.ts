/** Trasforma il numero del piano in un'etichetta leggibile. */
export function formatFloor(floor: number | null | undefined): string | null {
  if (floor === null || floor === undefined) return null;
  if (floor === 0) return 'Ground floor';
  if (floor < 0) return `Basement ${Math.abs(floor)}`;
  return `Floor ${floor}`;
}

/** Il nome di un piano di un edificio: quello dei cartelli se c'è, altrimenti dal numero. */
export function floorName(floor: { level: number; label: string | null }): string {
  return floor.label || (formatFloor(floor.level) as string);
}

/**
 * Il piano di un luogo: il nome dei cartelli se il piano ce l'ha (così 'Alfa 0' e 'BAS 0'
 * non diventano tutti e due "Ground floor"), altrimenti dal numero. `null` = all'aperto.
 */
export function placeFloorName(place: {
  floor: number | null;
  building_floor?: { label: string | null } | null;
}): string | null {
  return place.building_floor?.label || formatFloor(place.floor);
}

/** Ordina i piani dal più basso; allo stesso livello, per nome (es. 'Alfa 0' prima di 'BAS 0'). */
export function compareFloors(
  a: { level: number; label: string | null },
  b: { level: number; label: string | null },
): number {
  return a.level - b.level || (a.label ?? '').localeCompare(b.label ?? '');
}
