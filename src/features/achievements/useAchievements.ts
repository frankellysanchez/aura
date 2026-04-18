import { useMemo } from 'react';
import { useUserStats, type UserStats } from '@/src/features/stats/useUserStats';

export type AchievementDefinition = {
  id: string;
  icon: string;
  title: string;
  description: string;
  totalRequired: number;
  unit: string;
  /** Returns the raw current value; clamping to totalRequired happens below. */
  measure: (stats: UserStats) => number;
};

export type ComputedAchievement = AchievementDefinition & {
  currentValue: number;
  progress: number; // 0..1
  unlocked: boolean;
};

// Definitions live here so the catalog is data, not UI. Tuning the criterion
// is a one-line change in `measure`.
export const ACHIEVEMENT_DEFS: AchievementDefinition[] = [
  {
    id: 'first-step',
    icon: '🌱',
    title: 'Primer paso',
    description: 'Completa tu primer check-in',
    totalRequired: 1,
    unit: 'check-in',
    measure: (s) => s.totals.moodCheckins,
  },
  {
    id: 'first-chat',
    icon: '💬',
    title: 'Hola, Aura',
    description: 'Escribe tu primer mensaje a Aura',
    totalRequired: 1,
    unit: 'mensaje',
    measure: (s) => s.totals.auraMessages,
  },
  {
    id: 'first-entry',
    icon: '✎',
    title: 'Deja huella',
    description: 'Escribe tu primera entrada en el diario',
    totalRequired: 1,
    unit: 'entrada',
    measure: (s) => s.totals.journal,
  },
  {
    id: 'week-streak',
    icon: '🔥',
    title: 'Racha de 7 días',
    description: 'Registra tu mood 7 días seguidos',
    totalRequired: 7,
    unit: 'días',
    measure: (s) => s.streakDays,
  },
  {
    id: 'ten-exercises',
    icon: '🌿',
    title: 'Mente en movimiento',
    description: 'Completa 10 ejercicios',
    totalRequired: 10,
    unit: 'ejercicios',
    measure: (s) => s.totals.exercises,
  },
  {
    id: 'month-journal',
    icon: '📔',
    title: 'Narradora constante',
    description: 'Escribe 30 entradas en el diario',
    totalRequired: 30,
    unit: 'entradas',
    measure: (s) => s.totals.journal,
  },
  {
    id: 'hundred-moods',
    icon: '💯',
    title: '100 check-ins',
    description: 'Completa 100 check-ins de mood',
    totalRequired: 100,
    unit: 'check-ins',
    measure: (s) => s.totals.moodCheckins,
  },
  {
    id: 'fifty-chats',
    icon: '🌊',
    title: 'Aguas profundas',
    description: 'Envía 50 mensajes a Aura',
    totalRequired: 50,
    unit: 'mensajes',
    measure: (s) => s.totals.auraMessages,
  },
];

export function useAchievements() {
  const { data: stats, isLoading } = useUserStats();

  const data = useMemo<ComputedAchievement[] | null>(() => {
    if (!stats) return null;
    return ACHIEVEMENT_DEFS.map((def) => {
      const raw = def.measure(stats);
      const currentValue = Math.min(raw, def.totalRequired);
      const progress = Math.min(1, raw / def.totalRequired);
      return {
        ...def,
        currentValue,
        progress,
        unlocked: progress >= 1,
      };
    });
  }, [stats]);

  return { data, isLoading };
}
