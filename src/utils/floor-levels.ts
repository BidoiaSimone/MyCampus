import type { BuildingFloor } from '@/data/types';

import { compareFloors, floorName, formatFloor } from './format-floor';

/** Un piano di un livello (es. 'Alfa 0' e 'BAS 0' stanno entrambi al livello 0). */
export type FloorSection = {
  floor: BuildingFloor;
  /** Il nome sui cartelli (o dal numero). */
  name: string;
  /** Quanti luoghi stanno su questo piano (`places.floor_id`). */
  placeCount: number;
};

/** Un livello di un edificio con i suoi piani ("See all floors", la pulsantiera). */
export type FloorLevel = {
  level: number;
  /** 'Ground floor', 'Floor 2', 'Basement 1'. */
  name: string;
  /** Il numero sul tasto: '0', '2', '−1' (con il segno meno vero). */
  short: string;
  sections: FloorSection[];
};

/** Raggruppa i piani di un edificio per livello, dal più basso; allo stesso livello per nome. */
export function groupFloorsByLevel(
  floors: readonly BuildingFloor[],
  places: readonly { floor_id: number | null }[],
): FloorLevel[] {
  const levels: FloorLevel[] = [];
  for (const floor of [...floors].sort(compareFloors)) {
    const section = {
      floor,
      name: floorName(floor),
      placeCount: places.filter((place) => place.floor_id === floor.id).length,
    };
    const last = levels[levels.length - 1];
    if (last && last.level === floor.level) {
      last.sections.push(section);
    } else {
      levels.push({
        level: floor.level,
        name: formatFloor(floor.level) as string,
        short: floor.level < 0 ? `−${Math.abs(floor.level)}` : String(floor.level),
        sections: [section],
      });
    }
  }
  return levels;
}

/** Il livello da mostrare quando si apre la schermata: il piano terra, se c'è, se no il più basso. */
export function startLevelIndex(levels: readonly FloorLevel[]): number {
  const ground = levels.findIndex((item) => item.level === 0);
  return ground === -1 ? 0 : ground;
}
