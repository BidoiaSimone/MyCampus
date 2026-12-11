import { ChevronLeft } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';

type MapHeroProps = {
  /** Il nome del campus (o del piano), in giallo accanto al tasto indietro. */
  title: string;
  /** La riga piccola sopra il titolo; di solito 'Campus map'. */
  overline?: string;
  onBack: () => void;
};

/**
 * L'intestazione della mappa grande: indietro e, sulla stessa riga, "Campus map" con sotto il
 * nome del campus in giallo. Sta sull'indaco della schermata e lascia tutto il resto alla mappa.
 * Sostituisce la barra della Stack (la schermata ha `headerShown: false`), come nel profilo.
 */
export function MapHero({ title, overline = 'Campus map', onBack }: MapHeroProps) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  return (
    <View style={[styles.hero, { paddingTop: insets.top + 4 }]}>
      <AnimatedPressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        hitSlop={6}
        pressScale={0.9}
        onPress={onBack}
        style={[styles.round, { backgroundColor: theme.heroButton }]}>
        <ChevronLeft size={22} color={theme.onMapHero} strokeWidth={2} />
      </AnimatedPressable>
      <View style={styles.texts}>
        <Text numberOfLines={1} style={[styles.overline, { color: theme.mapHeroMuted }]}>
          {overline}
        </Text>
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          style={[styles.title, { color: theme.mapHeroTitle }]}>
          {title}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
  },
  round: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  overline: {
    fontFamily: Fonts.semibold,
    fontSize: 11,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 22,
    letterSpacing: -0.2,
  },
});
