import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';

export function useSignOut() {
  const qc = useQueryClient();
  const [loading, setLoading] = useState(false);

  async function signOut() {
    setLoading(true);
    await supabase.auth.signOut();
    // Clear any cached per-user data so the next session starts fresh
    qc.clear();
    setLoading(false);
  }

  return { signOut, loading };
}
