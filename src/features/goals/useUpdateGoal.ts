import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';
import { useCurrentUser } from '@/src/lib/auth';

export type GoalProgressPatch = {
  id: string;
  /** Absolute new value. Clamped [0, target] by the caller. */
  current: number;
};

/**
 * Updates the `current` counter on a goal. Used for the +/− buttons on the
 * card — the caller passes the already-computed next value so we keep this
 * hook dumb.
 */
export function useUpdateGoalProgress() {
  const user = useCurrentUser();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, current }: GoalProgressPatch) => {
      if (!user) throw new Error('No hay sesión activa');
      const patch = { current: Math.max(0, Math.floor(current)) } as never;
      const { error } = await supabase
        .from('goals')
        .update(patch)
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['goals', user?.id] });
    },
  });
}

/** Soft delete via deleted_at — keeps history for a potential "archive" view. */
export function useDeleteGoal() {
  const user = useCurrentUser();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!user) throw new Error('No hay sesión activa');
      const patch = {
        deleted_at: new Date().toISOString(),
        active: false,
      } as never;
      const { error } = await supabase
        .from('goals')
        .update(patch)
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['goals', user?.id] });
    },
  });
}
