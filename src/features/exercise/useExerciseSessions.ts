import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';
import { useCurrentUser } from '@/src/lib/auth';
import type { Database } from '@/src/data/database.types';

export type ExerciseSession =
  Database['miterapia']['Tables']['exercise_sessions']['Row'];

/** Past sessions newest first — used for stats + history lists later. */
export function useExerciseSessions(limit = 50) {
  const user = useCurrentUser();
  return useQuery<ExerciseSession[]>({
    queryKey: ['exercise_sessions', user?.id ?? null, limit],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('exercise_sessions')
        .select('*')
        .order('completed_at', { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data ?? []) as ExerciseSession[];
    },
    enabled: !!user,
  });
}
