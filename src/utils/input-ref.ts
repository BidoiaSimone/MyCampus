import type { Ref } from 'react';
import type { TextInput, TextInputInstance } from 'react-native';

/**
 * PanelUI tipizza il `ref` di `Input` come il componente `TextInput` e non come la sua istanza
 * (in React Native 0.88 i due tipi non coincidono più). A runtime il ref riceve l'istanza, con
 * `focus()`: questo adattatore sistema solo i tipi. Toglietelo quando PanelUI correggerà il tipo.
 */
export function asInputRef(ref: Ref<TextInputInstance> | undefined): Ref<TextInput> | undefined {
  return ref as unknown as Ref<TextInput> | undefined;
}
