import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';
import { useCurrentUser } from '@/src/lib/auth';

type AuraResponse = { conversationId: string; reply: string };

/**
 * Calls the aura-chat edge function. Supabase-js handles passing the user's
 * access token through Authorization automatically via functions.invoke.
 *
 * On success we refresh the message list and the active conversation cache
 * so the UI picks up both the user message and Aura's reply (persisted by
 * the function).
 */
export function useSendMessageToAura() {
  const user = useCurrentUser();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (args: {
      content: string;
      conversationId?: string;
    }): Promise<AuraResponse> => {
      if (!user) throw new Error('No hay sesión activa');
      const { data, error } = await supabase.functions.invoke<AuraResponse>(
        'aura-chat',
        {
          body: { content: args.content, conversationId: args.conversationId },
        }
      );
      if (error) {
        // Attempt to surface the structured error the function returns
        const detail =
          (error as { context?: { body?: { error?: string } } }).context?.body
            ?.error ?? error.message;
        throw new Error(detail || 'aura_error');
      }
      if (!data) throw new Error('empty_response');
      return data;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['messages', data.conversationId] });
      qc.invalidateQueries({ queryKey: ['active_conversation', user?.id] });
      qc.invalidateQueries({ queryKey: ['user_stats', user?.id] });
    },
  });
}
