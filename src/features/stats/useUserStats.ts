import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/src/lib/supabase';
import { useCurrentUser } from '@/src/lib/auth';

const SD_TZ = 'America/Santo_Domingo';

// Window used for the heatmap (28 days) + a safety margin so streaks that
// started slightly before it still line up with the first mood_checkin we
// pull. 35 covers the full heatmap plus a week of buffer.
const LOOKBACK_DAYS_MOODS = 35;
const HEATMAP_DAYS = 28;

export type WeeklyMood = {
  /** 7 slots Mon→Sun; 0 means no check-in for that day. */
  values: number[];
  /** Average of days that had a check-in (0 if none). */
  average: number;
  /** Average - last week's average. Null if last week had no data. */
  deltaVsLastWeek: number | null;
};

export type HeatmapCell = {
  /** Day-of-month in America/Santo_Domingo. */
  day: number;
  /** 0 if no check-in, otherwise 1–5. */
  value: number;
};

export type UserStats = {
  streakDays: number;
  weekly: WeeklyMood;
  month: { activeDays: number; daysInMonthSoFar: number };
  totals: {
    exercises: number;
    journal: number;
    auraMessages: number;
    moodCheckins: number;
  };
  heatmap: HeatmapCell[];
};

/** Day key "YYYY-MM-DD" in Santo Domingo local time. */
function sdDayKey(iso: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: SD_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(iso));
}

/** Day-of-month (1–31) in Santo Domingo from an ISO timestamp. */
function sdDayOfMonth(iso: string): number {
  return Number(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: SD_TZ,
      day: '2-digit',
    }).format(new Date(iso))
  );
}

function todaySdKey(): string {
  return sdDayKey(new Date().toISOString());
}

/** Shift a "YYYY-MM-DD" key by N days (positive or negative). */
function shiftDayKey(key: string, days: number): string {
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

/** Monday-based week start key for a given SD day key. */
function weekStartKey(dayKey: string): string {
  const [y, m, d] = dayKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dow = dt.getUTCDay(); // 0 = Sun
  const daysSinceMonday = (dow + 6) % 7;
  return shiftDayKey(dayKey, -daysSinceMonday);
}

function countConsecutiveDays(checkinKeys: Set<string>, fromKey: string): number {
  // Allow the streak to hold even if today has no check-in yet; start counting
  // from yesterday in that case so a fresh morning doesn't reset the streak.
  let cursor = checkinKeys.has(fromKey) ? fromKey : shiftDayKey(fromKey, -1);
  let streak = 0;
  while (checkinKeys.has(cursor)) {
    streak += 1;
    cursor = shiftDayKey(cursor, -1);
  }
  return streak;
}

type MoodRow = { value: number; created_at: string };

function computeWeekly(moods: MoodRow[], todayKey: string): WeeklyMood {
  const thisWeekStart = weekStartKey(todayKey);
  const lastWeekStart = shiftDayKey(thisWeekStart, -7);

  const perDay: Record<string, number[]> = {};
  for (const m of moods) {
    const key = sdDayKey(m.created_at);
    (perDay[key] ??= []).push(m.value);
  }

  const avg = (arr: number[]) =>
    arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;

  const values: number[] = [];
  const thisWeekDayAverages: number[] = [];
  for (let i = 0; i < 7; i += 1) {
    const key = shiftDayKey(thisWeekStart, i);
    const dayAvg = avg(perDay[key] ?? []);
    values.push(dayAvg);
    if (dayAvg > 0) thisWeekDayAverages.push(dayAvg);
  }

  const lastWeekDayAverages: number[] = [];
  for (let i = 0; i < 7; i += 1) {
    const key = shiftDayKey(lastWeekStart, i);
    const dayAvg = avg(perDay[key] ?? []);
    if (dayAvg > 0) lastWeekDayAverages.push(dayAvg);
  }

  const thisAvg = avg(thisWeekDayAverages);
  const lastAvg = avg(lastWeekDayAverages);
  const deltaVsLastWeek = lastWeekDayAverages.length ? thisAvg - lastAvg : null;

  return { values, average: thisAvg, deltaVsLastWeek };
}

function computeHeatmap(moods: MoodRow[], todayKey: string): HeatmapCell[] {
  const peakPerDay: Record<string, number> = {};
  for (const m of moods) {
    const key = sdDayKey(m.created_at);
    peakPerDay[key] = Math.max(peakPerDay[key] ?? 0, m.value);
  }
  const cells: HeatmapCell[] = [];
  for (let i = HEATMAP_DAYS - 1; i >= 0; i -= 1) {
    const key = shiftDayKey(todayKey, -i);
    cells.push({ day: sdDayOfMonth(`${key}T12:00:00Z`), value: peakPerDay[key] ?? 0 });
  }
  return cells;
}

function computeActiveDaysThisMonth(
  moods: { created_at: string }[],
  exercises: { completed_at: string }[],
  journal: { created_at: string }[],
  todayKey: string
): { activeDays: number; daysInMonthSoFar: number } {
  const [y, m, d] = todayKey.split('-').map(Number);
  const monthPrefix = `${y}-${String(m).padStart(2, '0')}`;
  const active = new Set<string>();
  const consider = (iso: string) => {
    const key = sdDayKey(iso);
    if (key.startsWith(monthPrefix)) active.add(key);
  };
  for (const r of moods) consider(r.created_at);
  for (const r of exercises) consider(r.completed_at);
  for (const r of journal) consider(r.created_at);
  return { activeDays: active.size, daysInMonthSoFar: d };
}

export function useUserStats() {
  const user = useCurrentUser();
  return useQuery<UserStats>({
    queryKey: ['user_stats', user?.id ?? null],
    enabled: !!user,
    staleTime: 60_000,
    queryFn: async () => {
      const lookbackIso = new Date(
        Date.now() - LOOKBACK_DAYS_MOODS * 24 * 60 * 60 * 1000
      ).toISOString();
      const monthStartLocalIso = (() => {
        const today = todaySdKey();
        const [y, m] = today.split('-').map(Number);
        return new Date(
          `${y}-${String(m).padStart(2, '0')}-01T00:00:00-04:00`
        ).toISOString();
      })();

      const [
        moodRes,
        moodTotalRes,
        exRecentRes,
        exTotalRes,
        journalRes,
        messagesRes,
      ] = await Promise.all([
        supabase
          .from('mood_checkins')
          .select('value, created_at')
          .gte('created_at', lookbackIso)
          .order('created_at', { ascending: false }),
        supabase
          .from('mood_checkins')
          .select('id', { count: 'exact', head: true }),
        supabase
          .from('exercise_sessions')
          .select('completed_at')
          .gte('completed_at', monthStartLocalIso),
        supabase
          .from('exercise_sessions')
          .select('id', { count: 'exact', head: true }),
        supabase
          .from('journal_entries')
          .select('id, created_at')
          .is('deleted_at', null),
        supabase
          .from('messages')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'user'),
      ]);

      if (moodRes.error) throw moodRes.error;
      if (moodTotalRes.error) throw moodTotalRes.error;
      if (exRecentRes.error) throw exRecentRes.error;
      if (exTotalRes.error) throw exTotalRes.error;
      if (journalRes.error) throw journalRes.error;
      if (messagesRes.error) throw messagesRes.error;

      const moods = (moodRes.data ?? []) as MoodRow[];
      const exRecent = (exRecentRes.data ?? []) as { completed_at: string }[];
      const journal = (journalRes.data ?? []) as { created_at: string }[];
      const todayKey = todaySdKey();

      const checkinKeys = new Set(moods.map((m) => sdDayKey(m.created_at)));
      const streakDays = countConsecutiveDays(checkinKeys, todayKey);
      const weekly = computeWeekly(moods, todayKey);
      const heatmap = computeHeatmap(moods, todayKey);
      const month = computeActiveDaysThisMonth(moods, exRecent, journal, todayKey);

      return {
        streakDays,
        weekly,
        month,
        totals: {
          exercises: exTotalRes.count ?? 0,
          journal: journal.length,
          auraMessages: messagesRes.count ?? 0,
          moodCheckins: moodTotalRes.count ?? 0,
        },
        heatmap,
      };
    },
  });
}
