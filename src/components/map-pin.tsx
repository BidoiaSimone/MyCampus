import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { GlassSurface } from '@/components/glass-surface';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';

/** Misure dei pin in punti: `md` sulla mappa grande, `sm` sull'anteprima della home. */
const SIZES = {
  sm: { height: 22, paddingH: 8, fontSize: 10, letterSpacing: 0.6, pointerW: 10, pointerH: 5 },
  md: { height: 30, paddingH: 12, fontSize: 13, letterSpacing: 0.9, pointerW: 12, pointerH: 6 },
} as const;

/** Toccato, il pin si ingrandisce e prende il bordo nel suo colore (come nella grafica). */
const PRESSED_SCALE = 1.15;

type MapPinProps = {
  label: string;
  /** Per lo screen reader: il nome intero, es. 'Residenza Universitaria'. */
  name: string;
  /** Colore del testo (e del bordo quando è premuto). */
  color: string;
  /** Dove sta la punta, in punti dentro la mappa. */
  x: number;
  y: number;
  size?: keyof typeof SIZES;
  /**
   * L'ingrandimento della mappa: il pin lo compensa e resta della stessa misura sullo schermo,
   * come nelle mappe del telefono.
   */
  zoom?: SharedValue<number>;
  onPress?: () => void;
};

/** Pin a capsula di vetro con il nome dell'edificio e una punta che indica il centro dell'edificio. */
export function MapPin({ label, name, color, x, y, size = 'md', zoom, onPress }: MapPinProps) {
  const theme = useTheme();
  const [width, setWidth] = useState<number>();
  const s = SIZES[size];
  const height = s.height + s.pointerH;

  const zoomStyle = useAnimatedStyle(() => ({
    transform: [{ scale: zoom ? 1 / zoom.value : 1 }],
  }));

  return (
    <Animated.View
      // Finché non sappiamo quanto è largo non sappiamo dove centrarlo: resta invisibile un istante.
      style={[
        styles.anchor,
        { left: x - (width ?? 0) / 2, top: y - height, height, opacity: width ? 1 : 0 },
        zoomStyle,
      ]}
      pointerEvents={onPress ? 'box-none' : 'none'}>
      <Pressable
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={name}
        accessibilityHint={onPress ? 'Shows the places in this building' : undefined}
        disabled={!onPress}
        hitSlop={6}
        onPress={onPress}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={({ pressed }) => [
          styles.pin,
          { height, transform: [{ scale: pressed ? PRESSED_SCALE : 1 }] },
        ]}>
        {({ pressed }) => (
          <>
            <GlassSurface
              style={[
                styles.capsule,
                {
                  height: s.height,
                  paddingHorizontal: s.paddingH,
                  borderRadius: s.height / 2,
                  borderColor: pressed ? color : 'transparent',
                  shadowColor: theme.mapShadow,
                },
              ]}>
              {pressed ? (
                <View
                  style={[
                    StyleSheet.absoluteFill,
                    { backgroundColor: color, opacity: 0.14, borderRadius: s.height / 2 },
                  ]}
                />
              ) : null}
              <Text
                numberOfLines={1}
                style={[
                  styles.label,
                  { color, fontSize: s.fontSize, letterSpacing: s.letterSpacing },
                ]}>
                {label}
              </Text>
            </GlassSurface>
            <View
              style={[
                styles.pointer,
                {
                  borderLeftWidth: s.pointerW / 2,
                  borderRightWidth: s.pointerW / 2,
                  borderTopWidth: s.pointerH,
                  borderTopColor: pressed ? color : theme.mapGlass,
                },
              ]}
            />
          </>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  anchor: {
    position: 'absolute',
    // Si rimpicciolisce/ingrandisce attorno alla punta, così resta sull'edificio.
    transformOrigin: 'center bottom',
  },
  pin: {
    alignItems: 'center',
    transformOrigin: 'center bottom',
  },
  capsule: {
    justifyContent: 'center',
    // Niente overflow: 'hidden', altrimenti su iOS sparisce l'ombra.
    borderWidth: 2,
    shadowOpacity: 0.18,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  label: {
    fontFamily: Fonts.bold,
    includeFontPadding: false,
  },
  pointer: {
    width: 0,
    height: 0,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
});
