import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';
import { useCurrentUser } from '@/src/lib/auth';
import type { JournalEntry } from './useJournalEntries';

export type JournalEntryInput = {
  mood?: string | null;
  title?: string | null;
  body: string;
  tags?: string[];
};

export function useCreateJournalEntry() {
  const user = useCurrentUser();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: JournalEntryInput) => {
      if (!user) throw new Error('No hay sesión activa');

      const payload = {
        user_id: user.id,
        mood: input.mood ?? null,
        title: input.title?.trim() || null,
        body: input.body.trim(),
        tags: input.tags ?? [],
      } as never;

      const { data, error } = await supabase
        .from('journal_entries')
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      return data as JournalEntry;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['journal_entries', user?.id] });
      qc.invalidateQueries({ queryKey: ['user_stats', user?.id] });
    },
  });
}
