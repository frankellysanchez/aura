import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';
import { useCurrentUser } from '@/src/lib/auth';

/**
 * Soft delete: stamps deleted_at so the list query filters it out.
 * Keeps the row around for future "papelera" / export features.
 */
export function useDeleteJournalEntry() {
  const user = useCurrentUser();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!user) throw new Error('No hay sesión activa');
      const patch = { deleted_at: new Date().toISOString() } as never;
      const { error } = await supabase
        .from('journal_entries')
        .update(patch)
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: ['journal_entries', user?.id] });
      qc.invalidateQueries({ queryKey: ['journal_entry', id] });
      qc.invalidateQueries({ queryKey: ['user_stats', user?.id] });
    },
  });
}
