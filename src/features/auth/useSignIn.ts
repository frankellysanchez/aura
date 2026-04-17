import { useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import { authErrorMessage } from './errors';

export function useSignIn() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn(email: string, password: string): Promise<boolean> {
    setLoading(true);
    setError(null);
    const { error: err } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    setLoading(false);
    if (err) {
      setError(authErrorMessage(err));
      return false;
    }
    return true;
  }

  return { signIn, loading, error, clearError: () => setError(null) };
}
