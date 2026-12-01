import type { CampusMap, MapPin } from '@/data/types';

/** Una riga di `campuses` con i suoi edifici, così come arriva da Supabase. */
export type CampusMapRow = {
  id: string;
  name: string;
  map_light_path: string | null;
  map_dark_path: string | null;
  map_width: number | null;
  map_height: number | null;
  buildings: {
    id: string;
    name: string;
    map_label: string | null;
    map_x: number | null;
    map_y: number | null;
    map_color_light: string | null;
    map_color_dark: string | null;
  }[];
};

/**
 * Trasforma la riga del database nella mappa che disegna l'app.
 * `null` se il campus non ha ancora una mappa. Gli edifici senza posizione non hanno pin.
 * I pin sono in ordine dall'alto verso il basso: così quelli più in basso, disegnati dopo,
 * coprono quelli sopra, come succede guardando una mappa.
 */
export function toCampusMap(row: CampusMapRow, publicUrl: (path: string) => string): CampusMap | null {
  if (!row.map_light_path || !row.map_width || !row.map_height) return null;

  const pins: MapPin[] = row.buildings
    .filter((b) => b.map_x !== null && b.map_y !== null)
    .map((b) => ({
      buildingId: b.id,
      name: b.name,
      label: b.map_label?.trim() || b.name,
      x: b.map_x as number,
      y: b.map_y as number,
      colorLight: b.map_color_light,
      colorDark: b.map_color_dark,
    }))
    .sort((a, b) => a.y - b.y);

  return {
    campusId: row.id,
    name: row.name,
    lightUrl: publicUrl(row.map_light_path),
    darkUrl: row.map_dark_path ? publicUrl(row.map_dark_path) : null,
    size: { width: row.map_width, height: row.map_height },
    pins,
  };
}

/** Il centro della zona con i pin (frazioni 0–1): da lì parte la mappa piccola della home. */
export function pinsCenter(pins: Pick<MapPin, 'x' | 'y'>[]): { x: number; y: number } {
  if (pins.length === 0) return { x: 0.5, y: 0.5 };
  const xs = pins.map((p) => p.x);
  const ys = pins.map((p) => p.y);
  return {
    x: (Math.min(...xs) + Math.max(...xs)) / 2,
    y: (Math.min(...ys) + Math.max(...ys)) / 2,
  };
}
