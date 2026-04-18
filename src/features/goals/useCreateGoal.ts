import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';
import { useCurrentUser } from '@/src/lib/auth';
import type { Database } from '@/src/data/database.types';

type GoalCadence = Database['miterapia']['Tables']['goals']['Row']['cadence'];
type GoalTone = Database['miterapia']['Tables']['goals']['Row']['tone'];

export type CreateGoalInput = {
  title: string;
  description?: string | null;
  cadence: GoalCadence;
  target: number;
  icon?: string | null;
  tone?: GoalTone;
};

export function useCreateGoal() {
  const user = useCurrentUser();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateGoalInput) => {
      if (!user) throw new Error('No hay sesión activa');

      const payload = {
        user_id: user.id,
        title: input.title.trim(),
        description: input.description?.trim() || null,
        cadence: input.cadence,
        target: Math.max(1, Math.floor(input.target)),
        icon: input.icon?.trim() || null,
        tone: input.tone ?? 'primary',
      } as never;

      const { data, error } = await supabase
        .from('goals')
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['goals', user?.id] });
    },
  });
}
