import { Image } from 'expo-image';
import { Building2, ChevronRight } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { useState } from 'react';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';

import type { BuildingHit } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';

type BuildingCardProps = {
  building: BuildingHit;
  /** Es. "2 places · Ground floor". */
  subtitle: string;
  onPress: () => void;
};

const PHOTO_SIZE = 64;

/**
 * Un edificio al passo 2 della ricerca guidata: la foto piccola, il nome con il testo del suo
 * pin (nello stesso colore della mappa) e quanti luoghi ha, su quali piani.
 */
export function BuildingCard({ building, subtitle, onPress }: BuildingCardProps) {
  const theme = useTheme();
  const dark = useColorScheme() === 'dark';
  const [failed, setFailed] = useState(false);
  const pinColor = (dark ? building.colorDark : building.colorLight) ?? theme.text;

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={`${building.name}, ${subtitle}`}
      pressScale={0.98}
      onPress={onPress}
      style={[styles.card, { backgroundColor: theme.searchCard, shadowColor: theme.text }]}>
      {building.photoUrl && !failed ? (
        <Image
          source={{ uri: building.photoUrl }}
          style={[styles.photo, { backgroundColor: theme.tonal }]}
          contentFit="cover"
          transition={150}
          onError={() => setFailed(true)}
          accessible={false}
        />
      ) : (
        <View style={[styles.photo, styles.noPhoto, { backgroundColor: theme.tonal }]}>
          <Building2 size={22} color={theme.textSecondary} strokeWidth={1.75} />
        </View>
      )}

      <View style={styles.texts}>
        <View style={styles.nameRow}>
          <Text numberOfLines={1} style={[styles.name, { color: theme.text }]}>
            {building.name}
          </Text>
          {building.label ? (
            <Text style={[styles.tag, { color: pinColor, backgroundColor: theme.tonal }]}>
              {building.label}
            </Text>
          ) : null}
        </View>
        <Text numberOfLines={1} style={[styles.subtitle, { color: theme.textSecondary }]}>
          {subtitle}
        </Text>
      </View>

      <ChevronRight size={20} color={theme.textSecondary} strokeWidth={2} />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 12,
    borderRadius: 18,
    shadowOpacity: 0.06,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  photo: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    borderRadius: 14,
    overflow: 'hidden',
  },
  noPhoto: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    gap: 5,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    flexShrink: 1,
    fontFamily: Fonts.semibold,
    fontSize: 16,
  },
  tag: {
    fontFamily: Fonts.bold,
    fontSize: 10,
    letterSpacing: 0.4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
    overflow: 'hidden',
  },
  subtitle: {
    fontFamily: Fonts.regular,
    fontSize: 13,
  },
});
