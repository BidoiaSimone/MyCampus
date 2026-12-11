import { dayRange, daysBetween, longDate, shortDate, shortDay, startOfDay } from './event-time';

/**
 * Le date delle news. Una news può non avere una data, averne una (un giorno) o due (dal primo
 * all'ultimo giorno). Dal database arrivano come 'YYYY-MM-DD', senza orario né fuso.
 */
type Dated = { startsOn: string | null; endsOn: string | null };

/** '2026-12-15' → il 15 dicembre a mezzanotte, nell'ora del telefono (non in UTC). */
export function parseDay(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** I giorni della news, se ne ha: `to` è uguale a `from` per un giorno solo. */
export function newsDays(news: Dated): { from: Date; to: Date } | null {
  if (!news.startsOn) return null;
  const from = parseDay(news.startsOn);
  const to = news.endsOn ? parseDay(news.endsOn) : from;
  return { from, to };
}

/**
 * L'etichetta corta (home ed elenco): 'Today', 'Tomorrow', 'Wed 16 Dec' per un giorno;
 * '15 – 19 Dec' per più giorni (con `weekdays`: 'Mon 15 – Fri 19 Dec'). `null` senza data.
 */
export function newsDateLabel(news: Dated, now: Date, weekdays = false): string | null {
  const days = newsDays(news);
  if (!days) return null;
  if (daysBetween(days.from, days.to) === 0) {
    return weekdays ? shortDate(days.from) : shortDay(days.from, now);
  }
  return dayRange(days.from, days.to, weekdays);
}

/** Nella pagina della news: 'Friday 12 December', oppure 'Mon 15 – Fri 19 Dec'. */
export function newsDateLong(news: Dated): string | null {
  const days = newsDays(news);
  if (!days) return null;
  return daysBetween(days.from, days.to) === 0
    ? longDate(days.from)
    : dayRange(days.from, days.to, true);
}

/**
 * La riga sotto la data: quanti giorni e a che punto siamo.
 * 'Today', 'Tomorrow', 'In 3 days', 'Over' per un giorno; '5 days · on now', '5 days · starts
 * tomorrow', '5 days · over' per più giorni.
 */
export function newsDateNote(news: Dated, now: Date): string | null {
  const days = newsDays(news);
  if (!days) return null;
  const today = startOfDay(now);
  const length = daysBetween(days.from, days.to) + 1;
  const untilStart = daysBetween(today, days.from);
  const sinceEnd = daysBetween(days.to, today);

  let status: string;
  if (sinceEnd > 0) status = 'over';
  else if (untilStart <= 0) status = length === 1 ? 'today' : 'on now';
  else if (untilStart === 1) status = length === 1 ? 'tomorrow' : 'starts tomorrow';
  else status = length === 1 ? `in ${untilStart} days` : `starts in ${untilStart} days`;

  if (length === 1) return status.charAt(0).toUpperCase() + status.slice(1);
  return `${length} days · ${status}`;
}

/** Se la news è già passata (l'ultimo giorno è prima di oggi). Senza data non passa mai. */
export function isNewsOver(news: Dated, now: Date): boolean {
  const days = newsDays(news);
  return days ? daysBetween(days.to, now) > 0 : false;
}

/** Dove: 'Beta · Library', 'Beta'; `null` se la news non ha un luogo. */
export function newsPlace(news: {
  building: { name: string } | null;
  spot: string | null;
}): string | null {
  if (!news.building) return null;
  return news.spot ? `${news.building.name} · ${news.spot}` : news.building.name;
}
