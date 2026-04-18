import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';
import { useCurrentUser } from '@/src/lib/auth';

type MoodValue = 1 | 2 | 3 | 4 | 5;

export type MoodCheckinInput = {
  value: MoodValue;
  emotions?: string[];
  factors?: string[];
  note?: string | null;
};

/**
 * Inserts a mood check-in for the current user.
 *
 * RLS: policy "mood_insert" requires user_id = auth.uid(). We set user_id
 * explicitly instead of relying on a DB default to keep the behaviour
 * obvious to anyone reading this.
 */
export function useCreateMoodCheckin() {
  const user = useCurrentUser();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: MoodCheckinInput) => {
      if (!user) throw new Error('No hay sesión activa');

      const payload = {
        user_id: user.id,
        value: input.value,
        emotions: input.emotions ?? [],
        factors: input.factors ?? [],
        note: input.note?.trim() || null,
      } as never;

      const { data, error } = await supabase
        .from('mood_checkins')
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['mood_checkins', user?.id] });
      qc.invalidateQueries({ queryKey: ['mood_checkin_today', user?.id] });
      qc.invalidateQueries({ queryKey: ['user_stats', user?.id] });
    },
  });
}
