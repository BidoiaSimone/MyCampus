import { Image, type ImageProps } from 'expo-image';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { useTheme } from '@/hooks/use-theme';

/** La rotella compare solo dopo questo tempo: con un'immagine già in cache non lampeggia. */
const SPINNER_DELAY_MS = 200;

type LoadingImageProps = Pick<ImageProps, 'contentFit' | 'accessible' | 'accessibilityLabel'> & {
  uri: string;
  /** La cornice dell'immagine: misura, angoli e sfondo. */
  style: StyleProp<ViewStyle>;
  onError?: () => void;
  /** L'ingrandimento di chi la contiene, se cambia: la rotella resta della stessa misura. */
  scale?: SharedValue<number>;
};

/** Un'immagine dalla rete, con una rotella al centro finché non è arrivata (o non è fallita). */
export function LoadingImage({ uri, style, onError, scale, ...image }: LoadingImageProps) {
  const theme = useTheme();
  // L'ultimo indirizzo finito di caricare: se cambia (es. tema scuro), si ricomincia da soli.
  const [loadedUri, setLoadedUri] = useState<string>();
  const spinnerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale ? 1 / scale.value : 1 }],
  }));

  return (
    <View style={[styles.frame, style]}>
      <Image
        {...image}
        source={{ uri }}
        style={StyleSheet.absoluteFill}
        transition={150}
        onError={onError}
        onLoadEnd={() => setLoadedUri(uri)}
      />
      {loadedUri !== uri ? (
        <Animated.View
          testID="image-spinner"
          pointerEvents="none"
          entering={FadeIn.delay(SPINNER_DELAY_MS)}
          style={[StyleSheet.absoluteFill, styles.center]}>
          <Animated.View style={spinnerStyle}>
            <ActivityIndicator color={theme.primary} />
          </Animated.View>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
