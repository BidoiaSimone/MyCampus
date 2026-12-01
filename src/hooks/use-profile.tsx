import { createContext, use, useRef, useState, type PropsWithChildren } from 'react';

import { fetchMyProfile, updateMyProfile } from '@/data/profile';
import type { Profile, ProfileChanges } from '@/data/types';
import { useAsync } from '@/hooks/use-async';
import { useSession } from '@/hooks/use-session';

type ProfileState = {
  status: 'loading' | 'success' | 'error';
  profile: Profile | undefined;
  error: Error | undefined;
  retry: () => void;
  /**
   * Applica subito le modifiche sullo schermo e poi le salva nel database.
   * Se il salvataggio fallisce torna com'era e rilancia l'errore, da mostrare a chi ha toccato.
   */
  update: (changes: ProfileChanges) => Promise<void>;
};

const ProfileContext = createContext<ProfileState | null>(null);

/**
 * Il profilo di chi ha fatto l'accesso, condiviso da tutte le schermate di (app):
 * quando si sceglie il campus nel profilo, la home lo sa subito, senza ricaricare.
 * Vive dentro src/app/(app)/_layout.tsx, quindi solo con una sessione aperta.
 */
export function ProfileProvider({ children }: PropsWithChildren) {
  const { session } = useSession();
  const userId = session?.user.id ?? '';
  const loaded = useAsync(fetchMyProfile, [userId]);

  // Le ultime modifiche fatte da qui; vince sul profilo caricato, solo se è della stessa persona.
  const [edited, setEdited] = useState<Profile>();
  const lastRequest = useRef(0);

  const current = edited?.id === userId ? edited : loaded.data;

  async function update(changes: ProfileChanges) {
    if (!current) throw new Error('The profile is not loaded yet.');
    const previous = current;
    const request = ++lastRequest.current;

    setEdited({ ...previous, ...changes });
    try {
      const saved = await updateMyProfile(changes);
      // Con due modifiche ravvicinate conta solo la risposta dell'ultima.
      if (request === lastRequest.current) setEdited(saved);
    } catch (error) {
      if (request === lastRequest.current) setEdited(previous);
      throw error;
    }
  }

  const value: ProfileState = current
    ? { status: 'success', profile: current, error: undefined, retry: loaded.retry, update }
    : {
        status: loaded.status === 'error' ? 'error' : 'loading',
        profile: undefined,
        error: loaded.error,
        retry: loaded.retry,
        update,
      };

  return <ProfileContext value={value}>{children}</ProfileContext>;
}

export function useProfile(): ProfileState {
  const value = use(ProfileContext);
  if (!value) throw new Error('useProfile va usato dentro <ProfileProvider>.');
  return value;
}
