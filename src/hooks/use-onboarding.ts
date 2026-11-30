import { useSyncExternalStore } from 'react';

import { deviceStorage } from '@/lib/device-storage';

/**
 * Se su questo telefono la presentazione dell'app è già stata vista.
 * La si mostra una volta sola: dopo un logout si torna direttamente alla scelta accedi/registrati.
 */
const STORAGE_KEY = 'mycampus.onboarding-seen';

const listeners = new Set<() => void>();
let current: boolean | null = null;

function read(): boolean {
  if (current === null) {
    try {
      current = deviceStorage?.getItem(STORAGE_KEY) === '1';
    } catch {
      current = false;
    }
  }
  return current;
}

function write(next: boolean) {
  current = next;
  try {
    if (next) deviceStorage?.setItem(STORAGE_KEY, '1');
    else deviceStorage?.removeItem(STORAGE_KEY);
  } catch {
    // Se non si riesce a salvare, la presentazione ricomparirà al prossimo avvio: niente di grave.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useOnboarding() {
  const seen = useSyncExternalStore(subscribe, read, () => false);
  return {
    seen,
    markSeen: () => write(true),
    /** Per rivederla (per esempio dal profilo, o durante i test). */
    reset: () => write(false),
  };
}
