import { CalendarDays } from 'lucide-react-native';
import { Skeleton } from 'panelui-native/components/skeleton';
import { useColorScheme } from 'react-native';

import { HOME_CARD_HEIGHT, HomeCard, HomeEmpty, HomeSection } from '@/components/home-card';
import { InlineError } from '@/components/inline-error';
import { fetchNextEvent } from '@/data/events';
import { useAsync } from '@/hooks/use-async';
import { useRefreshOnFocus } from '@/hooks/use-refresh-on-focus';
import { useTheme } from '@/hooks/use-theme';
import { placeLabel } from '@/utils/event-form';
import { eventWhen, formatTime, shortDay, startsIn } from '@/utils/event-time';

type NextEventProps = {
  campusId: string;
  /** Apre la pagina Eventi ("All events", o la riga vuota). */
  onOpenEvents: () => void;
  /** Apre la pagina dell'evento della scheda. */
  onOpenEvent: (eventId: string) => void;
};

/**
 * Nella home, sotto la mappa: il prossimo evento del campus nella scheda compatta indaco,
 * gemella di quella gialla delle news. Senza eventi resta una riga tenue che porta comunque
 * alla pagina Eventi (da lì se ne può proporre uno).
 */
export function NextEvent({ campusId, onOpenEvents, onOpenEvent }: NextEventProps) {
  const next = useAsync(() => fetchNextEvent(campusId), [campusId]);
  const theme = useTheme();
  const dark = useColorScheme() === 'dark';
  useRefreshOnFocus(next.retry);

  let content;
  if (next.status === 'loading') {
    content = (
      <Skeleton
        className="rounded-2xl"
        style={{ height: HOME_CARD_HEIGHT }}
        label="Loading the next event"
      />
    );
  } else if (next.status === 'error') {
    content = <InlineError message="Couldn’t load the events." onRetry={next.retry} />;
  } else if (next.data) {
    const event = next.data;
    const now = new Date();
    const start = new Date(event.startsAt);
    // "Happening now" o "Starts in 25 min" quando manca poco; altrimenti giorno e ora.
    const soon = startsIn(event, now);
    const label = soon ?? `${shortDay(start, now)}, ${formatTime(start)}`;
    const place = placeLabel(event);
    content = (
      <HomeCard
        tone="event"
        label={label}
        title={event.title}
        place={place}
        dot={(dark ? event.building?.colorDark : event.building?.colorLight) ?? null}
        accessibilityLabel={`${event.title}, ${eventWhen(event, now)}, ${place}`}
        accessibilityHint="Opens the event"
        onPress={() => onOpenEvent(event.id)}
      />
    );
  } else {
    content = (
      <HomeEmpty
        icon={<CalendarDays size={20} color={theme.primary} strokeWidth={2} />}
        text="No events coming up"
        background={theme.tonal}
        color={theme.primary}
        accessibilityLabel="No events coming up. See the events page"
        onPress={onOpenEvents}
      />
    );
  }

  return (
    <HomeSection title="Next on campus" linkLabel="All events" onLink={onOpenEvents}>
      {content}
    </HomeSection>
  );
}
