import { Clock } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import type { ReactNode } from 'react';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';

import type { CampusEvent } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { placeLabel } from '@/utils/event-form';
import type { EventDay } from '@/utils/event-time';
import { eventWhen, formatTime } from '@/utils/event-time';

type EventDaySectionProps = {
  day: EventDay<CampusEvent>;
  /** Tocca un evento: apre la sua pagina. */
  onOpenEvent: (eventId: string) => void;
};

/** Un giorno dell'agenda: il titolo ("Today", "Wednesday"…) e una card con i suoi eventi. */
export function EventDaySection({ day, onOpenEvent }: EventDaySectionProps) {
  const theme = useTheme();
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.dayTitle, { color: theme.textSecondary }]}>
        {day.title}
        <Text style={styles.dayDate}>{`  ${day.date}`}</Text>
      </Text>
      <View style={[styles.card, { backgroundColor: theme.eventCard }]}>
        {day.events.map((event, index) => (
          <EventRow
            key={event.id}
            event={event}
            last={index === day.events.length - 1}
            onOpenEvent={onOpenEvent}
          />
        ))}
      </View>
    </View>
  );
}

type EventRowProps = {
  event: CampusEvent;
  last: boolean;
  onOpenEvent: (eventId: string) => void;
};

function EventRow({ event, last, onOpenEvent }: EventRowProps) {
  const theme = useTheme();
  const start = new Date(event.startsAt);
  const end = event.endsAt ? new Date(event.endsAt) : null;
  const place = placeLabel(event);

  const content = (
    <>
      <View style={styles.times}>
        <Text style={[styles.start, { color: theme.text }]}>{formatTime(start)}</Text>
        {end ? (
          <Text style={[styles.end, { color: theme.textSecondary }]}>{formatTime(end)}</Text>
        ) : null}
      </View>
      <View style={[styles.rule, { backgroundColor: theme.eventDivider }]} />
      <View style={styles.body}>
        <Text style={[styles.title, { color: theme.text }]}>{event.title}</Text>
        <View style={styles.meta}>
          <PlaceDot event={event} />
          <Text numberOfLines={1} style={[styles.place, { color: theme.textSecondary }]}>
            {place}
          </Text>
        </View>
      </View>
    </>
  );

  const rowStyle = [styles.row, { borderBottomColor: last ? 'transparent' : theme.eventDivider }];

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={`${event.title}, ${timesLabel(start, end)}, ${place}`}
      accessibilityHint="Opens the event"
      pressScale={0.98}
      onPress={() => onOpenEvent(event.id)}
      style={rowStyle}>
      {content}
    </AnimatedPressable>
  );
}

function timesLabel(start: Date, end: Date | null): string {
  return end ? `from ${formatTime(start)} to ${formatTime(end)}` : `at ${formatTime(start)}`;
}

/** Il pallino nel colore del pin dell'edificio (grigio se l'evento è per tutto il campus). */
function PlaceDot({ event }: { event: CampusEvent }) {
  const theme = useTheme();
  const dark = useColorScheme() === 'dark';
  const color =
    (dark ? event.building?.colorDark : event.building?.colorLight) ?? theme.textSecondary;
  return <View style={[styles.dot, { backgroundColor: color }]} />;
}

type ProposalsSectionProps = {
  proposals: CampusEvent[];
  /** Tocca una proposta: apre la sua pagina (la vede solo chi l'ha proposta). */
  onOpenEvent: (eventId: string) => void;
};

/** "Your proposals": le proposte di chi guarda, in attesa che un moderatore le approvi. */
export function ProposalsSection({ proposals, onOpenEvent }: ProposalsSectionProps) {
  const theme = useTheme();
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.dayTitle, { color: theme.textSecondary }]}>
        Your proposals
      </Text>
      {proposals.map((event) => (
        <ProposalCard key={event.id} event={event} onPress={() => onOpenEvent(event.id)} />
      ))}
    </View>
  );
}

function ProposalCard({ event, onPress }: { event: CampusEvent; onPress: () => void }) {
  const theme = useTheme();
  const when = eventWhen(event, new Date());
  const place = placeLabel(event);

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={`${event.title}, waiting for review, ${when}, ${place}`}
      accessibilityHint="Opens the event"
      pressScale={0.98}
      onPress={onPress}
      style={[styles.proposal, { backgroundColor: theme.eventCard }]}>
      <Badge>
        <Clock size={14} color={theme.onEventPending} strokeWidth={2.25} />
        <Text style={[styles.badgeText, { color: theme.onEventPending }]}>Waiting for review</Text>
      </Badge>
      <Text style={[styles.title, { color: theme.text }]}>{event.title}</Text>
      <View style={styles.meta}>
        <PlaceDot event={event} />
        <Text numberOfLines={1} style={[styles.place, { color: theme.textSecondary }]}>
          {`${when} · ${place}`}
        </Text>
      </View>
      <Text
        style={[styles.note, { color: theme.textSecondary, borderTopColor: theme.eventDivider }]}>
        Only you can see it until a moderator approves it.
      </Text>
    </AnimatedPressable>
  );
}

function Badge({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return <View style={[styles.badge, { backgroundColor: theme.eventPending }]}>{children}</View>;
}

const styles = StyleSheet.create({
  section: {
    gap: 8,
  },
  dayTitle: {
    fontFamily: Fonts.semibold,
    fontSize: 12,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    paddingHorizontal: 4,
  },
  dayDate: {
    fontFamily: Fonts.regular,
    letterSpacing: 0,
    textTransform: 'none',
  },
  card: {
    borderRadius: 20,
    paddingHorizontal: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  times: {
    width: 48,
  },
  start: {
    fontFamily: Fonts.bold,
    fontSize: 15,
  },
  end: {
    fontFamily: Fonts.regular,
    fontSize: 12,
  },
  rule: {
    width: 1,
    alignSelf: 'stretch',
  },
  body: {
    flex: 1,
    gap: 6,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    lineHeight: 20,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  place: {
    flex: 1,
    fontFamily: Fonts.regular,
    fontSize: 12,
  },
  proposal: {
    gap: 8,
    padding: 14,
    borderRadius: 20,
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 26,
    paddingLeft: 9,
    paddingRight: 11,
    borderRadius: 13,
  },
  badgeText: {
    fontFamily: Fonts.semibold,
    fontSize: 12,
  },
  note: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
