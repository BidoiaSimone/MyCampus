import { ChevronLeft } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';

/** Di quanto il fondo con le card sale sopra il blocco indaco. */
export const EVENTS_SHEET_OVERLAP = 24;

type EventsHeroProps = {
  /** La riga piccola sopra il titolo (il nome del campus, oppure "Proposed by you"…). */
  overline?: string;
  title: string;
  /** Il tasto in alto a sinistra: indietro o chiudi. */
  backIcon?: ReactNode;
  backLabel?: string;
  onBack: () => void;
  /** Sotto il titolo, es. lo slider delle settimane. */
  children?: ReactNode;
};

/**
 * Il blocco indaco in cima alla pagina Eventi e al modulo "New event": il tasto per tornare,
 * il nome del campus e il titolo in giallo, come nella ricerca guidata e nell'edificio.
 */
export function EventsHero({
  overline,
  title,
  backIcon,
  backLabel = 'Back',
  onBack,
  children,
}: EventsHeroProps) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  return (
    <View
      style={[
        styles.hero,
        {
          backgroundColor: theme.eventHero,
          paddingTop: insets.top + 4,
          paddingBottom: EVENTS_SHEET_OVERLAP + 16,
        },
      ]}>
      <View style={styles.bar}>
        <AnimatedPressable
          accessibilityRole="button"
          accessibilityLabel={backLabel}
          hitSlop={6}
          pressScale={0.9}
          onPress={onBack}
          style={[styles.round, { backgroundColor: theme.heroButton }]}>
          {backIcon ?? <ChevronLeft size={22} color={theme.onEventHero} strokeWidth={2} />}
        </AnimatedPressable>
        <View style={styles.texts}>
          {overline ? (
            <Text numberOfLines={1} style={[styles.overline, { color: theme.eventHeroMuted }]}>
              {overline}
            </Text>
          ) : null}
          <Text
            accessibilityRole="header"
            numberOfLines={1}
            style={[styles.title, { color: theme.eventHeroTitle }]}>
            {title}
          </Text>
        </View>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: 16,
  },
  bar: {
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
    fontSize: 26,
    letterSpacing: -0.3,
  },
});
