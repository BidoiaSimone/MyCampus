import { supabase } from '@/lib/supabase';
import { dayKey } from '@/utils/event-time';

import type { CampusNews, EventBuilding, NewNews } from './types';

/**
 * Le news del campus (tabella `news`, migrazione 20261211160000_news.sql).
 * Le RLS le fanno leggere a tutti quelli che hanno fatto l'accesso e scrivere solo a
 * moderatori e admin: una news è pubblica appena salvata, senza approvazione.
 */
const NEWS_COLUMNS =
  'id, title, description, spot, starts_on, ends_on, created_at, ' +
  'building:buildings(id, name, map_color_light, map_color_dark)';

type NewsRow = {
  id: string;
  title: string;
  description: string;
  spot: string | null;
  starts_on: string | null;
  ends_on: string | null;
  created_at: string;
  building: {
    id: string;
    name: string;
    map_color_light: string | null;
    map_color_dark: string | null;
  } | null;
};

function toBuilding(row: NewsRow['building']): EventBuilding | null {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    colorLight: row.map_color_light,
    colorDark: row.map_color_dark,
  };
}

/** Una riga del database nella news che usano le schermate. */
export function toCampusNews(row: NewsRow): CampusNews {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    building: toBuilding(row.building),
    spot: row.spot,
    startsOn: row.starts_on,
    endsOn: row.ends_on,
    createdAt: row.created_at,
  };
}

/** Le news di un campus, dalla più recente. `limit` per la home, che mostra solo l'ultima. */
export async function fetchNews(campusId: string, limit?: number): Promise<CampusNews[]> {
  let query = supabase
    .from('news')
    .select(NEWS_COLUMNS)
    .eq('campus_id', campusId)
    .order('created_at', { ascending: false });
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) throw error;
  return ((data ?? []) as unknown as NewsRow[]).map(toCampusNews);
}

/** L'ultima news del campus; `null` se non ce ne sono. */
export async function fetchLatestNews(campusId: string): Promise<CampusNews | null> {
  const [latest] = await fetchNews(campusId, 1);
  return latest ?? null;
}

/** Una news; `null` se non esiste (o è stata cancellata). */
export async function fetchNewsItem(id: string): Promise<CampusNews | null> {
  const { data, error } = await supabase
    .from('news')
    .select(NEWS_COLUMNS)
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data ? toCampusNews(data as unknown as NewsRow) : null;
}

/** Pubblica una news (solo moderatori: per gli altri il database rifiuta). */
export async function postNews(news: NewNews): Promise<CampusNews> {
  const { data, error } = await supabase
    .from('news')
    .insert({
      campus_id: news.campusId,
      title: news.title,
      description: news.description,
      building_id: news.buildingId,
      spot: news.buildingId ? news.spot : null,
      starts_on: news.startsOn ? dayKey(news.startsOn) : null,
      ends_on: news.startsOn && news.endsOn ? dayKey(news.endsOn) : null,
    })
    .select(NEWS_COLUMNS)
    .single();
  if (error) throw error;
  return toCampusNews(data as unknown as NewsRow);
}

/** Cancella una news (solo moderatori e admin). Se non è stato cancellato niente, dà errore. */
export async function deleteNews(newsId: string): Promise<void> {
  const { data, error } = await supabase.from('news').delete().eq('id', newsId).select('id');
  if (error) throw error;
  if (!data?.length) throw new Error('The news was not deleted.');
}
