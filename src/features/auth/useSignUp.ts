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

    const normalizedEmail = email.trim().toLowerCase();
    const { data, error: err } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: name ? { name } : undefined,
      },
    });

    if (err) {
      setLoading(false);
      setError(authErrorMessage(err));
      return { ok: false };
    }

    // Three possible states after signUp:
    //   1. Session returned — user is already signed in (confirmations off)
    //   2. User confirmed but no session — autoconfirm flag on; sign in now
    //   3. User unconfirmed — must click the email link
    if (data.session) {
      setLoading(false);
      return { ok: true, needsEmailConfirmation: false };
    }

    if (data.user?.email_confirmed_at) {
      await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });
      setLoading(false);
      return { ok: true, needsEmailConfirmation: false };
    }

    setLoading(false);
    return { ok: true, needsEmailConfirmation: true };
  }

  return { signUp, loading, error, clearError: () => setError(null) };
}
