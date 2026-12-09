import { ArrowRight, CalendarDays, ChevronRight, Clock } from 'lucide-react-native';
import { Skeleton } from 'panelui-native/components/skeleton';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';

import { InlineError } from '@/components/inline-error';
import { fetchNextEvent } from '@/data/events';
import type { CampusEvent } from '@/data/types';
import { useAsync } from '@/hooks/use-async';
import { useRefreshOnFocus } from '@/hooks/use-refresh-on-focus';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { placeLabel } from '@/utils/event-form';
import { eventWhen, startsIn } from '@/utils/event-time';

type NextEventProps = {
  campusId: string;
  /** Apre la pagina Eventi (sia dalla scheda sia da "All events"). */
  onOpenEvents: () => void;
};

/**
 * Nella home, tra la mappa e le scorciatoie: il prossimo evento del campus in una scheda indaco
 * che si nota subito, con l'etichetta gialla del giorno e quanto manca. Senza eventi resta una
 * riga tenue che porta comunque alla pagina Eventi (da lì se ne può proporre uno).
 */
export function NextEvent({ campusId, onOpenEvents }: NextEventProps) {
  const next = useAsync(() => fetchNextEvent(campusId), [campusId]);
  const theme = useTheme();
  useRefreshOnFocus(next.retry);

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={[styles.heading, { color: theme.text }]}>
          Next on campus
        </Text>
        <AnimatedPressable
          accessibilityRole="button"
          accessibilityLabel="All events"
          hitSlop={8}
          pressScale={0.96}
          onPress={onOpenEvents}
          style={styles.all}>
          <Text style={[styles.allText, { color: theme.primary }]}>All events</Text>
          <ChevronRight size={16} color={theme.primary} strokeWidth={2.25} />
        </AnimatedPressable>
      </View>

      {next.status === 'loading' ? (
        <Skeleton className="h-36 rounded-3xl" label="Loading the next event" />
      ) : next.status === 'error' ? (
        <InlineError message="Couldn’t load the events." onRetry={next.retry} />
      ) : next.data ? (
        <EventHighlight event={next.data} onPress={onOpenEvents} />
      ) : (
        <NoEvents onPress={onOpenEvents} />
      )}
    </View>
  );
}

function EventHighlight({ event, onPress }: { event: CampusEvent; onPress: () => void }) {
  const theme = useTheme();
  const dark = useColorScheme() === 'dark';
  const now = new Date();
  const when = eventWhen(event, now);
  const countdown = startsIn(event, now);
  const place = placeLabel(event);
  const dot =
    (dark ? event.building?.colorDark : event.building?.colorLight) ?? theme.eventHighlightMuted;

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={`${event.title}, ${when}, ${place}`}
      accessibilityHint="Opens all the events"
      pressScale={0.98}
      onPress={onPress}
      style={[
        styles.card,
        { backgroundColor: theme.eventHighlight, shadowColor: theme.eventHighlightShadow },
      ]}>
      <View style={styles.row}>
        <View style={[styles.pill, { backgroundColor: theme.eventPill }]}>
          <Text numberOfLines={1} style={[styles.pillText, { color: theme.onEventPill }]}>
            {when}
          </Text>
        </View>
        {countdown ? (
          <View style={styles.countdown}>
            <Clock size={14} color={theme.eventPill} strokeWidth={2.25} />
            <Text style={[styles.countdownText, { color: theme.eventPill }]}>{countdown}</Text>
          </View>
        ) : null}
      </View>

      <Text numberOfLines={1} style={[styles.title, { color: theme.onEventHighlight }]}>
        {event.title}
      </Text>

      <View style={styles.row}>
        <View style={styles.place}>
          <View
            style={[styles.dot, { backgroundColor: dot, borderColor: theme.onEventHighlight }]}
          />
          <Text numberOfLines={1} style={[styles.placeText, { color: theme.eventHighlightMuted }]}>
            {place}
          </Text>
        </View>
        <View style={[styles.arrow, { backgroundColor: theme.eventPill }]}>
          <ArrowRight size={18} color={theme.onEventPill} strokeWidth={2.5} />
        </View>
      </View>
    </AnimatedPressable>
  );
}

function NoEvents({ onPress }: { onPress: () => void }) {
  const theme = useTheme();
  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel="No events coming up. See the events page"
      pressScale={0.98}
      onPress={onPress}
      style={[styles.empty, { backgroundColor: theme.tonal }]}>
      <CalendarDays size={20} color={theme.primary} strokeWidth={2} />
      <Text style={[styles.emptyText, { color: theme.text }]}>No events coming up</Text>
      <ChevronRight size={18} color={theme.primary} strokeWidth={2.25} />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 8,
    marginBottom: 4,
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
  all: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    minHeight: 32,
  },
  allText: {
    fontFamily: Fonts.semibold,
    fontSize: 14,
  },
  card: {
    gap: 10,
    padding: 16,
    borderRadius: 24,
    // Ombra leggera: quella di prima copriva le scorciatoie subito sotto.
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  pill: {
    flexShrink: 1,
    height: 28,
    paddingHorizontal: 12,
    borderRadius: 14,
    justifyContent: 'center',
  },
  pillText: {
    fontFamily: Fonts.semibold,
    fontSize: 13,
  },
  countdown: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  countdownText: {
    fontFamily: Fonts.semibold,
    fontSize: 12,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 21,
    letterSpacing: -0.2,
  },
  place: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
  placeText: {
    flexShrink: 1,
    fontFamily: Fonts.medium,
    fontSize: 15,
  },
  arrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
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
