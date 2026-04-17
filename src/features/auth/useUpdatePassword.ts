import { useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import { authErrorMessage } from './errors';

export function useUpdatePassword() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function updatePassword(newPassword: string): Promise<boolean> {
    setLoading(true);
    setError(null);
    const { error: err } = await supabase.auth.updateUser({
      password: newPassword,
    });
    setLoading(false);
    if (err) {
      setError(authErrorMessage(err));
      return false;
    }
    return true;
  }

  return { updatePassword, loading, error, clearError: () => setError(null) };
}
