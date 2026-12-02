import { supabase } from '@/lib/supabase';

import type {
  Building,
  BuildingWithPlaces,
  Category,
  Place,
  PlaceWithRelations,
} from './types';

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

/** Passo 2: gli edifici che hanno almeno un luogo di quella categoria. */
export async function fetchBuildingsWithCategory(categoryId: string): Promise<Building[]> {
  const { data, error } = await supabase
    .from('buildings')
    .select('id, name, address, places!inner(category_id)')
    .eq('places.category_id', categoryId)
    .order('name');
  if (error) throw error;
  return (data ?? []).map(({ id, name, address }) => ({ id, name, address }));
}

/** Passo 3: i luoghi di quella categoria nell'edificio scelto. */
export async function fetchPlaces(categoryId: string, buildingId: string): Promise<Place[]> {
  const { data, error } = await supabase
    .from('places')
    .select('id, category_id, building_id, name, room_code, floor, description')
    .eq('category_id', categoryId)
    .eq('building_id', buildingId)
    .order('floor')
    .order('name');
  if (error) throw error;
  return data as Place[];
}

/** Scheda di un luogo, con edificio e categoria. */
export async function fetchPlace(placeId: string): Promise<PlaceWithRelations> {
  const { data, error } = await supabase
    .from('places')
    .select(
      'id, category_id, building_id, name, room_code, floor, description, building:buildings(id, name), category:categories(id, label_en, icon)',
    )
    .eq('id', placeId)
    .single();
  if (error) throw error;
  return data as unknown as PlaceWithRelations;
}

/** Il bucket di Storage con le foto degli edifici (vedi la migrazione building_photos). */
const BUILDING_PHOTOS_BUCKET = 'building-photos';

/** Un edificio con tutti i suoi luoghi (dal pin della mappa), dal piano più basso. */
export async function fetchBuildingWithPlaces(buildingId: string): Promise<BuildingWithPlaces> {
  const { data, error } = await supabase
    .from('buildings')
    .select(
      'id, name, address, photo_path, places(id, category_id, building_id, name, room_code, floor, description, category:categories(id, label_en, icon))',
    )
    .eq('id', buildingId)
    .order('floor', { referencedTable: 'places', nullsFirst: true })
    .order('name', { referencedTable: 'places' })
    .single();
  if (error) throw error;
  const { photo_path, ...building } = data as unknown as Omit<BuildingWithPlaces, 'photoUrl'> & {
    photo_path: string | null;
  };
  const photoUrl = photo_path
    ? supabase.storage.from(BUILDING_PHOTOS_BUCKET).getPublicUrl(photo_path).data.publicUrl
    : null;
  return { ...building, photoUrl };
}
