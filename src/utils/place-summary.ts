import { formatFloor } from './format-floor';

/** Il piano scritto corto, per un elenco: -1 diventa "−1". */
function shortFloor(floor: number): string {
  return floor < 0 ? `−${Math.abs(floor)}` : String(floor);
}

/**
 * La riga sotto il nome di un edificio al passo 2 della ricerca: quanti luoghi ci sono e su
 * quali piani, es. "2 places · Ground floor" o "3 places · Floors −1, 0, 2".
 * I luoghi all'aperto (piano `null`) contano ma non aggiungono un piano.
 */
export function summarizePlaces(floors: readonly (number | null)[]): string {
  const count = `${floors.length} ${floors.length === 1 ? 'place' : 'places'}`;
  const distinct = [...new Set(floors.filter((floor): floor is number => floor !== null))].sort(
    (a, b) => a - b,
  );
  if (distinct.length === 0) return count;
  if (distinct.length === 1) return `${count} · ${formatFloor(distinct[0])}`;
  return `${count} · Floors ${distinct.map(shortFloor).join(', ')}`;
}
