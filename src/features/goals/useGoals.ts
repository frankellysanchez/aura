import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';
import { useCurrentUser } from '@/src/lib/auth';
import type { Database } from '@/src/data/database.types';

export type Goal = Database['miterapia']['Tables']['goals']['Row'];

/** Active, non-deleted goals for the current user. Newest first. */
export function useGoals() {
  const user = useCurrentUser();
  return useQuery<Goal[]>({
    queryKey: ['goals', user?.id ?? null],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('goals')
        .select(
          'id, user_id, title, description, cadence, target, current, icon, tone, active, created_at, updated_at, deleted_at'
        )
        .eq('active', true)
        .is('deleted_at', null)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data ?? []) as Goal[];
    },
  });
}
