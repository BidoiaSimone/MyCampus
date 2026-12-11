import { supabase } from '@/lib/supabase';

import { EVENT_COLUMNS, notOverFilter, toCampusEvent, type EventRow } from './events';
import { currentUserId } from './profile';
import type { ReviewEvent, ReviewPlace } from './types';

/**
 * La revisione dei moderatori ("To review"): i luoghi nuovi da controllare di persona e gli
 * eventi proposti dagli studenti, del campus del moderatore. Un'approvazione si può annullare
 * subito dopo (Undo); un rifiuto no, perché cancella.
 * - Approvare un luogo = verificarlo (`verify_place`: chi l'ha inserito non può farlo).
 * - Approvare un evento = pubblicarlo.
 * - Rifiutare = cancellare (luoghi non verificati ed eventi non pubblicati).
 * Le policy RLS lasciano fare tutto questo solo a moderatori e admin.
 */

const PLACE_COLUMNS =
  'id, name, room_code, floor, description, created_at, entered_by, category:categories(id, label_en, icon), building:buildings!inner(id, name, campus_id, map_color_light, map_color_dark), author:profiles!places_entered_by_fkey(display_name)';
const REVIEW_EVENT_COLUMNS = `${EVENT_COLUMNS}, created_at, created_by, author:profiles!events_created_by_fkey(display_name)`;

type PlaceRow = {
  id: string;
  name: string;
  room_code: string | null;
  floor: number | null;
  description: string | null;
  created_at: string;
  entered_by: string | null;
  category: { id: string; label_en: string; icon: string | null } | null;
  building: {
    id: string;
    name: string;
    map_color_light: string | null;
    map_color_dark: string | null;
  };
  author: { display_name: string | null } | null;
};

type ReviewEventRow = EventRow & {
  created_at: string;
  created_by: string | null;
  author: { display_name: string | null } | null;
};

function toReviewPlace(row: PlaceRow, userId: string): ReviewPlace {
  return {
    id: row.id,
    name: row.name,
    roomCode: row.room_code,
    floor: row.floor,
    description: row.description,
    createdAt: row.created_at,
    enteredBy: row.author?.display_name ?? null,
    enteredByMe: row.entered_by === userId,
    category: row.category
      ? { id: row.category.id, label: row.category.label_en, icon: row.category.icon }
      : null,
    building: {
      id: row.building.id,
      name: row.building.name,
      colorLight: row.building.map_color_light,
      colorDark: row.building.map_color_dark,
    },
  };
}

function toReviewEvent(row: ReviewEventRow): ReviewEvent {
  return {
    ...toCampusEvent(row),
    createdAt: row.created_at,
    proposedBy: row.author?.display_name ?? null,
  };
}

/** I luoghi del campus non ancora verificati, dal più vecchio (aspetta da più tempo). */
export async function fetchPendingPlaces(campusId: string): Promise<ReviewPlace[]> {
  const userId = await currentUserId();
  const { data, error } = await supabase
    .from('places')
    .select(PLACE_COLUMNS)
    .eq('is_verified', false)
    .eq('building.campus_id', campusId)
    .order('created_at');
  if (error) throw error;
  return ((data ?? []) as unknown as PlaceRow[]).map((row) => toReviewPlace(row, userId));
}

/** Gli eventi proposti nel campus, non ancora pubblicati e non ancora passati, dal primo. */
export async function fetchPendingEvents(campusId: string): Promise<ReviewEvent[]> {
  const { data, error } = await supabase
    .from('events')
    .select(REVIEW_EVENT_COLUMNS)
    .eq('campus_id', campusId)
    .eq('is_published', false)
    .or(notOverFilter(new Date()))
    .order('starts_at');
  if (error) throw error;
  return ((data ?? []) as unknown as ReviewEventRow[]).map(toReviewEvent);
}

/** Un luogo da controllare, per la schermata di revisione; `null` se non c'è più. */
export async function fetchReviewPlace(placeId: string): Promise<ReviewPlace | null> {
  const userId = await currentUserId();
  const { data, error } = await supabase
    .from('places')
    .select(PLACE_COLUMNS)
    .eq('id', placeId)
    .eq('is_verified', false)
    .maybeSingle();
  if (error) throw error;
  return data ? toReviewPlace(data as unknown as PlaceRow, userId) : null;
}

/** Un evento proposto, per la schermata di revisione; `null` se non c'è più o è già pubblico. */
export async function fetchReviewEvent(eventId: string): Promise<ReviewEvent | null> {
  const { data, error } = await supabase
    .from('events')
    .select(REVIEW_EVENT_COLUMNS)
    .eq('id', eventId)
    .eq('is_published', false)
    .maybeSingle();
  if (error) throw error;
  return data ? toReviewEvent(data as unknown as ReviewEventRow) : null;
}

/**
 * Il numero sullo scudo della home: le proposte di eventi più i luoghi da controllare, senza
 * quelli inseriti dal moderatore stesso (non può verificarli lui).
 */
export async function fetchReviewCount(campusId: string): Promise<number> {
  const userId = await currentUserId();
  const [places, events] = await Promise.all([
    supabase
      .from('places')
      .select('id, building:buildings!inner(campus_id)', { count: 'exact', head: true })
      .eq('is_verified', false)
      .eq('building.campus_id', campusId)
      .or(`entered_by.is.null,entered_by.neq.${userId}`),
    supabase
      .from('events')
      .select('id', { count: 'exact', head: true })
      .eq('campus_id', campusId)
      .eq('is_published', false)
      .or(notOverFilter(new Date())),
  ]);
  if (places.error) throw places.error;
  if (events.error) throw events.error;
  return (places.count ?? 0) + (events.count ?? 0);
}

/** Lanciato quando una riga non è cambiata: qualcun altro l'ha già gestita (o mancano i permessi). */
export class AlreadyHandledError extends Error {
  constructor() {
    super('Someone else has already handled this.');
    this.name = 'AlreadyHandledError';
  }
}

/** Approva un luogo: il moderatore l'ha controllato di persona. */
export async function approvePlace(placeId: string): Promise<void> {
  const { error } = await supabase.rpc('verify_place', { target_place: placeId });
  // P0002: il luogo non c'è più, l'ha già rifiutato un altro moderatore.
  if (error?.code === 'P0002') throw new AlreadyHandledError();
  if (error) throw error;
}

/** Rifiuta un luogo: lo cancella (solo se non è già verificato). */
export async function rejectPlace(placeId: string): Promise<void> {
  const { data, error } = await supabase
    .from('places')
    .delete()
    .eq('id', placeId)
    .eq('is_verified', false)
    .select('id');
  if (error) throw error;
  if (!data?.length) throw new AlreadyHandledError();
}

/** Approva un evento: lo pubblica, da adesso lo vedono tutti. */
export async function approveEvent(eventId: string): Promise<void> {
  const { data, error } = await supabase
    .from('events')
    .update({ is_published: true })
    .eq('id', eventId)
    .eq('is_published', false)
    .select('id');
  if (error) throw error;
  if (!data?.length) throw new AlreadyHandledError();
}

/** Rifiuta un evento: lo cancella (solo se non è già pubblicato). */
export async function rejectEvent(eventId: string): Promise<void> {
  const { data, error } = await supabase
    .from('events')
    .delete()
    .eq('id', eventId)
    .eq('is_published', false)
    .select('id');
  if (error) throw error;
  if (!data?.length) throw new AlreadyHandledError();
}

/** Annulla un'approvazione appena fatta: il luogo torna da controllare. */
export async function undoApprovePlace(placeId: string): Promise<void> {
  const { error } = await supabase.rpc('verify_place', { target_place: placeId, verified: false });
  if (error) throw error;
}

/** Annulla un'approvazione appena fatta: l'evento torna una proposta, non lo vede più nessuno. */
export async function undoApproveEvent(eventId: string): Promise<void> {
  const { data, error } = await supabase
    .from('events')
    .update({ is_published: false })
    .eq('id', eventId)
    .eq('is_published', true)
    .select('id');
  if (error) throw error;
  if (!data?.length) throw new AlreadyHandledError();
}
