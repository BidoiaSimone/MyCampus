import type { FloorPlan, PlanSpot } from '@/data/types';

/** Le colonne della piantina di un piano (`building_floors`), così come arrivano da Supabase. */
export type FloorPlanRow = {
  plan_light_path: string | null;
  plan_dark_path: string | null;
  plan_width: number | null;
  plan_height: number | null;
};

/** La piantina che disegna l'app; `null` se il piano non ne ha ancora una. */
export function toFloorPlan(
  row: FloorPlanRow,
  publicUrl: (path: string) => string,
): FloorPlan | null {
  if (!row.plan_light_path || !row.plan_width || !row.plan_height) return null;
  return {
    lightUrl: publicUrl(row.plan_light_path),
    darkUrl: row.plan_dark_path ? publicUrl(row.plan_dark_path) : null,
    size: { width: row.plan_width, height: row.plan_height },
  };
}

/** Il punto di un luogo sulla piantina; `null` se non è segnato. */
export function toPlanSpot(row: { plan_x: number | null; plan_y: number | null }): PlanSpot | null {
  return row.plan_x === null || row.plan_y === null ? null : { x: row.plan_x, y: row.plan_y };
}

type Size = { width: number; height: number };

/**
 * Quanto è grande la piantina dentro un riquadro senza deformarsi (come `contain`): la più
 * grande che ci sta, centrata. Larghezza o altezza del riquadro a 0: niente da disegnare.
 */
export function containSize(box: Size, image: Size): Size {
  if (box.width <= 0 || box.height <= 0) return { width: 0, height: 0 };
  const scale = Math.min(box.width / image.width, box.height / image.height);
  return { width: image.width * scale, height: image.height * scale };
}
