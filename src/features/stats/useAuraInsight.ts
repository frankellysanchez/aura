import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';
import { useCurrentUser } from '@/src/lib/auth';

type InsightResponse = { content: string; cached?: boolean };

/**
 * Calls the aura-insight edge function, which returns a short Spanish
 * observation for the Progress tab. The server caches per-user for 24h;
 * we also keep it fresh client-side for an hour so scrolling in and out
 * of the screen doesn't refetch.
 */
export function useAuraInsight() {
  const user = useCurrentUser();
  return useQuery<InsightResponse>({
    queryKey: ['aura_insight', user?.id ?? null],
    enabled: !!user,
    staleTime: 60 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke<InsightResponse>(
        'aura-insight',
        { body: {} }
      );
      if (error) {
        const detail =
          (error as { context?: { body?: { error?: string } } }).context?.body
            ?.error ?? error.message;
        throw new Error(detail || 'insight_error');
      }
      if (!data?.content) throw new Error('empty_insight');
      return data;
    },
  });
}
