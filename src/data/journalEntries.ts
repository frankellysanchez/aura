export type JournalEntry = {
  id: number;
  date: string;
  time: string;
  mood: string;
  title: string;
  body: string;
  tags: string[];
};

/** Mock data — replace with backend fetch when wiring Supabase later. */
export const MOCK_JOURNAL_ENTRIES: JournalEntry[] = [
  {
    id: 1,
    date: 'Hoy',
    time: '14:32',
    mood: '🌤',
    title: 'Una pausa para respirar',
    body:
      'Estaba saturada con el trabajo pero logré tomar 5 minutos para mí. Salir al balcón y solo escuchar. Me ayudó más de lo que creía.',
    tags: ['trabajo', 'pausa'],
  },
  {
    id: 2,
    date: 'Ayer',
    time: '22:10',
    mood: '🌙',
    title: 'Notas antes de dormir',
    body:
      'Hoy me di cuenta de que me cuesta decir "no". La reunión se alargó y yo solo quería irme a casa. Mañana pruebo poner un límite más temprano.',
    tags: ['límites'],
  },
  {
    id: 3,
    date: 'Martes',
    time: '09:15',
    mood: '☀️',
    title: 'Mañana tranquila',
    body: 'Desperté sin alarma. El café sabía mejor hoy.',
    tags: ['gratitud'],
  },
  {
    id: 4,
    date: 'Lunes',
    time: '19:40',
    mood: '⛅',
    title: 'Conversación difícil',
    body:
      'Hablé con mi hermana. Tantos años guardando cosas. Dolió pero también liberó.',
    tags: ['familia', 'honestidad'],
  },
];
