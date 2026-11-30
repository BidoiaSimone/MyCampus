import { supabase } from '@/lib/supabase';
import { normalizeEmail, normalizeName } from '@/utils/auth-validation';

import type { Profile } from './types';

/**
 * Accesso e registrazione, sopra Supabase Auth: email e password, senza conferma dell'indirizzo
 * (`enable_confirmations = false` in supabase/config.toml, e lo stesso nel progetto in cloud).
 *
 * Il profilo non si crea da qui: lo crea il database alla registrazione (trigger
 * `on_auth_user_created`), da `student`, leggendo `display_name` dai metadati.
 *
 * Gli errori arrivano così come li dà Supabase (`AuthError`, con un `code`):
 * le schermate li traducono con `authErrorMessage` in src/utils/auth-errors.ts.
 */

/** Errore con lo stesso `code` di Supabase, per i casi che Supabase non segnala come errori. */
export class AuthFlowError extends Error {
  constructor(public readonly code: string) {
    super(code);
    this.name = 'AuthFlowError';
  }
}

/** Registra e apre subito la sessione. */
export async function signUp(values: {
  name: string;
  email: string;
  password: string;
}): Promise<void> {
  const email = normalizeEmail(values.email);
  const { data, error } = await supabase.auth.signUp({
    email,
    password: values.password,
    options: { data: { display_name: normalizeName(values.name) } },
  });
  if (error) throw error;

  // Senza sessione vuol dire che nel progetto Supabase la conferma email è ancora accesa:
  // l'app non la gestisce più, quindi lo segnaliamo invece di lasciare la persona in attesa.
  if (!data.session) throw new AuthFlowError('email_confirmation_enabled');
}

export async function signIn(values: { email: string; password: string }): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({
    email: normalizeEmail(values.email),
    password: values.password,
  });
  if (error) throw error;
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

/** Il profilo di chi ha fatto l'accesso. Le policy RLS lasciano leggere solo il proprio. */
export async function fetchMyProfile(): Promise<Profile> {
  const { data: claims, error: claimsError } = await supabase.auth.getClaims();
  if (claimsError) throw claimsError;
  const userId = claims?.claims.sub;
  if (!userId) throw new AuthFlowError('session_not_found');

  const { data, error } = await supabase
    .from('profiles')
    .select('id, display_name, language, notify_by_email, role')
    .eq('id', userId)
    .single();
  if (error) throw error;
  return data as Profile;
}
