import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';
import { useCurrentUser } from '@/src/lib/auth';
import type { Database } from '@/src/data/database.types';

export type Profile = Database['miterapia']['Tables']['profiles']['Row'];

/** Cached profile row for the currently signed-in user. */
export function useProfile() {
  const user = useCurrentUser();

  return useQuery<Profile | null>({
    queryKey: ['profile', user?.id ?? null],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from('profiles')
        .select(
          'id, name, pronoun, bio, avatar_url, plan, plan_updated_at, voice, timezone, onboarding_completed, onboarding_data, consent_accepted_at, consent_version, reminders_enabled, reminder_hour, voice_narration_enabled, created_at, updated_at'
        )
        .eq('id', user.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}
