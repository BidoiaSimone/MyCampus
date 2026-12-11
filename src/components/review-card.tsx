import { ChevronRight, Info } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import type { ReactNode } from 'react';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';

import type { EventBuilding } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';

export type ReviewCardProps = {
  /** Il quadrato con l'icona, a sinistra del titolo. */
  icon: ReactNode;
  /** Il quadrato è giallo pieno (luoghi) o giallo tenue (eventi). */
  soft?: boolean;
  title: string;
  /** 'Added by Team MyCampus · today', 'Proposed by Giulia · 2 h ago'. */
  byline: string;
  /** L'etichetta gialla: il tipo di luogo, o giorno e orario dell'evento. */
  pill: string;
  building: EventBuilding | null;
  where: string;
  description: string | null;
  /** Un avviso breve (es. "l'hai inserito tu, serve un altro moderatore"). */
  note?: string;
  /** Apre la schermata di revisione, dove si approva o si rifiuta. */
  onPress: () => void;
};

/**
 * Una proposta nella lista "To review": il riassunto per riconoscerla e, in fondo, "Tap to
 * review". Toccandola si apre la schermata modale con tutte le informazioni, da cui si approva
 * o si rifiuta.
 */
export function ReviewCard(props: ReviewCardProps) {
  const theme = useTheme();

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={`${props.title}, ${props.pill}, ${props.where}`}
      accessibilityHint="Opens the review, where you approve or reject it"
      pressScale={0.98}
      onPress={props.onPress}
      style={[styles.card, { backgroundColor: theme.eventCard }]}>
      <View style={styles.head}>
        <View
          style={[
            styles.tile,
            { backgroundColor: props.soft ? theme.eventPending : theme.accent },
          ]}>
          {props.icon}
        </View>
        <View style={styles.headTexts}>
          <Text style={[styles.title, { color: theme.text }]}>{props.title}</Text>
          <Text style={[styles.byline, { color: theme.textSecondary }]}>{props.byline}</Text>
        </View>
      </View>

      <View style={styles.pills}>
        <View style={[styles.pill, { backgroundColor: theme.eventPill }]}>
          <Text style={[styles.pillText, { color: theme.onEventPill }]}>{props.pill}</Text>
        </View>
        <View style={[styles.pill, styles.wherePill, { backgroundColor: theme.tonal }]}>
          <BuildingDot building={props.building} />
          <Text numberOfLines={1} style={[styles.whereText, { color: theme.text }]}>
            {props.where}
          </Text>
        </View>
      </View>

      {props.description ? (
        <Text numberOfLines={2} style={[styles.description, { color: theme.textSecondary }]}>
          {props.description}
        </Text>
      ) : null}

      {props.note ? (
        <View style={[styles.note, { backgroundColor: theme.eventPending }]}>
          <Info size={16} color={theme.onEventPending} strokeWidth={2} />
          <Text style={[styles.noteText, { color: theme.onEventPending }]}>{props.note}</Text>
        </View>
      ) : null}

      <View style={[styles.footer, { borderTopColor: theme.eventDivider }]}>
        <Text style={[styles.footerText, { color: theme.primary }]}>Tap to review</Text>
        <ChevronRight size={18} color={theme.primary} strokeWidth={2.25} />
      </View>
    </AnimatedPressable>
  );
}

/** Il pallino nel colore del pin dell'edificio. */
export function BuildingDot({ building }: { building: EventBuilding | null }) {
  const theme = useTheme();
  const dark = useColorScheme() === 'dark';
  const color = (dark ? building?.colorDark : building?.colorLight) ?? theme.textSecondary;
  return <View style={[styles.dot, { backgroundColor: color }]} />;
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    paddingTop: 16,
    paddingHorizontal: 16,
    borderRadius: 22,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tile: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headTexts: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 17,
    lineHeight: 22,
  },
  byline: {
    fontFamily: Fonts.regular,
    fontSize: 12,
  },
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    height: 28,
    paddingHorizontal: 11,
    borderRadius: 14,
    justifyContent: 'center',
  },
  pillText: {
    fontFamily: Fonts.semibold,
    fontSize: 12,
  },
  wherePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    maxWidth: '100%',
  },
  whereText: {
    flexShrink: 1,
    fontFamily: Fonts.semibold,
    fontSize: 12,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  description: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 21,
  },
  note: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    borderRadius: 14,
  },
  noteText: {
    flex: 1,
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 48,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  footerText: {
    fontFamily: Fonts.bold,
    fontSize: 14,
  },
});
