/** I limiti delle colonne in `events` (vedi la migrazione event_proposals). */
export const TITLE_MAX = 80;
export const DESCRIPTION_MAX = 500;
export const SPOT_MAX = 80;

/** Fin dove si può scegliere il giorno nel modulo: tre mesi da oggi. */
export const MAX_DAYS_AHEAD = 90;

/** Un orario come lo dà il TimePicker di PanelUI: 24 ore. */
export type TimeOfDay = { hour: number; minute: number };

export type EventFormValues = {
  title: string;
  description: string;
  /** Il giorno scelto (conta solo la data). */
  day: Date;
  /** `undefined`: non ancora scelto. */
  from: TimeOfDay | undefined;
  /** `undefined`: non si sa quando finisce. */
  to: TimeOfDay | undefined;
  spot: string;
};

export type EventFormErrors = Partial<Record<'title' | 'from' | 'to', string>>;

export type EventFormResult =
  | {
      ok: true;
      title: string;
      description: string | null;
      startsAt: Date;
      endsAt: Date | null;
      spot: string | null;
    }
  | { ok: false; errors: EventFormErrors };

function at(day: Date, time: TimeOfDay): Date {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), time.hour, time.minute);
}

/** Testo ripulito, oppure `null` se è vuoto. */
function optional(text: string): string | null {
  const trimmed = text.trim();
  return trimmed ? trimmed : null;
}

/**
 * Controlla il modulo "New event" prima di inviarlo, con gli stessi limiti del database:
 * un titolo, un orario d'inizio non ancora passato e, se c'è, una fine dopo l'inizio (lo
 * stesso giorno: un evento che va oltre la mezzanotte per ora non si propone).
 */
export function validateEventForm(values: EventFormValues, now: Date): EventFormResult {
  const errors: EventFormErrors = {};

  const title = values.title.trim();
  if (!title) errors.title = 'Give the event a name.';
  else if (title.length > TITLE_MAX) errors.title = `Keep it under ${TITLE_MAX} characters.`;

  const startsAt = values.from ? at(values.day, values.from) : null;
  if (!startsAt) errors.from = 'When does it start?';
  else if (startsAt <= now) errors.from = 'This time has already passed.';

  const endsAt = values.to ? at(values.day, values.to) : null;
  if (startsAt && endsAt && endsAt <= startsAt) errors.to = 'It has to end after it starts.';

  if (Object.keys(errors).length > 0 || !startsAt) return { ok: false, errors };
  return {
    ok: true,
    title,
    description: optional(values.description)?.slice(0, DESCRIPTION_MAX) ?? null,
    startsAt,
    endsAt,
    spot: optional(values.spot)?.slice(0, SPOT_MAX) ?? null,
  };
}

/** Dove si svolge: 'Alfa · Room A1', 'Alfa', 'Room A1' o, senza nulla, 'Whole campus'. */
export function placeLabel(event: {
  building: { name: string } | null;
  spot: string | null;
}): string {
  const parts = [event.building?.name, event.spot].filter(Boolean);
  return parts.length > 0 ? parts.join(' · ') : 'Whole campus';
}
