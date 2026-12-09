import { supabase } from '@/lib/supabase';
import { isSessionGone } from '@/utils/auth-errors';

import { AuthFlowError } from './auth';
import type { Profile, ProfileChanges } from './types';

/**
 * Il profilo di chi ha fatto l'accesso.
 * Le policy RLS lasciano leggere e modificare solo il proprio (gli admin leggono tutti);
 * le colonne modificabili sono quelle di `ProfileChanges`: il ruolo no.
 */
const PROFILE_COLUMNS = 'id, display_name, language, notify_by_email, role, campus_id';

/** L'id di chi ha fatto l'accesso; senza una sessione valida la chiude e rilancia l'errore. */
export async function currentUserId(): Promise<string> {
  const { data: claims, error } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub;
  const problem = error ?? (userId ? undefined : new AuthFlowError('session_not_found'));

  if (problem) {
    // L'account non esiste più (es. dopo un `db:reset`): si chiude la sessione solo sul telefono,
    // e le route protette riportano alla schermata accedi/registrati invece di restare sull'errore.
    if (isSessionGone(problem)) await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
    throw problem;
  }
  return userId as string;
}

export async function fetchMyProfile(): Promise<Profile> {
  const userId = await currentUserId();
  const { data, error } = await supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) {
    // Token ancora valido ma nessun profilo: l'utente è stato cancellato. Stessa uscita di sopra.
    await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
    throw new AuthFlowError('user_not_found');
  }
  return data as Profile;
}

/** Salva le modifiche e restituisce il profilo come l'ha salvato il database. */
export async function updateMyProfile(changes: ProfileChanges): Promise<Profile> {
  const userId = await currentUserId();
  const { data, error } = await supabase
    .from('profiles')
    .update(changes)
    .eq('id', userId)
    .select(PROFILE_COLUMNS)
    .single();
  if (error) throw error;
  return data as Profile;
}
