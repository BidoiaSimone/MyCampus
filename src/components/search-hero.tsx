import { ChevronLeft, X } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoryIcon } from '@/components/category-icon';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';

/** Di quanto il fondo con le scelte sale sopra il blocco indaco. */
export const SEARCH_SHEET_OVERLAP = 28;

const STEPS = 3;

type SearchHeroProps = {
  /** Il passo della ricerca guidata, da 1 a 3. */
  step: number;
  title: string;
  hint?: string;
  /** La categoria scelta al passo prima: una chip gialla che si tocca per cambiarla. */
  chip?: { label: string; icon: string | null; onPress: () => void };
  onBack: () => void;
};

/**
 * Il blocco indaco in cima alla ricerca guidata: indietro, la barra gialla dei passi, il titolo in giallo.
 * Sostituisce la barra della Stack (le schermate hanno `headerShown: false`), come nel profilo.
 */
export function SearchHero({ step, title, hint, chip, onBack }: SearchHeroProps) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  return (
    <View
      style={[
        styles.hero,
        {
          backgroundColor: theme.searchHero,
          paddingTop: insets.top + 4,
          paddingBottom: SEARCH_SHEET_OVERLAP + 24,
        },
      ]}>
      <View style={styles.bar}>
        <AnimatedPressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={6}
          pressScale={0.9}
          onPress={onBack}
          style={[styles.round, { backgroundColor: theme.heroButton }]}>
          <ChevronLeft size={22} color={theme.onSearchHero} strokeWidth={2} />
        </AnimatedPressable>

        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={`Step ${step} of ${STEPS}`}
          style={styles.segments}>
          {Array.from({ length: STEPS }, (_, index) => (
            <View
              key={index}
              style={[
                styles.segment,
                { backgroundColor: index < step ? theme.searchHeroTitle : theme.heroButton },
              ]}
            />
          ))}
        </View>
      </View>

      <View style={styles.texts}>
        {chip ? (
          <AnimatedPressable
            accessibilityRole="button"
            accessibilityLabel={`${chip.label}, change`}
            accessibilityHint="Goes back to pick another service"
            pressScale={0.96}
            onPress={chip.onPress}
            style={[styles.chip, { backgroundColor: theme.accent }]}>
            <CategoryIcon name={chip.icon} color={theme.onAccent} size={16} />
            <Text numberOfLines={1} style={[styles.chipText, { color: theme.onAccent }]}>
              {chip.label}
            </Text>
            <X size={16} color={theme.onAccent} strokeWidth={2} />
          </AnimatedPressable>
        ) : null}
        <Text accessibilityRole="header" style={[styles.title, { color: theme.searchHeroTitle }]}>
          {title}
        </Text>
        {hint ? <Text style={[styles.hint, { color: theme.searchHeroMuted }]}>{hint}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: 18,
    paddingHorizontal: 20,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  round: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segments: {
    flexDirection: 'row',
    gap: 6,
    width: 112,
  },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  texts: {
    alignItems: 'flex-start',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 32,
    maxWidth: '100%',
    paddingLeft: 12,
    paddingRight: 8,
    borderRadius: 16,
  },
  chipText: {
    flexShrink: 1,
    fontFamily: Fonts.semibold,
    fontSize: 13,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 28,
    letterSpacing: -0.3,
  },
  hint: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 20,
  },
});
