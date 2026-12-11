import { supabase } from '@/lib/supabase';
import { toFloorPlan, toPlanSpot, type FloorPlanRow } from '@/utils/floor-plan';
import { compareFloors } from '@/utils/format-floor';

import type {
  Building,
  BuildingFloor,
  BuildingHit,
  BuildingWithPlaces,
  Category,
  FloorWithPlaces,
  PlaceDetail,
  PlaceInBuilding,
  PlaceWithCategory,
  PlaceWithRelations,
} from './types';

/** Il bucket di Storage con le foto degli edifici (vedi la migrazione building_photos). */
const BUILDING_PHOTOS_BUCKET = 'building-photos';

/** L'indirizzo pubblico della foto di un edificio; `null` se non ne ha una. */
function buildingPhotoUrl(path: string | null): string | null {
  return path ? supabase.storage.from(BUILDING_PHOTOS_BUCKET).getPublicUrl(path).data.publicUrl : null;
}

/** Il bucket di Storage con le piantine dei piani (vedi la migrazione floor_plans). */
const FLOOR_PLANS_BUCKET = 'floor-plans';

function floorPlanUrl(path: string): string {
  return supabase.storage.from(FLOOR_PLANS_BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Le colonne della piantina di un piano, per le select. */
const PLAN_COLUMNS = 'plan_light_path, plan_dark_path, plan_width, plan_height';

/**
 * Al passo 3, al posto dell'id di un edificio: "va bene qualunque edificio", mostra tutti i
 * luoghi della categoria (il link "Show all" del passo 2).
 */
export const ALL_BUILDINGS = 'all';

/** Passo 1 della ricerca guidata: cosa ti serve? */
export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('id, label_en, label_it, icon, sort_order')
    .order('sort_order');
  if (error) throw error;
  return data as Category[];
}

export async function fetchCategory(categoryId: string): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .select('id, label_en, label_it, icon, sort_order')
    .eq('id', categoryId)
    .single();
  if (error) throw error;
  return data as Category;
}

/**
 * Passo 2: gli edifici del campus che hanno almeno un luogo di quella categoria, con quello che
 * serve alle card: foto, colore e testo del pin, e il piano di ogni luogo (per "2 places · Ground floor").
 * Solo il campus scelto nel profilo: chi è al campus scientifico non vede gli edifici di San Giobbe.
 */
export async function fetchBuildingsWithCategory(
  categoryId: string,
  campusId: string,
): Promise<BuildingHit[]> {
  const { data, error } = await supabase
    .from('buildings')
    .select(
      'id, name, address, map_label, map_color_light, map_color_dark, photo_path, places!inner(category_id, floor)',
    )
    .eq('campus_id', campusId)
    .eq('places.category_id', categoryId)
    .order('name');
  if (error) throw error;
  type Row = Building & {
    map_label: string | null;
    map_color_light: string | null;
    map_color_dark: string | null;
    photo_path: string | null;
    places: { floor: number | null }[];
  };
  return ((data ?? []) as unknown as Row[]).map((row) => ({
    id: row.id,
    name: row.name,
    address: row.address,
    label: row.map_label,
    colorLight: row.map_color_light,
    colorDark: row.map_color_dark,
    photoUrl: buildingPhotoUrl(row.photo_path),
    floors: row.places.map((place) => place.floor),
  }));
}

/**
 * Passo 3: i luoghi di quella categoria nell'edificio scelto, con il nome dell'edificio.
 * `buildingId` `null`: in tutti gli edifici del campus `campusId` (mai quelli degli altri campus).
 */
export async function fetchPlaces(
  categoryId: string,
  buildingId: string | null,
  campusId: string,
): Promise<PlaceInBuilding[]> {
  // `!inner`: il filtro sul campus dell'edificio toglie il luogo, non solo l'edificio annidato.
  let query = supabase
    .from('places')
    .select(
      'id, category_id, building_id, name, room_code, floor, floor_id, building_floor:building_floors!places_floor_fkey(label), description, is_verified, verified_at, building:buildings!inner(id, name, campus_id)',
    )
    .eq('category_id', categoryId)
    .eq('building.campus_id', campusId);
  if (buildingId) query = query.eq('building_id', buildingId);
  const { data, error } = await query.order('floor').order('name');
  if (error) throw error;
  return data as unknown as PlaceInBuilding[];
}

/** Scheda di un luogo: edificio, categoria, il suo piano con la piantina e il punto su di essa. */
export async function fetchPlace(placeId: string): Promise<PlaceDetail> {
  const { data, error } = await supabase
    .from('places')
    .select(
      `id, category_id, building_id, name, room_code, floor, floor_id, description, is_verified, verified_at, plan_x, plan_y, building_floor:building_floors!places_floor_fkey(id, level, label, ${PLAN_COLUMNS}), building:buildings(id, name), category:categories(id, label_en, icon)`,
    )
    .eq('id', placeId)
    .single();
  if (error) throw error;
  type Row = Omit<PlaceWithRelations, 'building_floor'> & {
    plan_x: number | null;
    plan_y: number | null;
    building_floor: (BuildingFloor & FloorPlanRow) | null;
  };
  const { plan_x, plan_y, building_floor: floor, ...place } = data as unknown as Row;
  return {
    ...place,
    building_floor: floor
      ? {
          id: floor.id,
          level: floor.level,
          label: floor.label,
          plan: toFloorPlan(floor, floorPlanUrl),
        }
      : null,
    spot: toPlanSpot({ plan_x, plan_y }),
  };
}

/** Un piano (da "See all floors" o dalla scheda di un luogo): edificio, piantina e luoghi. */
export async function fetchFloor(floorId: number): Promise<FloorWithPlaces> {
  const { data, error } = await supabase
    .from('building_floors')
    .select(
      `id, level, label, ${PLAN_COLUMNS}, building:buildings(id, name, map_label, map_color_light, map_color_dark), places!places_floor_fkey(id, category_id, building_id, name, room_code, floor, floor_id, description, is_verified, verified_at, plan_x, plan_y, category:categories(id, label_en, icon, sort_order))`,
    )
    .eq('id', floorId)
    .order('name', { referencedTable: 'places' })
    .single();
  if (error) throw error;
  type Row = BuildingFloor &
    FloorPlanRow & {
      building: {
        id: string;
        name: string;
        map_label: string | null;
        map_color_light: string | null;
        map_color_dark: string | null;
      };
      places: (Omit<PlaceWithCategory, 'building_floor'> & {
        plan_x: number | null;
        plan_y: number | null;
      })[];
    };
  const row = data as unknown as Row;
  return {
    id: row.id,
    level: row.level,
    label: row.label,
    building: {
      id: row.building.id,
      name: row.building.name,
      label: row.building.map_label,
      colorLight: row.building.map_color_light,
      colorDark: row.building.map_color_dark,
    },
    plan: toFloorPlan(row, floorPlanUrl),
    places: row.places.map(({ plan_x, plan_y, ...place }) => ({
      ...place,
      building_floor: { label: row.label },
      spot: toPlanSpot({ plan_x, plan_y }),
    })),
  };
}

/**
 * Un edificio (dal pin della mappa) con quello che serve alla sua schermata: foto, testo e colore
 * del pin, campus, piani e tutti i luoghi con la loro categoria, dal piano più basso.
 */
export async function fetchBuildingWithPlaces(buildingId: string): Promise<BuildingWithPlaces> {
  const { data, error } = await supabase
    .from('buildings')
    .select(
      'id, name, address, map_label, map_color_light, map_color_dark, photo_path, campus:campuses(name, address), floors:building_floors(id, level, label), places(id, category_id, building_id, name, room_code, floor, floor_id, building_floor:building_floors!places_floor_fkey(label), description, is_verified, verified_at, category:categories(id, label_en, icon, sort_order))',
    )
    .eq('id', buildingId)
    .order('floor', { referencedTable: 'places', nullsFirst: true })
    .order('name', { referencedTable: 'places' })
    .single();
  if (error) throw error;
  type Row = Building & {
    map_label: string | null;
    map_color_light: string | null;
    map_color_dark: string | null;
    photo_path: string | null;
    campus: { name: string; address: string | null };
    floors: BuildingFloor[];
    places: PlaceWithCategory[];
  };
  const row = data as unknown as Row;
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    label: row.map_label,
    colorLight: row.map_color_light,
    colorDark: row.map_color_dark,
    campusName: row.campus.name,
    campusAddress: row.campus.address,
    photoUrl: buildingPhotoUrl(row.photo_path),
    floors: [...row.floors].sort(compareFloors),
    places: row.places,
  };
}
