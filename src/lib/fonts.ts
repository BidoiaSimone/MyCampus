import { Fonts } from '@/theme';

/**
 * I file di Sora da caricare all'avvio, per nome di famiglia (uno per peso).
 * Usati da `useFonts` in src/app/_layout.tsx: lo splash resta finché non sono pronti.
 */
export const FONT_FILES = {
  [Fonts.regular]: require('../../assets/fonts/Sora_400Regular.ttf'),
  [Fonts.medium]: require('../../assets/fonts/Sora_500Medium.ttf'),
  [Fonts.semibold]: require('../../assets/fonts/Sora_600SemiBold.ttf'),
  [Fonts.bold]: require('../../assets/fonts/Sora_700Bold.ttf'),
};
