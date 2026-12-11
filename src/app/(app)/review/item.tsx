import { router, useLocalSearchParams } from 'expo-router';
import {
  CalendarDays,
  Check,
  Clock,
  Info,
  MapPin,
  RotateCcw,
  Tag,
  X,
} from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { useState, type ReactNode } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AsyncView } from '@/components/async-view';
import { CategoryIcon } from '@/components/category-icon';
import { InfoCard, InfoRow, TextCard } from '@/components/detail-parts';
import { BuildingDot } from '@/components/review-card';
import {
  AlreadyHandledError,
  approveEvent,
  approvePlace,
  fetchReviewEvent,
  fetchReviewPlace,
  rejectEvent,
  rejectPlace,
  undoApproveEvent,
  undoApprovePlace,
} from '@/data/review';
import type { EventBuilding, ReviewEvent, ReviewPlace } from '@/data/types';
import { useAsync } from '@/hooks/use-async';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { longDate, timeAgo, timeRange } from '@/utils/event-time';
import { formatFloor } from '@/utils/format-floor';

type Kind = 'place' | 'event';

/** I colori delle icone: quella nel quadrato in alto e quelle delle righe. */
type IconColors = { tile: string; row: string };

/** Tutto quello che la schermata mostra, uguale per luoghi ed eventi. */
type Review = {
  kind: Kind;
  title: string;
  byline: string;
  icon: ReactNode;
  /** Il quadrato dell'icona giallo tenue (eventi) o pieno (luoghi). */
  soft: boolean;
  rows: { icon: ReactNode; label: string; value: ReactNode; note?: string | null }[];
  description: string | null;
  /** Al posto di Approve: chi l'ha inserito non può approvarlo. */
  blockedNote?: string;
  approvedText: string;
  approve: () => Promise<void>;
  reject: () => Promise<void>;
  undoApprove: () => Promise<void>;
};

type Outcome = 'approved' | 'handled';

/**
 * La schermata modale di revisione (solo moderatori e admin): si apre toccando una card di
 * "To review" e mostra tutte le informazioni del luogo o dell'evento. In fondo Reject e
 * Approve; approvato, si può ancora annullare (Undo) o chiudere. Rifiutato, si chiude da sola.
 */
export default function ReviewItemScreen() {
  const { kind, id } = useLocalSearchParams<{ kind: Kind; id: string }>();
  const theme = useTheme();
  const item = useAsync<ReviewPlace | ReviewEvent | null>(
    () => (kind === 'place' ? fetchReviewPlace(id) : fetchReviewEvent(id)),
    [kind, id],
  );

  return (
    <View style={[styles.screen, { backgroundColor: theme.eventSheet }]}>
      <Header kind={kind} />
      <AsyncView
        {...item}
        isEmpty={(data) => data === null}
        emptyMessage="Someone has already handled this.">
        {(data) =>
          data ? (
            <ReviewBody
              review={
                kind === 'place'
                  ? placeReview(data as ReviewPlace, { tile: theme.onAccent, row: theme.primary })
                  : eventReview(data as ReviewEvent, {
                      tile: theme.onEventPending,
                      row: theme.primary,
                    })
              }
            />
          ) : null
        }
      </AsyncView>
    </View>
  );
}

function Header({ kind }: { kind: Kind }) {
  const theme = useTheme();
  return (
    <View style={styles.header}>
      <View style={styles.headerTexts}>
        <Text style={[styles.overline, { color: theme.textSecondary }]}>Moderators only</Text>
        <Text accessibilityRole="header" style={[styles.headerTitle, { color: theme.text }]}>
          {kind === 'place' ? 'Review place' : 'Review event'}
        </Text>
      </View>
      <AnimatedPressable
        accessibilityRole="button"
        accessibilityLabel="Close"
        hitSlop={6}
        pressScale={0.9}
        onPress={() => router.back()}
        style={[styles.close, { backgroundColor: theme.tonal }]}>
        <X size={20} color={theme.primary} strokeWidth={2.25} />
      </AnimatedPressable>
    </View>
  );
}

function placeReview(place: ReviewPlace, colors: IconColors): Review {
  const now = new Date();
  const author = place.enteredByMe ? 'you' : (place.enteredBy ?? 'the team');
  return {
    kind: 'place',
    title: place.name,
    byline: `Added by ${author} · ${timeAgo(new Date(place.createdAt), now)}`,
    icon: <CategoryIcon name={place.category?.icon} color={colors.tile} />,
    soft: false,
    rows: [
      {
        icon: <Tag size={20} color={colors.row} strokeWidth={2} />,
        label: 'Type',
        value: place.category?.label ?? 'Place',
      },
      {
        icon: <MapPin size={20} color={colors.row} strokeWidth={2} />,
        label: 'Where',
        value: <Where building={place.building} name={place.building.name} />,
        note: placeNote(place),
      },
    ],
    description: place.description,
    blockedNote: place.enteredByMe
      ? 'You added this place, so another moderator has to check it. You can still reject it.'
      : undefined,
    approvedText: 'Approved: the place is now verified for everyone.',
    approve: () => approvePlace(place.id),
    reject: () => rejectPlace(place.id),
    undoApprove: () => undoApprovePlace(place.id),
  };
}

/** Sotto l'edificio: 'Floor 1 · Room 1.3'; senza piano il luogo è all'aperto. */
function placeNote(place: ReviewPlace): string {
  const floor = formatFloor(place.floor) ?? 'Outdoors';
  return place.roomCode ? `${floor} · Room ${place.roomCode}` : floor;
}

function eventReview(event: ReviewEvent, colors: IconColors): Review {
  const now = new Date();
  const start = new Date(event.startsAt);
  const end = event.endsAt ? new Date(event.endsAt) : null;
  return {
    kind: 'event',
    title: event.title,
    byline: `Proposed by ${event.proposedBy ?? 'a student'} · ${timeAgo(
      new Date(event.createdAt),
      now,
    )}`,
    icon: <CalendarDays size={21} color={colors.tile} strokeWidth={1.75} />,
    soft: true,
    rows: [
      {
        icon: <Clock size={20} color={colors.row} strokeWidth={2} />,
        label: 'When',
        value: longDate(start),
        note: end ? timeRange(start, end) : `From ${timeRange(start, null)}`,
      },
      {
        icon: <MapPin size={20} color={colors.row} strokeWidth={2} />,
        label: 'Where',
        value: (
          <Where building={event.building} name={event.building?.name ?? 'Whole campus'} />
        ),
        note: event.spot,
      },
    ],
    description: event.description,
    approvedText: 'Approved: the event is now visible to everyone.',
    approve: () => approveEvent(event.id),
    reject: () => rejectEvent(event.id),
    undoApprove: () => undoApproveEvent(event.id),
  };
}

function Where({ building, name }: { building: EventBuilding | null; name: string }) {
  const theme = useTheme();
  return (
    <View style={styles.where}>
      <BuildingDot building={building} />
      <Text style={[styles.whereText, { color: theme.text }]}>{name}</Text>
    </View>
  );
}

function ReviewBody({ review }: { review: Review }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [outcome, setOutcome] = useState<Outcome>();
  const [busy, setBusy] = useState<'approve' | 'reject' | 'undo'>();
  const [failure, setFailure] = useState<string>();

  async function run(kind: 'approve' | 'reject' | 'undo', action: () => Promise<void>) {
    setBusy(kind);
    setFailure(undefined);
    try {
      await action();
      if (kind === 'reject') {
        // Rifiutato = cancellato: non resta niente da guardare, si torna alla lista.
        router.back();
        return;
      }
      setOutcome(kind === 'approve' ? 'approved' : undefined);
    } catch (error) {
      if (error instanceof AlreadyHandledError) setOutcome('handled');
      else setFailure('Couldn’t save your decision. Check your connection and try again.');
    } finally {
      setBusy(undefined);
    }
  }

  function confirmReject() {
    Alert.alert(
      review.kind === 'place' ? 'Reject this place?' : 'Reject this event?',
      review.kind === 'place'
        ? 'It will be deleted from MyCampus.'
        : 'It will be deleted, and the student who proposed it won’t see it any more.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reject', style: 'destructive', onPress: () => run('reject', review.reject) },
      ],
    );
  }

  if (outcome) {
    const approved = outcome === 'approved';
    return (
      <View style={[styles.result, { paddingBottom: insets.bottom + 24 }]}>
        <View
          style={[
            styles.resultIcon,
            { backgroundColor: approved ? theme.eventSuccess : theme.tonal },
          ]}>
          {approved ? (
            <Check size={40} color={theme.onEventSuccess} strokeWidth={2.5} />
          ) : (
            <Info size={36} color={theme.primary} strokeWidth={2} />
          )}
        </View>
        <Text accessibilityLiveRegion="polite" style={[styles.resultTitle, { color: theme.text }]}>
          {approved ? 'Approved' : 'Already handled'}
        </Text>
        <Text style={[styles.resultText, { color: theme.textSecondary }]}>
          {approved
            ? review.approvedText
            : 'Another moderator has already approved or rejected this.'}
        </Text>
        {failure ? (
          <Text style={[styles.failure, { color: theme.danger }]}>{failure}</Text>
        ) : null}
        <View style={styles.resultButtons}>
          <ActionButton
            label="Done"
            background={theme.primary}
            color={theme.onPrimary}
            icon={<Check size={17} color={theme.onPrimary} strokeWidth={2.5} />}
            onPress={() => router.back()}
          />
          {approved ? (
            <ActionButton
              label="Undo"
              background={theme.tonal}
              color={theme.primary}
              busy={busy === 'undo'}
              disabled={!!busy}
              icon={<RotateCcw size={17} color={theme.primary} strokeWidth={2.25} />}
              onPress={() => run('undo', review.undoApprove)}
            />
          ) : null}
        </View>
      </View>
    );
  }

  return (
    <>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.head}>
          <View
            style={[
              styles.tile,
              { backgroundColor: review.soft ? theme.eventPending : theme.accent },
            ]}>
            {review.icon}
          </View>
          <View style={styles.headTexts}>
            <Text style={[styles.title, { color: theme.text }]}>{review.title}</Text>
            <Text style={[styles.byline, { color: theme.textSecondary }]}>{review.byline}</Text>
          </View>
        </View>

        <InfoCard>
          {review.rows.map((row, index) => (
            <InfoRow
              key={row.label}
              divider={index < review.rows.length - 1}
              icon={row.icon}
              label={row.label}
              value={row.value}
              note={row.note}
            />
          ))}
        </InfoCard>

        <TextCard title="Description" text={review.description ?? 'No description.'} />

        {review.kind === 'place' ? (
          <View style={[styles.note, { backgroundColor: theme.tonal }]}>
            <MapPin size={16} color={theme.primary} strokeWidth={2} />
            <Text style={[styles.noteText, { color: theme.primary }]}>
              Go and check it on site before you approve it.
            </Text>
          </View>
        ) : null}

        {review.blockedNote ? (
          <View style={[styles.note, { backgroundColor: theme.eventPending }]}>
            <Info size={16} color={theme.onEventPending} strokeWidth={2} />
            <Text style={[styles.noteText, { color: theme.onEventPending }]}>
              {review.blockedNote}
            </Text>
          </View>
        ) : null}
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            paddingBottom: insets.bottom + 12,
            backgroundColor: theme.eventCard,
            borderTopColor: theme.eventDivider,
          },
        ]}>
        {failure ? (
          <Text accessibilityLiveRegion="polite" style={[styles.failure, { color: theme.danger }]}>
            {failure}
          </Text>
        ) : null}
        <View style={styles.buttons}>
          <ActionButton
            label="Reject"
            background={theme.reviewReject}
            color={theme.onReviewReject}
            busy={busy === 'reject'}
            disabled={!!busy}
            icon={<X size={17} color={theme.onReviewReject} strokeWidth={2.5} />}
            onPress={confirmReject}
          />
          {review.blockedNote ? null : (
            <ActionButton
              label="Approve"
              background={theme.primary}
              color={theme.onPrimary}
              busy={busy === 'approve'}
              disabled={!!busy}
              icon={<Check size={17} color={theme.onPrimary} strokeWidth={2.5} />}
              onPress={() => run('approve', review.approve)}
            />
          )}
        </View>
      </View>
    </>
  );
}

type ActionButtonProps = {
  label: string;
  background: string;
  color: string;
  icon: ReactNode;
  busy?: boolean;
  disabled?: boolean;
  onPress: () => void;
};

function ActionButton(props: ActionButtonProps) {
  const { label, background, color, icon, busy, disabled, onPress } = props;
  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled, busy: !!busy }}
      disabled={disabled}
      pressScale={0.97}
      onPress={onPress}
      style={[styles.button, { backgroundColor: background }]}>
      {busy ? (
        <ActivityIndicator color={color} />
      ) : (
        <>
          {icon}
          <Text style={[styles.buttonText, { color }]}>{label}</Text>
        </>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 22,
    paddingBottom: 6,
    paddingHorizontal: 20,
  },
  headerTexts: {
    flex: 1,
    gap: 2,
  },
  overline: {
    fontFamily: Fonts.semibold,
    fontSize: 11,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  headerTitle: {
    fontFamily: Fonts.bold,
    fontSize: 24,
    letterSpacing: -0.3,
  },
  close: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 4,
    paddingBottom: 4,
  },
  tile: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headTexts: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    lineHeight: 25,
  },
  byline: {
    fontFamily: Fonts.regular,
    fontSize: 13,
  },
  where: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  whereText: {
    fontFamily: Fonts.bold,
    fontSize: 15,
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
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  failure: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    textAlign: 'center',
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
    gap: 6,
    height: 50,
    borderRadius: 25,
  },
  buttonText: {
    fontFamily: Fonts.bold,
    fontSize: 15,
  },
  result: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 28,
  },
  resultIcon: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultTitle: {
    fontFamily: Fonts.bold,
    fontSize: 22,
  },
  resultText: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  resultButtons: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
  },
});
