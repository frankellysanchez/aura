import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';
import { useCurrentUser } from '@/src/lib/auth';

export type AuraSuggestion = {
  slug: string;
  title: string;
  category: string;
  minutes: number;
  reason: string;
};

/**
 * AI-picked exercise recommendation for the Home 'Sugerido para ti' card.
 * Calls the aura-suggestion edge function, which reads the user's recent
 * mood signals + activity + profile and asks Claude to pick one slug +
 * a short Spanish reason. Cached client-side for 6 hours so opening the
 * app repeatedly doesn't re-prompt Claude.
 */
export function useAuraSuggestion() {
  const user = useCurrentUser();
  return useQuery<AuraSuggestion>({
    queryKey: ['aura_suggestion', user?.id ?? null],
    enabled: !!user,
    staleTime: 6 * 60 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke<AuraSuggestion>(
        'aura-suggestion',
        { body: {} }
      );
      if (error) {
        const detail =
          (error as { context?: { body?: { error?: string } } }).context?.body
            ?.error ?? error.message;
        throw new Error(detail || 'suggestion_error');
      }
      if (!data?.slug) throw new Error('empty_suggestion');
      return data;
    },
  });
}
