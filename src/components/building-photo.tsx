import { Image } from 'expo-image';
import { ImageOff } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { FontSize, Fonts, Radius } from '@/theme';

type BuildingPhotoProps = {
  /** `null`: l'edificio non ha ancora una foto. */
  uri: string | null;
  name: string;
  /** Per cambiare angoli o proporzioni del riquadro (di base 16:9). */
  style?: { borderRadius?: number; aspectRatio?: number };
};

/**
 * La foto dell'ingresso di un edificio, in cima alla sua schermata: aiuta a riconoscerlo dal vivo.
 * Senza foto (o se non si carica) mostra un riquadro "No image yet" della stessa misura.
 */
export function BuildingPhoto({ uri, name, style }: BuildingPhotoProps) {
  const theme = useTheme();
  const [failed, setFailed] = useState(false);

  if (!uri || failed) {
    return (
      <View
        style={[styles.frame, styles.placeholder, { backgroundColor: theme.photoPlaceholder }, style]}
        accessibilityLabel={`No photo of ${name} yet`}>
        <ImageOff size={32} color={theme.onPhotoPlaceholder} strokeWidth={1.5} />
        <Text style={[styles.placeholderText, { color: theme.onPhotoPlaceholder }]}>No image yet</Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={[styles.frame, { backgroundColor: theme.photoPlaceholder }, style]}
      contentFit="cover"
      transition={150}
      onError={() => setFailed(true)}
      accessibilityLabel={`Photo of ${name}`}
    />
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  placeholderText: {
    fontSize: FontSize.body,
    fontFamily: Fonts.semibold,
  },
});
