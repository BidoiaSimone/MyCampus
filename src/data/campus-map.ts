import { supabase } from '@/lib/supabase';
import { toCampusMap, type CampusMapRow } from '@/utils/campus-map';

import type { CampusMap } from './types';

/** Il bucket di Storage con le piante dei campus (vedi la migrazione campus_maps). */
const BUCKET = 'campus-maps';

function publicUrl(path: string): string {
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

/** La mappa del campus con i pin dei suoi edifici; `null` se il campus non ne ha ancora una. */
export async function fetchCampusMap(campusId: string): Promise<CampusMap | null> {
  const { data, error } = await supabase
    .from('campuses')
    .select(
      'id, name, map_light_path, map_dark_path, map_width, map_height, buildings(id, name, map_label, map_x, map_y, map_color_light, map_color_dark)',
    )
    .eq('id', campusId)
    .single();
  if (error) throw error;
  return toCampusMap(data as CampusMapRow, publicUrl);
}
