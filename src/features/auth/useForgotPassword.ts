import { useState } from 'react';
import * as Linking from 'expo-linking';
import { supabase } from '@/src/lib/supabase';
import { authErrorMessage } from './errors';

export function useForgotPassword() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendReset(email: string): Promise<boolean> {
    setLoading(true);
    setError(null);
    const { error: err } = await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      { redirectTo: Linking.createURL('/reset-password') }
    );
    setLoading(false);
    if (err) {
      setError(authErrorMessage(err));
      return false;
    }
    return true;
  }

  return { sendReset, loading, error, clearError: () => setError(null) };
}
