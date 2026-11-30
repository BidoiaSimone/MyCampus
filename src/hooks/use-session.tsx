import type { Session } from '@supabase/supabase-js';
import { createContext, use, useEffect, useState, type PropsWithChildren } from 'react';
import { AppState, Platform } from 'react-native';

import { supabase } from '@/lib/supabase';

type SessionState = {
  /** Vero finché non sappiamo se c'è una sessione salvata sul telefono. */
  isLoading: boolean;
  session: Session | null;
};

const SessionContext = createContext<SessionState | null>(null);

/**
 * Tiene la sessione di Supabase e la passa a tutta l'app.
 * Non serve chiamarlo dopo login o logout: `onAuthStateChange` aggiorna da solo la sessione,
 * e le route protette in src/app/_layout.tsx cambiano schermata di conseguenza.
 */
export function SessionProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<SessionState>({ isLoading: true, session: null });

  useEffect(() => {
    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (mounted) setState({ isLoading: false, session: data.session });
      })
      .catch(() => {
        // Sessione salvata illeggibile: si riparte dal login.
        if (mounted) setState({ isLoading: false, session: null });
      });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) setState({ isLoading: false, session });
    });

    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, []);

  // Su telefono il token si rinnova solo mentre l'app è in primo piano (indicazione di Supabase
  // per React Native): così non si fanno richieste in background e la sessione resta valida.
  useEffect(() => {
    if (Platform.OS === 'web') return;
    if (AppState.currentState === 'active') supabase.auth.startAutoRefresh();
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') supabase.auth.startAutoRefresh();
      else supabase.auth.stopAutoRefresh();
    });
    return () => {
      subscription.remove();
      supabase.auth.stopAutoRefresh();
    };
  }, []);

  return <SessionContext value={state}>{children}</SessionContext>;
}

export function useSession(): SessionState {
  const value = use(SessionContext);
  if (!value) throw new Error('useSession va usato dentro <SessionProvider>.');
  return value;
}
