/**
 * Date e orari degli eventi, in inglese come il resto dell'app e nell'ora del telefono.
 * Scritti a mano (niente Intl) perché devono uscire sempre uguali, su ogni telefono e nei test.
 */

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FULL_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

/** Mezzanotte del giorno di `date`. */
export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Quanti giorni di calendario separano `from` da `to` (0 = lo stesso giorno, 1 = domani). */
export function daysBetween(from: Date, to: Date): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / (24 * HOUR));
}

/** Una chiave per raggruppare per giorno, es. '2026-12-07'. */
export function dayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** '14:30', sempre a 24 ore. */
export function formatTime(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

/** '14:30 – 16:00', oppure solo '14:30' se non si sa quando finisce. */
export function timeRange(start: Date, end: Date | null): string {
  return end ? `${formatTime(start)} – ${formatTime(end)}` : formatTime(start);
}

/** 'Mon 7 Dec'. */
export function shortDate(date: Date): string {
  return `${WEEKDAYS[date.getDay()].slice(0, 3)} ${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

/** 'Friday 12 December': il giorno per intero, nella pagina di un evento o di una news. */
export function longDate(date: Date): string {
  return `${WEEKDAYS[date.getDay()]} ${date.getDate()} ${FULL_MONTHS[date.getMonth()]}`;
}

/** 'DEC': il mese corto in maiuscolo, per il calendarietto della pagina evento. */
export function monthTag(date: Date): string {
  return MONTHS[date.getMonth()].toUpperCase();
}

/**
 * Da un giorno all'altro: '15 – 19 Dec', oppure '29 Dec – 2 Jan' a cavallo di due mesi.
 * Con `weekdays`: 'Mon 15 – Fri 19 Dec'.
 */
export function dayRange(from: Date, to: Date, weekdays = false): string {
  const day = (date: Date) =>
    weekdays ? `${WEEKDAYS[date.getDay()].slice(0, 3)} ${date.getDate()}` : `${date.getDate()}`;
  const end = `${day(to)} ${MONTHS[to.getMonth()]}`;
  const sameMonth = from.getMonth() === to.getMonth() && from.getFullYear() === to.getFullYear();
  return sameMonth ? `${day(from)} – ${end}` : `${day(from)} ${MONTHS[from.getMonth()]} – ${end}`;
}

/** Il giorno nell'etichetta gialla: 'Today', 'Tomorrow', 'Wed 9', poi 'Wed 16 Dec'. */
export function shortDay(date: Date, now: Date): string {
  const days = daysBetween(now, date);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days > 1 && days < 7) return `${WEEKDAYS[date.getDay()].slice(0, 3)} ${date.getDate()}`;
  return shortDate(date);
}

/** Il titolo di un giorno nell'agenda: 'Today', 'Tomorrow', 'Wednesday', poi 'Wed 16 Dec'. */
export function dayTitle(date: Date, now: Date): string {
  const days = daysBetween(now, date);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days > 1 && days < 7) return WEEKDAYS[date.getDay()];
  return shortDate(date);
}

type Timed = { startsAt: string; endsAt: string | null };

/** L'etichetta gialla di un evento: 'Today · 14:30 – 16:00'. */
export function eventWhen(event: Timed, now: Date): string {
  const start = new Date(event.startsAt);
  const end = event.endsAt ? new Date(event.endsAt) : null;
  return `${shortDay(start, now)} · ${timeRange(start, end)}`;
}

/**
 * Quanto manca: 'Happening now', 'Starts in 25 min', 'Starts in 2 h'.
 * `null` se manca più di un giorno (basta l'etichetta col giorno) o se è già finito.
 * Senza un orario di fine, un evento cominciato si considera in corso per un'ora.
 */
export function startsIn(event: Timed, now: Date): string | null {
  const start = new Date(event.startsAt).getTime();
  const end = event.endsAt ? new Date(event.endsAt).getTime() : start + HOUR;
  const at = now.getTime();

  if (at >= end) return null;
  if (at >= start) return 'Happening now';
  const left = start - at;
  if (left < HOUR) return `Starts in ${Math.max(1, Math.ceil(left / MINUTE))} min`;
  if (left < 24 * HOUR) return `Starts in ${Math.round(left / HOUR)} h`;
  return null;
}

export type EventDay<T> = {
  key: string;
  /** 'Today', 'Tomorrow', 'Wednesday'… */
  title: string;
  /** 'Mon 7 Dec' */
  date: string;
  events: T[];
};

/**
 * Raggruppa gli eventi per giorno di inizio, nell'ordine in cui arrivano (dal database,
 * già in ordine di inizio). Un evento già cominciato oggi resta sotto 'Today'.
 */
export function groupByDay<T extends Timed>(events: readonly T[], now: Date): EventDay<T>[] {
  const days: EventDay<T>[] = [];
  for (const event of events) {
    const start = new Date(event.startsAt);
    const key = dayKey(start);
    let day = days.find((item) => item.key === key);
    if (!day) {
      day = { key, title: dayTitle(start, now), date: shortDate(start), events: [] };
      days.push(day);
    }
    day.events.push(event);
  }
  return days;
}

/** Il lunedì della settimana di `date`, a mezzanotte (le settimane vanno da lunedì a domenica). */
export function startOfWeek(date: Date): Date {
  const day = startOfDay(date);
  const sinceMonday = (day.getDay() + 6) % 7;
  return new Date(day.getFullYear(), day.getMonth(), day.getDate() - sinceMonday);
}

/** '21 – 27 Dec', oppure '28 Dec – 3 Jan' a cavallo di due mesi. */
export function weekRange(start: Date): string {
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
  const to = `${end.getDate()} ${MONTHS[end.getMonth()]}`;
  return start.getMonth() === end.getMonth()
    ? `${start.getDate()} – ${to}`
    : `${start.getDate()} ${MONTHS[start.getMonth()]} – ${to}`;
}

export type EventWeek = {
  key: string;
  /** Il lunedì, a mezzanotte. */
  start: Date;
  /** Il lunedì dopo, a mezzanotte (escluso). */
  end: Date;
  /** 'This week', 'Next week', poi '21 – 27 Dec'. */
  label: string;
};

/** Le settimane dello slider della pagina Eventi, da quella di oggi in avanti. */
export function upcomingWeeks(now: Date, count: number): EventWeek[] {
  const first = startOfWeek(now);
  return Array.from({ length: count }, (_, index) => {
    const start = new Date(first.getFullYear(), first.getMonth(), first.getDate() + 7 * index);
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7);
    const label = index === 0 ? 'This week' : index === 1 ? 'Next week' : weekRange(start);
    return { key: dayKey(start), start, end, label };
  });
}

/**
 * Se un evento cade in una settimana: conta il giorno in cui comincia. Un evento cominciato
 * la settimana prima e ancora in corso conta nella settimana di oggi, così non sparisce.
 */
export function isInWeek(event: Timed, week: EventWeek, now: Date): boolean {
  const start = new Date(event.startsAt);
  const shown = start < startOfWeek(now) ? now : start;
  return shown >= week.start && shown < week.end;
}

/** Da quanto aspetta una proposta: 'just now', '25 min ago', '2 h ago', 'yesterday', '3 days ago'. */
export function timeAgo(date: Date, now: Date): string {
  const passed = now.getTime() - date.getTime();
  if (passed < MINUTE) return 'just now';
  if (passed < HOUR) return `${Math.floor(passed / MINUTE)} min ago`;
  const days = daysBetween(date, now);
  if (days === 0) return `${Math.floor(passed / HOUR)} h ago`;
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  return shortDate(date);
}
