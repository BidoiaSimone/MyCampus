import { useLocalSearchParams } from 'expo-router';
import { Clock, Hourglass, MapPin } from 'lucide-react-native';
import { ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AsyncView } from '@/components/async-view';
import {
  DeleteButton,
  DetailHero,
  DetailSheet,
  DetailTitle,
  InfoCard,
  InfoRow,
  PlaceButtons,
  PlaceValue,
  TextCard,
  detailStyles,
} from '@/components/detail-parts';
import { fetchCampuses } from '@/data/campuses';
import { fetchEvent } from '@/data/events';
import type { CampusEvent } from '@/data/types';
import { useAsync } from '@/hooks/use-async';
import { useProfile } from '@/hooks/use-profile';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { longDate, monthTag, shortDay, startsIn, timeRange } from '@/utils/event-time';
import { canReview } from '@/utils/roles';

/**
 * La pagina di un evento: si apre dalla scheda della home e dall'agenda degli Eventi.
 * In alto il calendarietto col giorno, il titolo giallo e quanto manca; sotto quando e dove,
 * con i bottoni per aprire l'edificio o la mappa, e la descrizione.
 */
export default function EventScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const event = useAsync(() => fetchEvent(id), [id]);

  return (
    <View style={[styles.screen, { backgroundColor: theme.eventHero }]}>
      {event.status === 'success' && event.data ? (
        <EventDetail event={event.data} />
      ) : (
        // Mentre si carica (o se non c'è più) il blocco indaco col tasto indietro c'è già.
        <>
          <DetailHero overline="Event" />
          <DetailSheet>
            <AsyncView
              {...event}
              isEmpty={(data) => data === null}
              emptyMessage="This event isn’t available any more.">
              {() => null}
            </AsyncView>
          </DetailSheet>
        </>
      )}
    </View>
  );
}

function EventDetail({ event }: { event: CampusEvent }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const dark = useColorScheme() === 'dark';
  const { profile } = useProfile();
  const campuses = useAsync(fetchCampuses, []);
  const campusName = campuses.data?.find((campus) => campus.id === profile?.campus_id)?.name;

  const now = new Date();
  const start = new Date(event.startsAt);
  const end = event.endsAt ? new Date(event.endsAt) : null;
  // Sull'etichetta gialla: quanto manca, se manca poco; altrimenti il giorno.
  const tag = startsIn(event, now) ?? shortDay(start, now);
  const over = (end ?? start) < now;
  const building = event.building;
  const dot = (dark ? building?.colorDark : building?.colorLight) ?? null;

  return (
    <>
      <DetailHero overline={campusName ? `Event · ${campusName}` : 'Event'}>
        <View style={styles.heading}>
          <View
            accessible
            accessibilityLabel={longDate(start)}
            style={[styles.calendar, { backgroundColor: theme.eventCard }]}>
            <Text style={[styles.month, { color: theme.danger }]}>{monthTag(start)}</Text>
            <Text style={[styles.day, { color: theme.text }]}>{start.getDate()}</Text>
          </View>
          <View style={styles.headingTexts}>
            <DetailTitle>{event.title}</DetailTitle>
            <View style={[styles.tag, { backgroundColor: theme.eventPill }]}>
              <Hourglass size={13} color={theme.onEventPill} strokeWidth={2.25} />
              <Text style={[styles.tagText, { color: theme.onEventPill }]}>
                {over ? 'Over' : event.isPublished ? tag : 'Waiting for review'}
              </Text>
            </View>
          </View>
        </View>
      </DetailHero>

      <DetailSheet>
        <ScrollView
          contentContainerStyle={[detailStyles.content, { paddingBottom: insets.bottom + 24 }]}>
          <InfoCard>
            <InfoRow
              divider
              icon={<Clock size={20} color={theme.primary} strokeWidth={2} />}
              label="When"
              value={longDate(start)}
              note={end ? timeRange(start, end) : `From ${timeRange(start, null)}`}
            />
            <InfoRow
              icon={<MapPin size={20} color={theme.primary} strokeWidth={2} />}
              label="Where"
              value={<PlaceValue name={building?.name ?? 'Whole campus'} dot={dot} />}
              note={event.spot}
            />
            <PlaceButtons building={building} />
          </InfoCard>

          {event.description ? <TextCard title="About" text={event.description} /> : null}

          {!event.isPublished ? (
            <Text style={[detailStyles.footnote, { color: theme.textSecondary }]}>
              Only you can see it until a moderator approves it.
            </Text>
          ) : null}

          {canReview(profile?.role) ? (
            <DeleteButton kind="event" id={event.id} title={event.title} />
          ) : null}
        </ScrollView>
      </DetailSheet>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20,
  },
  calendar: {
    width: 64,
    height: 68,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  month: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    letterSpacing: 1,
  },
  day: {
    fontFamily: Fonts.bold,
    fontSize: 26,
    lineHeight: 30,
  },
  headingTexts: {
    flex: 1,
    gap: 8,
  },
  tag: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 26,
    paddingHorizontal: 10,
    borderRadius: 13,
  },
  tagText: {
    fontFamily: Fonts.bold,
    fontSize: 12,
  },
});
