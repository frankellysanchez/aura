import type { AuthError } from '@supabase/supabase-js';

/**
 * Supabase Auth errors → friendly Spanish messages.
 *
 * Security note (skill-security_review): we don't distinguish between
 * "user not found" and "wrong password" — same generic message for both —
 * to prevent user enumeration. Everything else is mapped to something the
 * user can act on.
 */
export function authErrorMessage(err: AuthError | Error | null | unknown): string {
  if (!err) return 'Algo no salió bien. Intenta de nuevo.';

  const e = err as AuthError & { status?: number };
  const code = e.code ?? '';
  const msg = (e.message ?? '').toLowerCase();

  // invalid credentials / not-found — generic on purpose
  if (
    code === 'invalid_credentials' ||
    msg.includes('invalid login credentials') ||
    msg.includes('invalid email or password')
  ) {
    return 'Email o contraseña incorrectos.';
  }

  if (code === 'email_not_confirmed' || msg.includes('email not confirmed')) {
    return 'Confirma tu email antes de iniciar sesión.';
  }

  if (code === 'user_already_exists' || msg.includes('already registered')) {
    return 'Ya existe una cuenta con ese email. Inicia sesión.';
  }

  if (code === 'weak_password' || msg.includes('password should be at least')) {
    return 'La contraseña es muy débil. Usa al menos 8 caracteres.';
  }

  if (code === 'over_email_send_rate_limit' || msg.includes('rate limit')) {
    return 'Demasiados intentos. Espera un momento e intenta de nuevo.';
  }

  if (msg.includes('network') || msg.includes('fetch')) {
    return 'Sin conexión. Revisa tu internet e intenta de nuevo.';
  }

  if (code === 'same_password' || msg.includes('same as the old')) {
    return 'Esa es tu contraseña actual. Usa una nueva.';
  }

  return 'No pudimos completar la acción. Intenta de nuevo en un momento.';
}
