import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';
import { useCurrentUser } from '@/src/lib/auth';
import type { OnboardingData } from '@/src/data/database.types';

/**
 * Mark the intro quiz as finished and save the answers on the profile.
 * The AuthGate re-reads the profile after this and stops redirecting the
 * user to /quiz.
 */
export function useCompleteOnboarding() {
  const user = useCurrentUser();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (data: OnboardingData) => {
      if (!user) throw new Error('No hay sesión activa');
      const patch = {
        onboarding_completed: true,
        onboarding_data: data,
        voice: data.voice,
      } as never;
      const { error } = await supabase
        .from('profiles')
        .update(patch)
        .eq('id', user.id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['profile', user?.id] });
    },
  });
}
