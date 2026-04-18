import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';
import { useCurrentUser } from '@/src/lib/auth';

export type ExerciseSessionInput = {
  exerciseId: string;           // slug, e.g. "4-7-8", "body-scan"
  cyclesCompleted: number;
  durationSeconds: number;
};

/**
 * Insert a finished (or partially finished) exercise session.
 * exercise_sessions is append-only — no update/delete policy.
 */
export function useCreateExerciseSession() {
  const user = useCurrentUser();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: ExerciseSessionInput) => {
      if (!user) throw new Error('No hay sesión activa');

      const payload = {
        user_id: user.id,
        exercise_id: input.exerciseId,
        cycles_completed: Math.max(0, Math.floor(input.cyclesCompleted)),
        duration_seconds: Math.max(0, Math.floor(input.durationSeconds)),
      } as never;

      const { data, error } = await supabase
        .from('exercise_sessions')
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['exercise_sessions', user?.id] });
      qc.invalidateQueries({ queryKey: ['user_stats', user?.id] });
    },
  });
}
