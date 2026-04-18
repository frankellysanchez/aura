import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';
import { useCurrentUser } from '@/src/lib/auth';
import type { Database } from '@/src/data/database.types';

export type Conversation =
  Database['miterapia']['Tables']['conversations']['Row'];

/**
 * Resolves the user's current conversation — the one with the most recent
 * activity. If the user has none yet, returns null; the edge function will
 * auto-create one on the first message.
 */
export function useActiveConversation() {
  const user = useCurrentUser();
  return useQuery<Conversation | null>({
    queryKey: ['active_conversation', user?.id ?? null],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from('conversations')
        .select('id, user_id, title, last_message_at, created_at, updated_at')
        .order('last_message_at', { ascending: false, nullsFirst: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return (data as Conversation | null) ?? null;
    },
    enabled: !!user,
  });
}

/** Force a fresh pull, e.g. after the first send creates a conversation. */
export function useInvalidateActiveConversation() {
  const qc = useQueryClient();
  const user = useCurrentUser();
  return () => qc.invalidateQueries({ queryKey: ['active_conversation', user?.id] });
}
