/**
 * Controlli dei moduli di accesso e registrazione, fatti sul telefono prima di chiamare Supabase.
 * Supabase ricontrolla tutto (email valida, lunghezza della password): questi servono solo a dare
 * subito un messaggio chiaro, sotto il campo giusto.
 */

/** Deve coincidere con `minimum_password_length` in supabase/config.toml (e nel progetto in cloud). */
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_NAME_LENGTH = 60;

// Volutamente semplice: qualcosa@qualcosa.dominio, senza spazi. Il controllo vero lo fa Supabase.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function normalizeName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

export function validateEmail(email: string): string | undefined {
  const value = normalizeEmail(email);
  if (!value) return 'Enter your email.';
  if (!EMAIL_PATTERN.test(value)) return 'This doesn’t look like an email address.';
  return undefined;
}

export function validatePassword(password: string): string | undefined {
  if (!password) return 'Enter a password.';
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return undefined;
}

export function validateName(name: string): string | undefined {
  const value = normalizeName(name);
  if (!value) return 'Tell us what to call you.';
  if (value.length > MAX_NAME_LENGTH) return `Keep it under ${MAX_NAME_LENGTH} characters.`;
  return undefined;
}

export type SignInErrors = { email?: string; password?: string };
export type SignUpErrors = { name?: string; email?: string; password?: string };

/** All'accesso non si controlla la lunghezza: una password vecchia potrebbe essere più corta. */
export function validateSignIn(values: { email: string; password: string }): SignInErrors {
  return {
    email: validateEmail(values.email),
    password: values.password ? undefined : 'Enter your password.',
  };
}

export function validateSignUp(values: {
  name: string;
  email: string;
  password: string;
}): SignUpErrors {
  return {
    name: validateName(values.name),
    email: validateEmail(values.email),
    password: validatePassword(values.password),
  };
}

export function hasErrors(errors: Record<string, string | undefined>): boolean {
  return Object.values(errors).some(Boolean);
}
