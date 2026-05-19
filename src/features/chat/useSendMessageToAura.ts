import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';
import { useCurrentUser } from '@/src/lib/auth';

type AuraResponse = {
  conversationId: string;
  reply: string;
  /** Present and true when the edge function's crisis pre-screener fires.
   *  The UI should offer Crisis Mode instead of continuing the chat flow. */
  crisis?: boolean;
  /** Present and true when Aura returned a local fallback after provider failure. */
  fallback?: boolean;
};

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
        // FunctionsHttpError exposes the raw fetch Response on `.context`.
        // Read its JSON body to recover the `{ error: '<code>' }` payload so
        // the UI can map the code to a redirect (consent, paywall) or a
        // specific message instead of a generic network error.
        let detail: string | undefined;
        const ctx = (error as { context?: unknown }).context;
        if (ctx instanceof Response) {
          try {
            const body = (await ctx.clone().json()) as { error?: string };
            detail = body?.error;
          } catch {
            // Body wasn't JSON — fall through to error.message.
          }
        }
        throw new Error(detail || error.message || 'aura_error');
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
