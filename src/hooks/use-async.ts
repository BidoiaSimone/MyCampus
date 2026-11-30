import { useCallback, useEffect, useEffectEvent, useState } from 'react';

type Settled<T> = { status: 'success'; data: T } | { status: 'error'; error: Error };

/**
 * Esegue una funzione asincrona e la ripete quando cambiano `deps` (valori semplici: id, stringhe).
 * Volutamente minimale: quando serviranno cache o funzionamento offline, sostituitelo con TanStack Query.
 */
export function useAsync<T>(fn: () => Promise<T>, deps: readonly (string | number)[]) {
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify([...deps, attempt]);
  const [result, setResult] = useState<{ key: string; settled: Settled<T> } | null>(null);

  const load = useEffectEvent(() => fn());

  useEffect(() => {
    let cancelled = false;
    load()
      .then((data) => {
        if (!cancelled) setResult({ key, settled: { status: 'success', data } });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setResult({ key, settled: { status: 'error', error: toError(error) } });
      });
    return () => {
      cancelled = true;
    };
  }, [key]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  // Finché il risultato non corrisponde alle dipendenze attuali, siamo in caricamento.
  if (result?.key !== key) {
    return { status: 'loading' as const, data: undefined, error: undefined, retry };
  }
  if (result.settled.status === 'error') {
    return { status: 'error' as const, data: undefined, error: result.settled.error, retry };
  }
  return { status: 'success' as const, data: result.settled.data, error: undefined, retry };
}

/**
 * Supabase rifiuta con oggetti `{ message, code, details, hint }` che non sono `Error`:
 * senza questo il messaggio diventerebbe "[object Object]".
 */
function toError(error: unknown): Error {
  if (error instanceof Error) return error;
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const { message, code } = error as { message: unknown; code?: unknown };
    const text = String(message);
    return new Error(typeof code === 'string' && code ? `${text} (${code})` : text);
  }
  return new Error(String(error));
}
