import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';
import type { Database } from '@/src/data/database.types';

export type Message = Database['miterapia']['Tables']['messages']['Row'];

/** Newest-first 200 messages for a conversation. Returns [] when id is falsy. */
export function useMessages(conversationId: string | undefined) {
  return useQuery<Message[]>({
    queryKey: ['messages', conversationId ?? null],
    queryFn: async () => {
      if (!conversationId) return [];
      const { data, error } = await supabase
        .from('messages')
        .select('id, conversation_id, role, content, created_at')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true })
        .limit(200);
      if (error) throw error;
      return (data ?? []) as Message[];
    },
    enabled: !!conversationId,
  });
}
