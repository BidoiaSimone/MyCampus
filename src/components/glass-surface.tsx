import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { View, type ViewProps } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

/** Vero solo su iOS 26 e successivi: lì c'è il Liquid Glass di sistema. */
const LIQUID_GLASS = isLiquidGlassAvailable();

/**
 * Una superficie di "vetro" per gli elementi sopra la mappa (pin, pulsanti).
 * Su iOS 26+ è il Liquid Glass vero; altrove (Android, iOS più vecchi, Expo Go su quei telefoni)
 * un vetro finto: colore semitrasparente del tema.
 */
export function GlassSurface({ style, children, ...props }: ViewProps) {
  const theme = useTheme();

  if (LIQUID_GLASS) {
    return (
      <GlassView glassEffectStyle="regular" style={style} {...props}>
        {children}
      </GlassView>
    );
  }
  return (
    <View style={[{ backgroundColor: theme.mapGlass }, style]} {...props}>
      {children}
    </View>
  );
}
