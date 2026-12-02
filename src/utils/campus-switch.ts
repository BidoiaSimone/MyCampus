/**
 * Cosa fa il pulsante in fondo allo sheet "Change campus":
 * - `none`: nessuna scelta, o la scelta è il campus che c'è già (pulsante disattivato);
 * - `confirm`: si passa da un campus a un altro, quindi prima si chiede conferma;
 * - `save`: non c'era nessun campus, quindi si salva subito (non c'è niente da perdere).
 */
export type CampusSwitchAction = 'none' | 'confirm' | 'save';

export function campusSwitchAction(
  currentId: string | null,
  pickedId: string | null,
): CampusSwitchAction {
  if (!pickedId || pickedId === currentId) return 'none';
  return currentId ? 'confirm' : 'save';
}
