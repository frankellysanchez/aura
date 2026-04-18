import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';
import { useCurrentUser } from '@/src/lib/auth';
import type { JournalEntry } from './useJournalEntries';

/** Single entry for the detail screen. Returns null if missing or deleted. */
export function useJournalEntry(id: string | undefined) {
  const user = useCurrentUser();
  return useQuery<JournalEntry | null>({
    queryKey: ['journal_entry', id ?? null, user?.id ?? null],
    queryFn: async () => {
      if (!user || !id) return null;
      const { data, error } = await supabase
        .from('journal_entries')
        .select(
          'id, user_id, mood, title, body, tags, created_at, updated_at, deleted_at'
        )
        .eq('id', id)
        .is('deleted_at', null)
        .maybeSingle();
      if (error) throw error;
      return (data as JournalEntry | null) ?? null;
    },
    enabled: !!user && !!id,
  });
}
