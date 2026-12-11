import { ArrowRight, ChevronRight } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';

type HomeSectionProps = {
  title: string;
  /** Il link a destra del titolo, es. 'All events'. */
  linkLabel: string;
  onLink: () => void;
  children: ReactNode;
};

/** Un blocco della home: il titolo con il link "All …" e sotto la sua scheda. */
export function HomeSection({ title, linkLabel, onLink, children }: HomeSectionProps) {
  const theme = useTheme();
  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={[styles.heading, { color: theme.text }]}>
          {title}
        </Text>
        <AnimatedPressable
          accessibilityRole="button"
          accessibilityLabel={linkLabel}
          hitSlop={8}
          pressScale={0.96}
          onPress={onLink}
          style={styles.link}>
          <Text style={[styles.linkText, { color: theme.primary }]}>{linkLabel}</Text>
          <ChevronRight size={16} color={theme.primary} strokeWidth={2.25} />
        </AnimatedPressable>
      </View>
      {children}
    </View>
  );
}

type HomeCardProps = {
  /** `event`: indaco con l'etichetta gialla. `news`: gialla con l'etichetta indaco. */
  tone: 'event' | 'news';
  /** L'etichetta in alto, es. 'Tomorrow, 18:00' o '15 – 19 Dec'. */
  label: string;
  title: string;
  /** Dove: 'Alfa · Atrium'; `null` per non mostrarlo. */
  place: string | null;
  /** Il pallino nel colore del pin dell'edificio; `null` senza edificio. */
  dot: string | null;
  accessibilityLabel: string;
  accessibilityHint: string;
  onPress: () => void;
};

/**
 * La scheda compatta della home, uguale per il prossimo evento e per l'ultima news:
 * in alto l'etichetta e il luogo, sotto il titolo, a destra la freccia.
 */
export function HomeCard({
  tone,
  label,
  title,
  place,
  dot,
  accessibilityLabel,
  accessibilityHint,
  onPress,
}: HomeCardProps) {
  const theme = useTheme();
  const news = tone === 'news';
  const colors = news
    ? {
        card: theme.newsHighlight,
        shadow: theme.newsHighlightShadow,
        text: theme.onNewsHighlight,
        muted: theme.newsHighlightMuted,
        pill: theme.newsPill,
        onPill: theme.onNewsPill,
        dotBorder: theme.onNewsHighlight,
      }
    : {
        card: theme.eventHighlight,
        shadow: theme.eventHighlightShadow,
        text: theme.onEventHighlight,
        muted: theme.eventHighlightMuted,
        pill: theme.eventPill,
        onPill: theme.onEventPill,
        dotBorder: theme.onEventHighlight,
      };

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      pressScale={0.98}
      onPress={onPress}
      style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
      <View style={styles.body}>
        <View style={styles.top}>
          <View style={[styles.pill, { backgroundColor: colors.pill }]}>
            <Text numberOfLines={1} style={[styles.pillText, { color: colors.onPill }]}>
              {label}
            </Text>
          </View>
          {place ? (
            <View style={styles.place}>
              {dot ? (
                <View
                  style={[styles.dot, { backgroundColor: dot, borderColor: colors.dotBorder }]}
                />
              ) : null}
              <Text numberOfLines={1} style={[styles.placeText, { color: colors.muted }]}>
                {place}
              </Text>
            </View>
          ) : null}
        </View>
        <Text numberOfLines={1} style={[styles.title, { color: colors.text }]}>
          {title}
        </Text>
      </View>
      <View style={[styles.arrow, { backgroundColor: colors.pill }]}>
        <ArrowRight size={18} color={colors.onPill} strokeWidth={2.5} />
      </View>
    </AnimatedPressable>
  );
}

type HomeEmptyProps = {
  icon: ReactNode;
  text: string;
  background: string;
  color: string;
  accessibilityLabel: string;
  onPress: () => void;
};

/** Al posto della scheda, se non c'è niente da mostrare: una riga tenue che porta alla pagina. */
export function HomeEmpty({
  icon,
  text,
  background,
  color,
  accessibilityLabel,
  onPress,
}: HomeEmptyProps) {
  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      pressScale={0.98}
      onPress={onPress}
      style={[styles.empty, { backgroundColor: background }]}>
      {icon}
      <Text style={[styles.emptyText, { color }]}>{text}</Text>
      <ChevronRight size={18} color={color} strokeWidth={2.25} />
    </AnimatedPressable>
  );
}

/** Alta come la scheda: lo scheletro e la riga vuota non fanno saltare la home. */
export const HOME_CARD_HEIGHT = 74;

const styles = StyleSheet.create({
  section: {
    gap: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  heading: {
    fontFamily: Fonts.semibold,
    fontSize: 15,
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    minHeight: 28,
  },
  linkText: {
    fontFamily: Fonts.semibold,
    fontSize: 14,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: HOME_CARD_HEIGHT,
    paddingVertical: 12,
    paddingLeft: 14,
    paddingRight: 12,
    borderRadius: 20,
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  body: {
    flex: 1,
    gap: 6,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pill: {
    flexShrink: 0,
    maxWidth: '70%',
    height: 24,
    paddingHorizontal: 10,
    borderRadius: 12,
    justifyContent: 'center',
  },
  pillText: {
    fontFamily: Fonts.bold,
    fontSize: 12,
  },
  place: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
  },
  placeText: {
    flexShrink: 1,
    fontFamily: Fonts.medium,
    fontSize: 12,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    letterSpacing: -0.1,
  },
  arrow: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 52,
    paddingHorizontal: 16,
    borderRadius: 18,
  },
  emptyText: {
    flex: 1,
    fontFamily: Fonts.semibold,
    fontSize: 14,
  },
});
