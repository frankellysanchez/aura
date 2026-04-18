/**
 * Human-friendly date labels in Santo Domingo time.
 *
 *   < 1 min ago    → "Ahora"
 *   today          → "Hoy"
 *   yesterday      → "Ayer"
 *   < 7 days       → "Lunes" / "Martes" …
 *   older          → "12 abr"
 */
const SD_TZ = 'America/Santo_Domingo';

const dayFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: SD_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
const weekdayFmt = new Intl.DateTimeFormat('es-DO', {
  timeZone: SD_TZ,
  weekday: 'long',
});
const shortFmt = new Intl.DateTimeFormat('es-DO', {
  timeZone: SD_TZ,
  day: 'numeric',
  month: 'short',
});

function ymd(d: Date): string {
  return dayFmt.format(d);
}

export function relativeDateLabel(iso: string): string {
  const entry = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - entry.getTime();

  if (diffMs < 60_000) return 'Ahora';

  const today = ymd(now);
  const entryDay = ymd(entry);
  if (today === entryDay) return 'Hoy';

  const yesterday = new Date(now.getTime() - 86_400_000);
  if (ymd(yesterday) === entryDay) return 'Ayer';

  if (diffMs < 7 * 86_400_000) {
    const w = weekdayFmt.format(entry);
    return w.charAt(0).toUpperCase() + w.slice(1);
  }

  return shortFmt.format(entry).replace('.', '');
}

/** "14:32" in Santo Domingo time. */
export function timeLabel(iso: string): string {
  return new Intl.DateTimeFormat('es-DO', {
    timeZone: SD_TZ,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(iso));
}
