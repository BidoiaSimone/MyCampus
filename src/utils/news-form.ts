import { startOfDay } from './event-time';

/** I limiti delle colonne in `news` (migrazione 20261211160000_news.sql). */
export const NEWS_TITLE_MAX = 80;
export const NEWS_DESCRIPTION_MAX = 1000;
export const NEWS_SPOT_MAX = 80;

/** La data di una news: nessuna, un giorno, oppure dal primo all'ultimo giorno. */
export type NewsDateMode = 'none' | 'one' | 'several';

export type NewsFormValues = {
  title: string;
  description: string;
  /** `null`: la news non riguarda un edificio. */
  buildingId: string | null;
  /** Il punto preciso; conta solo se c'è un edificio. */
  spot: string;
  dateMode: NewsDateMode;
  /** Il giorno (o il primo giorno); conta solo la data. */
  from: Date;
  /** L'ultimo giorno; conta solo con 'several'. */
  to: Date;
};

export type NewsFormErrors = Partial<Record<'title' | 'description' | 'to', string>>;

export type NewsFormResult =
  | {
      ok: true;
      title: string;
      description: string;
      buildingId: string | null;
      spot: string | null;
      startsOn: Date | null;
      endsOn: Date | null;
    }
  | { ok: false; errors: NewsFormErrors };

/**
 * Controlla il modulo "Post news" prima di pubblicarlo, con gli stessi limiti del database:
 * titolo e descrizione obbligatori; con più giorni l'ultimo viene dopo il primo.
 */
export function validateNewsForm(values: NewsFormValues): NewsFormResult {
  const errors: NewsFormErrors = {};

  const title = values.title.trim();
  if (!title) errors.title = 'Give the news a title.';
  else if (title.length > NEWS_TITLE_MAX) {
    errors.title = `Keep it under ${NEWS_TITLE_MAX} characters.`;
  }

  const description = values.description.trim();
  if (!description) errors.description = 'Write what students need to know.';
  else if (description.length > NEWS_DESCRIPTION_MAX) {
    errors.description = `Keep it under ${NEWS_DESCRIPTION_MAX} characters.`;
  }

  const from = startOfDay(values.from);
  const to = startOfDay(values.to);
  if (values.dateMode === 'several' && to <= from) {
    errors.to = 'The last day has to be after the first.';
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const spot = values.buildingId ? values.spot.trim().slice(0, NEWS_SPOT_MAX) : '';
  return {
    ok: true,
    title,
    description,
    buildingId: values.buildingId,
    spot: spot || null,
    startsOn: values.dateMode === 'none' ? null : from,
    endsOn: values.dateMode === 'several' ? to : null,
  };
}
