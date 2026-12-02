import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { Radius } from '@/theme';

type BuildingPhotoProps = {
  uri: string;
  name: string;
};

/** La foto dell'ingresso di un edificio, in cima alla sua schermata: aiuta a riconoscerlo dal vivo. */
export function BuildingPhoto({ uri, name }: BuildingPhotoProps) {
  const theme = useTheme();

  return (
    <Image
      source={{ uri }}
      style={[styles.photo, { backgroundColor: theme.surface }]}
      contentFit="cover"
      transition={150}
      accessibilityLabel={`Photo of ${name}`}
    />
  );
}

const styles = StyleSheet.create({
  photo: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: Radius.lg,
  },
});
