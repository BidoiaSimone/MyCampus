/**
 * Traduce gli errori di Supabase Auth in frasi per chi usa l'app.
 * Si basa su `code` (stabile) e non sul testo del messaggio, che Supabase può cambiare.
 * Elenco dei codici: https://supabase.com/docs/guides/auth/debugging/error-codes
 */

type ErrorLike = { code?: string; name?: string; message?: string; status?: number };

const MESSAGES: Record<string, string> = {
  invalid_credentials: 'Wrong email or password.',
  email_not_confirmed: 'You still need to confirm your email.',
  user_already_exists: 'There’s already an account with this email. Try signing in.',
  email_exists: 'There’s already an account with this email. Try signing in.',
  weak_password: 'This password is too easy to guess. Try a longer one.',
  email_address_invalid: 'This email address can’t be used. Check it and try again.',
  otp_expired: 'This code is wrong or has expired. Check the email or ask for a new one.',
  over_email_send_rate_limit: 'We’ve sent too many emails. Wait a few minutes and try again.',
  over_request_rate_limit: 'Too many attempts. Wait a few minutes and try again.',
  signup_disabled: 'Sign-ups are closed at the moment.',
  user_banned: 'This account has been suspended. Contact the MyCampus team.',
  validation_failed: 'Check the fields and try again.',
  // Configurazione: la conferma email è accesa nel progetto Supabase (vedi README).
  email_confirmation_enabled:
    'Your account was created, but you can’t sign in yet. Try again later.',
};

const FALLBACK = 'Something went wrong. Try again in a moment.';
const OFFLINE = 'Can’t reach MyCampus. Check your connection and try again.';

export function authErrorMessage(error: unknown): string {
  if (!error || typeof error !== 'object') return FALLBACK;
  const { code, name, status } = error as ErrorLike;

  if (code && MESSAGES[code]) return MESSAGES[code];
  // Nessuna risposta dal server: rete assente o Supabase spento.
  if (name === 'AuthRetryableFetchError' || status === 0) return OFFLINE;
  if (status === 429) return MESSAGES.over_request_rate_limit;
  return FALLBACK;
}

/**
 * La sessione salvata sul telefono non vale più: l'utente è stato cancellato (anche con un
 * `db:reset` in locale) o la sessione è stata chiusa altrove. Non ha senso riprovare:
 * bisogna uscire e rifare l'accesso.
 */
const SESSION_GONE = new Set(['user_not_found', 'session_not_found', 'refresh_token_not_found']);

export function isSessionGone(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const { code } = error as ErrorLike;
  return !!code && SESSION_GONE.has(code);
}
