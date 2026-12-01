import { supabase } from '@/lib/supabase';

import type { Campus } from './types';

/**
 * I campus tra cui scegliere nel profilo. Li aggiungono gli admin (tabella `campuses`).
 * Le coordinate della mappa sono in src/data/campus.ts.
 */
export async function fetchCampuses(): Promise<Campus[]> {
  const { data, error } = await supabase.from('campuses').select('id, name, address').order('name');
  if (error) throw error;
  return data as Campus[];
}
