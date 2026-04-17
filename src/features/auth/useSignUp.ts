import { useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import { authErrorMessage } from './errors';

export type SignUpResult =
  | { ok: true; needsEmailConfirmation: boolean }
  | { ok: false };

export function useSignUp() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signUp(
    email: string,
    password: string,
    name?: string
  ): Promise<SignUpResult> {
    setLoading(true);
    setError(null);

    const { data, error: err } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: name ? { name } : undefined,
      },
    });

    setLoading(false);

    if (err) {
      setError(authErrorMessage(err));
      return { ok: false };
    }

    // If email confirmations are ON in Supabase, signUp returns a user but
    // no session; the user must click the email link before they can sign in.
    // If confirmations are OFF, a session is created immediately.
    const needsEmailConfirmation = data.session === null;
    return { ok: true, needsEmailConfirmation };
  }

  return { signUp, loading, error, clearError: () => setError(null) };
}
