import { useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';

/**
 * Ricarica quando si torna su una schermata (per esempio dopo aver proposto un evento), ma non
 * la prima volta che si apre: lì i dati li sta già caricando `useAsync`.
 */
export function useRefreshOnFocus(refresh: () => void) {
  const first = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (first.current) {
        first.current = false;
        return;
      }
      refresh();
    }, [refresh]),
  );
}
