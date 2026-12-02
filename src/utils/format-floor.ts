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
