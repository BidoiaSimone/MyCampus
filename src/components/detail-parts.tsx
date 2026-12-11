import { router } from 'expo-router';
import { Building2, ChevronLeft, ChevronRight, Map as MapIcon, Trash2 } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EVENTS_SHEET_OVERLAP } from '@/components/events-hero';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';

/**
 * I pezzi comuni alla pagina di un evento e a quella di una news: il blocco indaco in alto,
 * la card "When / Where" con i bottoni per andare al luogo e la card col testo.
 */

type DetailHeroProps = {
  /** La riga accanto al tasto indietro, es. 'Event · Campus scientifico'. */
  overline: ReactNode;
  children?: ReactNode;
};

export function DetailHero({ overline, children }: DetailHeroProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.hero,
        { paddingTop: insets.top + 4, paddingBottom: EVENTS_SHEET_OVERLAP + 20 },
      ]}>
      <View style={styles.bar}>
        <AnimatedPressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={6}
          pressScale={0.9}
          onPress={() => router.back()}
          style={[styles.round, { backgroundColor: theme.heroButton }]}>
          <ChevronLeft size={22} color={theme.onEventHero} strokeWidth={2} />
        </AnimatedPressable>
        {typeof overline === 'string' ? (
          <Text numberOfLines={1} style={[styles.overline, { color: theme.eventHeroMuted }]}>
            {overline}
          </Text>
        ) : (
          overline
        )}
      </View>
      {children}
    </View>
  );
}

/** Il titolo giallo del blocco indaco. */
export function DetailTitle({ children }: { children: string }) {
  const theme = useTheme();
  return (
    <Text accessibilityRole="header" style={[styles.title, { color: theme.eventHeroTitle }]}>
      {children}
    </Text>
  );
}

/** La parte chiara sotto il blocco indaco, che gli sale sopra con gli angoli tondi. */
export function DetailSheet({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={[styles.sheet, { backgroundColor: theme.eventSheet }]}>{children}</View>
  );
}

export function InfoCard({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return <View style={[styles.card, { backgroundColor: theme.eventCard }]}>{children}</View>;
}

type InfoRowProps = {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  note?: string | null;
  /** La riga sopra ha la linea sotto; l'ultima no. */
  divider?: boolean;
  /** Se c'è, la riga si tocca (con la freccia a destra): es. il piano di un luogo lo apre. */
  onPress?: () => void;
  /** Per i lettori di schermo, con `onPress`: cosa succede toccando, es. 'Opens the floor'. */
  accessibilityHint?: string;
};

/** Una riga della card: l'icona nel riquadro tenue, 'WHEN' / 'WHERE', il valore e una nota. */
export function InfoRow({
  icon,
  label,
  value,
  note,
  divider,
  onPress,
  accessibilityHint,
}: InfoRowProps) {
  const theme = useTheme();
  const rowStyle = [
    styles.row,
    divider ? [styles.divider, { borderBottomColor: theme.eventDivider }] : null,
  ];
  const content = (
    <>
      <View style={[styles.tile, { backgroundColor: theme.tonal }]}>{icon}</View>
      <View style={styles.rowTexts}>
        <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text>
        {typeof value === 'string' ? (
          <Text style={[styles.value, { color: theme.text }]}>{value}</Text>
        ) : (
          value
        )}
        {note ? <Text style={[styles.note, { color: theme.textSecondary }]}>{note}</Text> : null}
      </View>
      {onPress ? <ChevronRight size={20} color={theme.primary} strokeWidth={2} /> : null}
    </>
  );

  if (!onPress) return <View style={rowStyle}>{content}</View>;
  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityHint={accessibilityHint}
      pressScale={0.98}
      onPress={onPress}
      style={rowStyle}>
      {content}
    </AnimatedPressable>
  );
}

/** Il nome dell'edificio col pallino del suo colore, come valore della riga "Where". */
export function PlaceValue({ name, dot }: { name: string; dot: string | null }) {
  const theme = useTheme();
  return (
    <View style={styles.placeValue}>
      {dot ? <View style={[styles.dot, { backgroundColor: dot }]} /> : null}
      <Text style={[styles.value, { color: theme.text }]}>{name}</Text>
    </View>
  );
}

type PlaceButtonsProps = {
  /** L'edificio da aprire; `null`: c'è solo "Show on map". */
  building: { id: string; name: string } | null;
};

/** Sotto "Where": l'edificio (la sua pagina) e la mappa del campus. */
export function PlaceButtons({ building }: PlaceButtonsProps) {
  const theme = useTheme();
  return (
    <View style={styles.buttons}>
      {building ? (
        <AnimatedPressable
          accessibilityRole="button"
          accessibilityLabel={`Open ${building.name}`}
          pressScale={0.97}
          onPress={() => router.push({ pathname: '/building/[id]', params: { id: building.id } })}
          style={[styles.button, { backgroundColor: theme.primary }]}>
          <Building2 size={18} color={theme.onPrimary} strokeWidth={2} />
          <Text numberOfLines={1} style={[styles.buttonText, { color: theme.onPrimary }]}>
            {`Open ${building.name}`}
          </Text>
        </AnimatedPressable>
      ) : null}
      <AnimatedPressable
        accessibilityRole="button"
        accessibilityLabel="Show on map"
        pressScale={0.97}
        onPress={() => router.push('/map')}
        style={[styles.button, { backgroundColor: theme.tonal }]}>
        <MapIcon size={18} color={theme.primary} strokeWidth={2} />
        <Text numberOfLines={1} style={[styles.buttonText, { color: theme.primary }]}>
          Show on map
        </Text>
      </AnimatedPressable>
    </View>
  );
}

/** La card col testo: 'ABOUT' / 'DETAILS' e i paragrafi. */
export function TextCard({ title, text }: { title: string; text: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.textCard, { backgroundColor: theme.eventCard }]}>
      <Text accessibilityRole="header" style={[styles.label, { color: theme.textSecondary }]}>
        {title}
      </Text>
      <Text selectable style={[styles.body, { color: theme.text }]}>
        {text}
      </Text>
    </View>
  );
}

type DeleteButtonProps = {
  kind: 'event' | 'news';
  id: string;
  title: string;
};

/**
 * In fondo alla pagina, solo per moderatori e admin: il bottone rosso pieno (come il sign out)
 * che apre la conferma per cancellare.
 */
export function DeleteButton({ kind, id, title }: DeleteButtonProps) {
  const theme = useTheme();
  const label = kind === 'news' ? 'Delete news' : 'Delete event';
  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint="Asks for confirmation, then removes it for everyone"
      pressScale={0.97}
      onPress={() => router.push({ pathname: '/delete', params: { kind, id, title } })}
      style={[styles.delete, { backgroundColor: theme.dangerFill }]}>
      <Trash2 size={18} color={theme.onDangerFill} strokeWidth={2.25} />
      <Text style={[styles.buttonText, { color: theme.onDangerFill }]}>{label}</Text>
    </AnimatedPressable>
  );
}

export const detailStyles = StyleSheet.create({
  content: {
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  footnote: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    paddingHorizontal: 4,
    paddingTop: 2,
  },
});

const styles = StyleSheet.create({
  hero: {
    gap: 18,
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
  overline: {
    flex: 1,
    fontFamily: Fonts.semibold,
    fontSize: 13,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.4,
  },
  sheet: {
    flex: 1,
    marginTop: -EVENTS_SHEET_OVERLAP,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
  card: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 2,
    borderRadius: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
  },
  divider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tile: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTexts: {
    flex: 1,
    gap: 2,
  },
  label: {
    fontFamily: Fonts.semibold,
    fontSize: 11,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  value: {
    fontFamily: Fonts.bold,
    fontSize: 15,
  },
  note: {
    fontFamily: Fonts.regular,
    fontSize: 13,
  },
  placeValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  buttons: {
    flexDirection: 'row',
    gap: 8,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 46,
    paddingHorizontal: 12,
    borderRadius: 23,
  },
  buttonText: {
    flexShrink: 1,
    fontFamily: Fonts.bold,
    fontSize: 14,
  },
  delete: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    marginTop: 8,
    borderRadius: 24,
  },
  textCard: {
    gap: 10,
    padding: 16,
    borderRadius: 20,
  },
  body: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    lineHeight: 23,
  },
});
