import { supabase } from '@/lib/supabase';

import { currentUserId } from './profile';
import type { CampusEvent, EventBuilding, NewEvent } from './types';

/**
 * Gli eventi del campus (tabella `events`).
 * Le policy RLS lasciano leggere gli eventi pubblicati, le proprie proposte e (ai moderatori)
 * tutto. Chiunque abbia fatto l'accesso può proporre un evento: nasce non pubblicato e lo
 * pubblica un moderatore (vedi la migrazione event_proposals). Quello creato da un moderatore
 * nasce già pubblicato: lo decide il database (migrazione 20261211160000_news.sql).
 */
const BUILDING_COLUMNS = 'id, name, map_color_light, map_color_dark';
export const EVENT_COLUMNS = `id, title, description, starts_at, ends_at, spot, is_published, building:buildings(${BUILDING_COLUMNS}), place:places(building:buildings(${BUILDING_COLUMNS}))`;

type BuildingRow = {
  id: string;
  name: string;
  map_color_light: string | null;
  map_color_dark: string | null;
};

export type EventRow = {
  id: string;
  title: string;
  description: string | null;
  starts_at: string;
  ends_at: string | null;
  spot: string | null;
  is_published: boolean;
  building: BuildingRow | null;
  place: { building: BuildingRow | null } | null;
};

function toBuilding(row: BuildingRow | null | undefined): EventBuilding | null {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    colorLight: row.map_color_light,
    colorDark: row.map_color_dark,
  };
}

/** Una riga del database nell'evento che usano le schermate. */
export function toCampusEvent(row: EventRow): CampusEvent {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    spot: row.spot,
    isPublished: row.is_published,
    // Un evento in un luogo preciso sta nell'edificio di quel luogo.
    building: toBuilding(row.building ?? row.place?.building),
  };
}

/**
 * Gli eventi non ancora finiti: quelli che finiscono da adesso in poi, o che (senza fine)
 * cominciano da adesso in poi. Il valore va tra virgolette perché contiene `:` e `.`.
 */
export function notOverFilter(now: Date): string {
  const iso = `"${now.toISOString()}"`;
  return `ends_at.gte.${iso},and(ends_at.is.null,starts_at.gte.${iso})`;
}

/**
 * Gli eventi pubblicati di un campus che non sono ancora finiti, dal primo che comincia.
 * `limit` per la home, che mostra solo il prossimo.
 */
export async function fetchUpcomingEvents(
  campusId: string,
  limit?: number,
): Promise<CampusEvent[]> {
  let query = supabase
    .from('events')
    .select(EVENT_COLUMNS)
    .eq('campus_id', campusId)
    .eq('is_published', true)
    .or(notOverFilter(new Date()))
    .order('starts_at');
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) throw error;
  return ((data ?? []) as unknown as EventRow[]).map(toCampusEvent);
}

/** Il prossimo evento pubblicato del campus (anche se è già cominciato); `null` se non ce ne sono. */
export async function fetchNextEvent(campusId: string): Promise<CampusEvent | null> {
  const [next] = await fetchUpcomingEvents(campusId, 1);
  return next ?? null;
}

/** Un evento (anche una propria proposta); `null` se non esiste o non si può vedere. */
export async function fetchEvent(id: string): Promise<CampusEvent | null> {
  const { data, error } = await supabase
    .from('events')
    .select(EVENT_COLUMNS)
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data ? toCampusEvent(data as unknown as EventRow) : null;
}

/** Le proposte di chi ha fatto l'accesso che un moderatore deve ancora approvare. */
export async function fetchMyProposals(campusId: string): Promise<CampusEvent[]> {
  const userId = await currentUserId();
  const { data, error } = await supabase
    .from('events')
    .select(EVENT_COLUMNS)
    .eq('campus_id', campusId)
    .eq('created_by', userId)
    .eq('is_published', false)
    .or(notOverFilter(new Date()))
    .order('starts_at');
  if (error) throw error;
  return ((data ?? []) as unknown as EventRow[]).map(toCampusEvent);
}

/**
 * Salva un evento e lo restituisce com'è stato salvato: per uno studente è una proposta non
 * pubblicata, per un moderatore è già pubblicato (`isPublished` dice quale dei due).
 */
export async function proposeEvent(event: NewEvent): Promise<CampusEvent> {
  const { data, error } = await supabase
    .from('events')
    .insert({
      campus_id: event.campusId,
      title: event.title,
      description: event.description,
      starts_at: event.startsAt.toISOString(),
      ends_at: event.endsAt ? event.endsAt.toISOString() : null,
      building_id: event.buildingId,
      spot: event.spot,
    })
    .select(EVENT_COLUMNS)
    .single();
  if (error) throw error;
  return toCampusEvent(data as unknown as EventRow);
}

/**
 * Cancella un evento, anche già pubblicato (solo moderatori e admin: per gli altri il database
 * non cancella niente). Se non è stato cancellato niente, dà errore.
 */
export async function deleteEvent(eventId: string): Promise<void> {
  const { data, error } = await supabase.from('events').delete().eq('id', eventId).select('id');
  if (error) throw error;
  if (!data?.length) throw new Error('The event was not deleted.');
}
