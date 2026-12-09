import { router } from 'expo-router';
import { CalendarDays, Check, MapPin } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AsyncView } from '@/components/async-view';
import { CategoryIcon } from '@/components/category-icon';
import { EVENTS_SHEET_OVERLAP, EventsHero } from '@/components/events-hero';
import { ReviewCard } from '@/components/review-card';
import {
  approveEvent,
  approvePlace,
  fetchPendingEvents,
  fetchPendingPlaces,
  rejectEvent,
  rejectPlace,
  undoApproveEvent,
  undoApprovePlace,
} from '@/data/review';
import type { ReviewEvent, ReviewPlace } from '@/data/types';
import { useAsync } from '@/hooks/use-async';
import { useProfile } from '@/hooks/use-profile';
import { useRefreshOnFocus } from '@/hooks/use-refresh-on-focus';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { placeLabel } from '@/utils/event-form';
import { eventWhen, timeAgo } from '@/utils/event-time';
import { formatFloor } from '@/utils/format-floor';

type Tab = 'events' | 'places';

/**
 * "To review", solo per moderatori e admin (la rotta è protetta in (app)/_layout.tsx).
 * Opzione V1: nel blocco indaco le schede Events | Places col numero di quelli in attesa;
 * sotto, una card per ogni proposta con Reject e Approve, senza aprire nient'altro.
 */
export default function ReviewScreen() {
  const theme = useTheme();
  const { profile } = useProfile();
  const campusId = profile?.campus_id ?? '';

  const queue = useAsync(async () => {
    if (!campusId) return { places: [], events: [] };
    const [places, events] = await Promise.all([
      fetchPendingPlaces(campusId),
      fetchPendingEvents(campusId),
    ]);
    return { places, events };
  }, [campusId]);
  useRefreshOnFocus(queue.retry);

  // Gli id già approvati o rifiutati da qui: escono dai conteggi delle schede.
  const [handled, setHandled] = useState<ReadonlySet<string>>(new Set());
  const [chosen, setChosen] = useState<Tab>();

  const places = queue.data?.places ?? [];
  const events = queue.data?.events ?? [];
  const waiting = (items: { id: string }[]) => items.filter((item) => !handled.has(item.id)).length;
  // Si apre sui luoghi, se ce ne sono: sono quelli che chiedono di uscire a controllare.
  const tab: Tab = chosen ?? (places.length > 0 || events.length === 0 ? 'places' : 'events');

  function track(id: string, pending: boolean) {
    setHandled((current) => {
      const next = new Set(current);
      if (pending) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.eventHero }]}>
      <EventsHero overline="Moderators only" title="To review" onBack={() => router.back()}>
        <View
          accessibilityRole="tablist"
          style={[styles.tabs, { backgroundColor: theme.eventChip }]}>
          <TabButton
            label="Events"
            count={queue.data ? waiting(events) : undefined}
            selected={tab === 'events'}
            onPress={() => setChosen('events')}
          />
          <TabButton
            label="Places"
            count={queue.data ? waiting(places) : undefined}
            selected={tab === 'places'}
            onPress={() => setChosen('places')}
          />
        </View>
      </EventsHero>

      <View style={[styles.sheet, { backgroundColor: theme.eventSheet }]}>
        {campusId ? (
          <AsyncView {...queue}>
            {() => (
              <List
                tab={tab}
                places={places}
                events={events}
                allDone={waiting(tab === 'places' ? places : events) === 0}
                onChange={track}
              />
            )}
          </AsyncView>
        ) : (
          <Text style={[styles.message, { color: theme.textSecondary }]}>
            Choose your campus in the profile to review its places and events.
          </Text>
        )}
      </View>
    </View>
  );
}

type TabButtonProps = {
  label: string;
  /** `undefined` mentre si carica. */
  count: number | undefined;
  selected: boolean;
  onPress: () => void;
};

function TabButton({ label, count, selected, onPress }: TabButtonProps) {
  const theme = useTheme();
  return (
    <AnimatedPressable
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      accessibilityLabel={count === undefined ? label : `${label}, ${count} waiting`}
      pressScale={0.97}
      onPress={onPress}
      style={[styles.tab, { backgroundColor: selected ? theme.eventChipActive : 'transparent' }]}>
      <Text
        style={[styles.tabText, { color: selected ? theme.onEventChipActive : theme.onEventChip }]}>
        {label}
      </Text>
      {count !== undefined ? (
        <View
          style={[
            styles.tabCount,
            { backgroundColor: selected ? theme.eventHero : theme.eventChip },
          ]}>
          <Text style={[styles.tabCountText, { color: theme.onEventHero }]}>{count}</Text>
        </View>
      ) : null}
    </AnimatedPressable>
  );
}

type ListProps = {
  tab: Tab;
  places: ReviewPlace[];
  events: ReviewEvent[];
  allDone: boolean;
  onChange: (id: string, pending: boolean) => void;
};

function List({ tab, places, events, allDone, onChange }: ListProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const now = new Date();

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
      {tab === 'places' ? (
        <>
          {places.length > 0 ? (
            <View style={styles.hint}>
              <MapPin size={16} color={theme.primary} strokeWidth={2} />
              <Text style={[styles.hintText, { color: theme.textSecondary }]}>
                Go and check each place on site before you approve it.
              </Text>
            </View>
          ) : null}
          {places.map((place) => (
            <ReviewCard
              key={place.id}
              what="place"
              icon={<CategoryIcon name={place.category?.icon} color={theme.onAccent} />}
              title={place.name}
              byline={`${
                place.enteredByMe ? 'Added by you' : `Added by ${place.enteredBy ?? 'the team'}`
              } · ${timeAgo(new Date(place.createdAt), now)}`}
              pill={place.category?.label ?? 'Place'}
              building={place.building}
              where={[place.building.name, formatFloor(place.floor), place.roomCode]
                .filter(Boolean)
                .join(' · ')}
              description={place.description}
              blockedNote={
                place.enteredByMe
                  ? 'You added this place, so another moderator has to check it.'
                  : undefined
              }
              approvedText="Approved · now verified for everyone"
              approve={() => approvePlace(place.id)}
              reject={() => rejectPlace(place.id)}
              undoApprove={() => undoApprovePlace(place.id)}
              onChange={(pending) => onChange(place.id, pending)}
            />
          ))}
        </>
      ) : (
        events.map((event) => (
          <ReviewCard
            key={event.id}
            what="event"
            soft
            icon={<CalendarDays size={21} color={theme.onEventPending} strokeWidth={1.75} />}
            title={event.title}
            byline={`Proposed by ${event.proposedBy ?? 'a student'} · ${timeAgo(
              new Date(event.createdAt),
              now,
            )}`}
            pill={eventWhen(event, now)}
            building={event.building}
            where={placeLabel(event)}
            description={event.description}
            approvedText="Approved · now visible to everyone"
            approve={() => approveEvent(event.id)}
            reject={() => rejectEvent(event.id)}
            undoApprove={() => undoApproveEvent(event.id)}
            onChange={(pending) => onChange(event.id, pending)}
          />
        ))
      )}
      {allDone ? <AllCaughtUp tab={tab} /> : null}
    </ScrollView>
  );
}

function AllCaughtUp({ tab }: { tab: Tab }) {
  const theme = useTheme();
  return (
    <View style={styles.done}>
      <View style={[styles.doneIcon, { backgroundColor: theme.eventSuccess }]}>
        <Check size={30} color={theme.onEventSuccess} strokeWidth={2.5} />
      </View>
      <Text style={[styles.doneTitle, { color: theme.text }]}>All caught up</Text>
      <Text style={[styles.message, { color: theme.textSecondary }]}>
        {tab === 'places'
          ? 'New places will show up here.'
          : 'Events proposed by students will show up here.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  tabs: {
    flexDirection: 'row',
    gap: 4,
    height: 46,
    padding: 4,
    marginHorizontal: 16,
    borderRadius: 23,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 19,
  },
  tabText: {
    fontFamily: Fonts.bold,
    fontSize: 14,
  },
  tabCount: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabCountText: {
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
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 4,
  },
  hintText: {
    flex: 1,
    fontFamily: Fonts.regular,
    fontSize: 13,
  },
  done: {
    alignItems: 'center',
    gap: 10,
    paddingTop: 32,
  },
  doneIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneTitle: {
    fontFamily: Fonts.semibold,
    fontSize: 17,
  },
  message: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    paddingHorizontal: 24,
    paddingTop: 8,
  },
});
