import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { FontSize, Fonts, Radius } from '@/theme';

type BuildingPhotoProps = {
  /** `null`: l'edificio non ha ancora una foto. */
  uri: string | null;
  name: string;
};

/**
 * La foto dell'ingresso di un edificio, in cima alla sua schermata: aiuta a riconoscerlo dal vivo.
 * Senza foto (o se non si carica) mostra un riquadro "No image yet" della stessa misura.
 */
export function BuildingPhoto({ uri, name }: BuildingPhotoProps) {
  const theme = useTheme();
  const [failed, setFailed] = useState(false);

  if (!uri || failed) {
    return (
      <View
        style={[styles.frame, styles.placeholder, { backgroundColor: theme.surface }]}
        accessibilityLabel={`No photo of ${name} yet`}
      >
        <Text style={[styles.placeholderText, { color: theme.textSecondary }]}>No image yet</Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={[styles.frame, { backgroundColor: theme.surface }]}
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
  },
  placeholderText: {
    fontSize: FontSize.body,
    fontFamily: Fonts.medium,
  },
});
