export type Achievement = {
  id: string;
  icon: string;
  title: string;
  description: string;
  unlocked: boolean;
  progress?: number; // 0..1
  unit?: string;
  totalRequired?: number;
  currentValue?: number;
};

export const MOCK_ACHIEVEMENTS: Achievement[] = [
  { id: 'first-step', icon: '🌱', title: 'Primer paso', description: 'Completa tu primer check-in', unlocked: true },
  { id: 'first-chat', icon: '💬', title: 'Hola, Aura', description: 'Ten tu primera conversación', unlocked: true },
  { id: 'first-entry', icon: '✎', title: 'Deja huella', description: 'Escribe tu primera entrada en el diario', unlocked: true },
  {
    id: 'week-streak',
    icon: '🔥',
    title: 'Racha de 7 días',
    description: 'Regístrate 7 días seguidos',
    unlocked: false,
    progress: 3 / 7,
    currentValue: 3,
    totalRequired: 7,
    unit: 'días',
  },
  {
    id: 'ten-exercises',
    icon: '🌿',
    title: 'Mente en movimiento',
    description: 'Completa 10 ejercicios',
    unlocked: false,
    progress: 8 / 10,
    currentValue: 8,
    totalRequired: 10,
    unit: 'ejercicios',
  },
  {
    id: 'month-journal',
    icon: '📔',
    title: 'Narradora del mes',
    description: 'Escribe 30 entradas en un mes',
    unlocked: false,
    progress: 6 / 30,
    currentValue: 6,
    totalRequired: 30,
    unit: 'entradas',
  },
  { id: 'night-owl', icon: '🌙', title: 'Ave nocturna', description: 'Registra mood después de las 22h', unlocked: false, progress: 0 },
  { id: 'early-bird', icon: '🌅', title: 'Madrugadora', description: 'Registra mood antes de las 7h', unlocked: false, progress: 0 },
  { id: 'breathe-master', icon: '🌬', title: 'Maestra del aliento', description: 'Completa 20 sesiones de respiración', unlocked: false, progress: 4 / 20, currentValue: 4, totalRequired: 20, unit: 'sesiones' },
  { id: 'hundred-days', icon: '💯', title: '100 días contigo', description: '100 días activa en la app', unlocked: false, progress: 14 / 100, currentValue: 14, totalRequired: 100, unit: 'días' },
  { id: 'gratitude', icon: '🌸', title: 'Gratitud diaria', description: 'Marca #gratitud en 10 entradas', unlocked: false, progress: 2 / 10, currentValue: 2, totalRequired: 10, unit: 'entradas' },
  { id: 'deep-dive', icon: '🌊', title: 'Aguas profundas', description: 'Ten una conversación de más de 20 mensajes', unlocked: false, progress: 0 },
];

export type Goal = {
  id: string;
  title: string;
  description: string;
  cadence: 'Diario' | 'Semanal' | 'Mensual';
  icon: string;
  progress: number;
  progressLabel: string;
  tone: 'primary' | 'sage' | 'coral';
};

export const MOCK_GOALS: Goal[] = [
  {
    id: 'daily-checkin',
    title: 'Check-in diario',
    description: 'Registra cómo te sientes cada día',
    cadence: 'Diario',
    icon: '🌤',
    progress: 5 / 7,
    progressLabel: '5 de 7 días esta semana',
    tone: 'primary',
  },
  {
    id: 'weekly-breathing',
    title: 'Respira 3 veces por semana',
    description: 'Una breve sesión de respiración al día',
    cadence: 'Semanal',
    icon: '🌿',
    progress: 2 / 3,
    progressLabel: '2 de 3 esta semana',
    tone: 'sage',
  },
];
