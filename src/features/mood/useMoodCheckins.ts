import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';
import { useCurrentUser } from '@/src/lib/auth';
import type { Database } from '@/src/data/database.types';

export type MoodCheckin =
  Database['miterapia']['Tables']['mood_checkins']['Row'];

/**
 * Santo Domingo day boundaries for "today" queries.
 * Stored timestamps are UTC; we convert the local day to UTC bounds so the
 * query matches rows created today regardless of the user's phone clock.
 */
function sdTodayBoundsUTC(): { startIso: string; endIso: string } {
  const now = new Date();
  const ymd = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Santo_Domingo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  // Santo Domingo is UTC-4 with no DST
  const startIso = new Date(`${ymd}T00:00:00-04:00`).toISOString();
  const endIso = new Date(`${ymd}T23:59:59-04:00`).toISOString();
  return { startIso, endIso };
}

/** Full history, newest first. Paginates later when we have more data. */
export function useMoodCheckins(limit = 30) {
  const user = useCurrentUser();
  return useQuery<MoodCheckin[]>({
    queryKey: ['mood_checkins', user?.id ?? null, limit],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('mood_checkins')
        .select('id, user_id, value, emotions, factors, note, created_at')
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data ?? []) as MoodCheckin[];
    },
    enabled: !!user,
  });
}

/** Today's check-in, if there is one. Null while loading or if none yet. */
export function useTodayMoodCheckin() {
  const user = useCurrentUser();
  return useQuery<MoodCheckin | null>({
    queryKey: ['mood_checkin_today', user?.id ?? null],
    queryFn: async () => {
      if (!user) return null;
      const { startIso, endIso } = sdTodayBoundsUTC();
      const { data, error } = await supabase
        .from('mood_checkins')
        .select('id, user_id, value, emotions, factors, note, created_at')
        .gte('created_at', startIso)
        .lte('created_at', endIso)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return (data as MoodCheckin | null) ?? null;
    },
    enabled: !!user,
  });
}
