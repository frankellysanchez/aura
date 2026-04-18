import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';
import { useCurrentUser } from '@/src/lib/auth';
import type { Database } from '@/src/data/database.types';

export type JournalEntry =
  Database['miterapia']['Tables']['journal_entries']['Row'];

/** Newest first. Soft-deleted rows are excluded via `deleted_at IS NULL`. */
export function useJournalEntries(limit = 50) {
  const user = useCurrentUser();
  return useQuery<JournalEntry[]>({
    queryKey: ['journal_entries', user?.id ?? null, limit],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('journal_entries')
        .select(
          'id, user_id, mood, title, body, tags, created_at, updated_at, deleted_at'
        )
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data ?? []) as JournalEntry[];
    },
    enabled: !!user,
  });
}
