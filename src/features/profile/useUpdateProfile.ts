import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';
import { useCurrentUser } from '@/src/lib/auth';
import type { Database } from '@/src/data/database.types';

type ProfileUpdate = Database['miterapia']['Tables']['profiles']['Update'];

/** Patch the signed-in user's profile row and invalidate the cached copy. */
export function useUpdateProfile() {
  const user = useCurrentUser();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (patch: ProfileUpdate) => {
      if (!user) throw new Error('No hay sesión activa');
      const { data, error } = await supabase
        .from('profiles')
        // Cast: hand-written types lose narrowing through .update(); the
        // server still validates the shape at runtime.
        .update(patch as never)
        .eq('id', user.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['profile', user?.id] });
    },
  });
}
