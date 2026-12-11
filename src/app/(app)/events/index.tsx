import { router } from 'expo-router';
import { CalendarPlus, Plus } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AsyncView } from '@/components/async-view';
import { EventDaySection, ProposalsSection } from '@/components/event-agenda';
import { EVENTS_SHEET_OVERLAP, EventsHero } from '@/components/events-hero';
import { fetchCampuses } from '@/data/campuses';
import { fetchMyProposals, fetchUpcomingEvents } from '@/data/events';
import type { CampusEvent } from '@/data/types';
import { useAsync } from '@/hooks/use-async';
import { useProfile } from '@/hooks/use-profile';
import { useRefreshOnFocus } from '@/hooks/use-refresh-on-focus';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { groupByDay, isInWeek, upcomingWeeks, type EventWeek } from '@/utils/event-time';

/** Quante settimane mostra lo slider, compresa quella di oggi; dopo c'è "Later". */
const WEEKS_SHOWN = 8;
const LATER = 'later';

/**
 * Pagina Eventi: in alto il blocco indaco con il titolo giallo e lo slider delle settimane;
 * sotto, le proprie proposte in attesa e gli eventi della settimana scelta, divisi per giorno.
 * Il bottone giallo "New event" lo vedono tutti: un evento proposto diventa pubblico quando un
 * moderatore lo approva (quelli dei moderatori escono subito). Toccando un evento si apre la
 * sua pagina.
 */
export default function EventsScreen() {
  const theme = useTheme();
  const { profile } = useProfile();
  const campusId = profile?.campus_id ?? '';
  const campuses = useAsync(fetchCampuses, []);
  const campusName = campuses.data?.find((campus) => campus.id === campusId)?.name;

  const events = useAsync(
    () => (campusId ? fetchUpcomingEvents(campusId) : Promise.resolve([])),
    [campusId],
  );
  const proposals = useAsync(
    () => (campusId ? fetchMyProposals(campusId) : Promise.resolve([])),
    [campusId],
  );
  useRefreshOnFocus(events.retry);
  useRefreshOnFocus(proposals.retry);

  const now = new Date();
  const weeks = upcomingWeeks(now, WEEKS_SHOWN);
  const [selected, setSelected] = useState(weeks[0].key);

  return (
    <View style={[styles.screen, { backgroundColor: theme.eventHero }]}>
      <EventsHero overline={campusName} title="Events" onBack={() => router.back()}>
        <WeekSlider
          weeks={weeks}
          events={events.data}
          selected={selected}
          onSelect={setSelected}
          now={now}
        />
      </EventsHero>

      <View style={[styles.sheet, { backgroundColor: theme.eventSheet }]}>
        {campusId ? (
          <AsyncView {...events}>
            {(items) => (
              <Agenda
                events={eventsOfWeek(items, weeks, selected, now)}
                // Se le proposte non si caricano, l'agenda si vede lo stesso.
                proposals={proposals.data ?? []}
                emptyText={
                  selected === LATER
                    ? 'Nothing planned further ahead'
                    : `Nothing planned ${selected === weeks[0].key ? 'this week' : 'that week'}`
                }
              />
            )}
          </AsyncView>
        ) : (
          <Text style={[styles.empty, styles.noCampus, { color: theme.textSecondary }]}>
            Choose your campus in the profile to see its events.
          </Text>
        )}
      </View>

      {campusId ? <NewEventButton /> : null}
    </View>
  );
}

/** Gli eventi della settimana scelta; "Later" raccoglie quelli dopo l'ultima dello slider. */
function eventsOfWeek(
  events: CampusEvent[],
  weeks: EventWeek[],
  selected: string,
  now: Date,
): CampusEvent[] {
  if (selected === LATER) {
    const last = weeks[weeks.length - 1];
    return events.filter((event) => new Date(event.startsAt) >= last.end);
  }
  const week = weeks.find((item) => item.key === selected) ?? weeks[0];
  return events.filter((event) => isInWeek(event, week, now));
}

type WeekSliderProps = {
  weeks: EventWeek[];
  /** `undefined` mentre gli eventi si caricano: le settimane ci sono, i numeri no. */
  events: CampusEvent[] | undefined;
  selected: string;
  onSelect: (key: string) => void;
  now: Date;
};

/** Le settimane una accanto all'altra, da scorrere: quella scelta è gialla, col numero di eventi. */
function WeekSlider({ weeks, events, selected, onSelect, now }: WeekSliderProps) {
  const theme = useTheme();
  const options = [
    ...weeks.map((week) => ({ key: week.key, label: week.label })),
    { key: LATER, label: 'Later' },
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      contentContainerStyle={styles.weeks}>
      {options.map((option) => {
        const active = option.key === selected;
        const count = events ? eventsOfWeek(events, weeks, option.key, now).length : 0;
        return (
          <AnimatedPressable
            key={option.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${option.label}, ${count === 1 ? '1 event' : `${count} events`}`}
            pressScale={0.96}
            onPress={() => onSelect(option.key)}
            style={[
              styles.week,
              { backgroundColor: active ? theme.eventChipActive : theme.eventChip },
            ]}>
            <Text
              style={[
                styles.weekText,
                { color: active ? theme.onEventChipActive : theme.onEventChip },
              ]}>
              {option.label}
            </Text>
            {count > 0 ? (
              <View
                style={[
                  styles.count,
                  { backgroundColor: active ? theme.eventHero : theme.eventChipActive },
                ]}>
                <Text
                  style={[
                    styles.countText,
                    { color: active ? theme.onEventHero : theme.onEventChipActive },
                  ]}>
                  {count}
                </Text>
              </View>
            ) : null}
          </AnimatedPressable>
        );
      })}
    </ScrollView>
  );
}

type AgendaProps = {
  events: CampusEvent[];
  proposals: CampusEvent[];
  emptyText: string;
};

function Agenda({ events, proposals, emptyText }: AgendaProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const days = groupByDay(events, new Date());
  const open = (eventId: string) =>
    router.push({ pathname: '/events/[id]', params: { id: eventId } });

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 96 }]}>
      {proposals.length > 0 ? <ProposalsSection proposals={proposals} onOpenEvent={open} /> : null}
      {days.map((day) => (
        <EventDaySection key={day.key} day={day} onOpenEvent={open} />
      ))}
      {days.length === 0 ? (
        <View style={styles.nothing}>
          <CalendarPlus size={28} color={theme.textSecondary} strokeWidth={1.75} />
          <Text style={[styles.nothingTitle, { color: theme.text }]}>{emptyText}</Text>
          <Text style={[styles.empty, { color: theme.textSecondary }]}>
            Know of one? Propose it with “New event”.
          </Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

function NewEventButton() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel="New event"
      accessibilityHint="Create an event for your campus"
      pressScale={0.95}
      onPress={() => router.push('/events/new')}
      style={[
        styles.fab,
        {
          bottom: insets.bottom + 16,
          backgroundColor: theme.eventFab,
          shadowColor: theme.eventFabShadow,
        },
      ]}>
      <Plus size={22} color={theme.onEventFab} strokeWidth={2.5} />
      <Text style={[styles.fabText, { color: theme.onEventFab }]}>New event</Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  weeks: {
    gap: 8,
    paddingHorizontal: 16,
  },
  week: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  weekText: {
    fontFamily: Fonts.semibold,
    fontSize: 14,
  },
  count: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontFamily: Fonts.bold,
    fontSize: 12,
  },
  sheet: {
    flex: 1,
    marginTop: -EVENTS_SHEET_OVERLAP,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
  content: {
    gap: 22,
    paddingHorizontal: 16,
    paddingTop: 22,
  },
  nothing: {
    alignItems: 'center',
    gap: 8,
    paddingTop: 32,
    paddingHorizontal: 24,
  },
  nothingTitle: {
    fontFamily: Fonts.semibold,
    fontSize: 16,
    textAlign: 'center',
  },
  empty: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    padding: 24,
    paddingTop: 0,
  },
  noCampus: {
    paddingTop: 32,
  },
  fab: {
    position: 'absolute',
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 56,
    paddingLeft: 18,
    paddingRight: 22,
    borderRadius: 28,
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  fabText: {
    fontFamily: Fonts.bold,
    fontSize: 15,
  },
});
