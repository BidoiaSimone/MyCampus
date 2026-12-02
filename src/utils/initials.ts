/**
 * Le iniziali per l'avatar: la prima lettera del primo e dell'ultimo nome, maiuscole.
 * 'Lucia Maria Rossi' → 'LR', 'luca' → 'L', nome vuoto → '' (l'avatar mostra un'icona).
 */
export function initials(name: string | null | undefined): string {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';

  // Array.from tiene insieme le lettere fatte di più caratteri (accenti composti, emoji).
  const first = Array.from(words[0])[0];
  const last = words.length > 1 ? Array.from(words[words.length - 1])[0] : '';
  return (first + last).toUpperCase();
}
