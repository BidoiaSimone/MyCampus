import { Check, Info, X } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { useState, type ReactNode } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { AlreadyHandledError } from '@/data/review';
import type { EventBuilding } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';

type Outcome = 'approved' | 'rejected' | 'handled';

export type ReviewCardProps = {
  /** Cosa si sta rivedendo, per la conferma del rifiuto. */
  what: 'place' | 'event';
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
  /** Un avviso al posto di Approve (es. "l'hai inserito tu"): Approve allora non c'è. */
  blockedNote?: string;
  /** Cosa dire una volta approvato. */
  approvedText: string;
  approve: () => Promise<void>;
  reject: () => Promise<void>;
  undoApprove: () => Promise<void>;
  /** Avvisa l'elenco che questa voce è stata gestita (o rimessa in attesa), per i conteggi. */
  onChange: (pending: boolean) => void;
};

/**
 * Una proposta nella lista "To review" (opzione V1): tutto quello che serve per decidere e,
 * in fondo, Reject e Approve. Fatto, la card diventa una riga: approvata (con Undo, che la
 * rimette in attesa) o rifiutata (cancellata, quindi senza Undo).
 */
export function ReviewCard(props: ReviewCardProps) {
  const theme = useTheme();
  const [outcome, setOutcome] = useState<Outcome>();
  const [busy, setBusy] = useState<'approve' | 'reject' | 'undo'>();
  const [failure, setFailure] = useState<string>();

  async function run(kind: 'approve' | 'reject' | 'undo', action: () => Promise<void>) {
    setBusy(kind);
    setFailure(undefined);
    try {
      await action();
      const next = kind === 'approve' ? 'approved' : kind === 'reject' ? 'rejected' : undefined;
      setOutcome(next);
      props.onChange(next === undefined);
    } catch (error) {
      if (error instanceof AlreadyHandledError) {
        setOutcome('handled');
        props.onChange(false);
      } else {
        setFailure('Couldn’t save your decision. Check your connection and try again.');
      }
    } finally {
      setBusy(undefined);
    }
  }

  function confirmReject() {
    Alert.alert(
      props.what === 'place' ? 'Reject this place?' : 'Reject this event?',
      props.what === 'place'
        ? 'It will be deleted from MyCampus.'
        : 'It will be deleted, and the student who proposed it won’t see it any more.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reject', style: 'destructive', onPress: () => run('reject', props.reject) },
      ],
    );
  }

  if (outcome) {
    const approved = outcome === 'approved';
    return (
      <View
        accessibilityLiveRegion="polite"
        style={[styles.done, { backgroundColor: approved ? theme.reviewChecked : theme.tonal }]}>
        <View style={styles.doneTexts}>
          <Text numberOfLines={1} style={[styles.doneTitle, { color: theme.text }]}>
            {props.title}
          </Text>
          <Text style={[styles.doneText, { color: theme.textSecondary }]}>
            {approved
              ? props.approvedText
              : outcome === 'rejected'
                ? 'Rejected · deleted'
                : 'Already handled by another moderator'}
          </Text>
        </View>
        {approved ? (
          <AnimatedPressable
            accessibilityRole="button"
            accessibilityLabel={`Undo the approval of ${props.title}`}
            disabled={!!busy}
            pressScale={0.95}
            onPress={() => run('undo', props.undoApprove)}
            style={[styles.undo, { backgroundColor: theme.eventCard }]}>
            {busy === 'undo' ? (
              <ActivityIndicator color={theme.primary} />
            ) : (
              <Text style={[styles.undoText, { color: theme.primary }]}>Undo</Text>
            )}
          </AnimatedPressable>
        ) : null}
      </View>
    );
  }

  return (
    <View style={[styles.card, { backgroundColor: theme.eventCard }]}>
      <View style={styles.head}>
        <View
          style={[
            styles.tile,
            { backgroundColor: props.soft ? theme.eventPending : theme.accent },
          ]}>
          {props.icon}
        </View>
        <View style={styles.headTexts}>
          <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
            {props.title}
          </Text>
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
        <Text style={[styles.description, { color: theme.textSecondary }]}>
          {props.description}
        </Text>
      ) : null}

      {props.blockedNote ? (
        <View style={[styles.note, { backgroundColor: theme.eventPending }]}>
          <Info size={16} color={theme.onEventPending} strokeWidth={2} />
          <Text style={[styles.noteText, { color: theme.onEventPending }]}>
            {props.blockedNote}
          </Text>
        </View>
      ) : null}

      {failure ? (
        <Text accessibilityLiveRegion="polite" style={[styles.failure, { color: theme.danger }]}>
          {failure}
        </Text>
      ) : null}

      <View style={styles.buttons}>
        <AnimatedPressable
          accessibilityRole="button"
          accessibilityLabel={`Reject ${props.title}`}
          accessibilityState={{ disabled: !!busy, busy: busy === 'reject' }}
          disabled={!!busy}
          pressScale={0.97}
          onPress={confirmReject}
          style={[styles.button, { backgroundColor: theme.reviewReject }]}>
          {busy === 'reject' ? (
            <ActivityIndicator color={theme.onReviewReject} />
          ) : (
            <>
              <X size={17} color={theme.onReviewReject} strokeWidth={2.5} />
              <Text style={[styles.buttonText, { color: theme.onReviewReject }]}>Reject</Text>
            </>
          )}
        </AnimatedPressable>
        {props.blockedNote ? null : (
          <AnimatedPressable
            accessibilityRole="button"
            accessibilityLabel={`Approve ${props.title}`}
            accessibilityState={{ disabled: !!busy, busy: busy === 'approve' }}
            disabled={!!busy}
            pressScale={0.97}
            onPress={() => run('approve', props.approve)}
            style={[styles.button, { backgroundColor: theme.primary }]}>
            {busy === 'approve' ? (
              <ActivityIndicator color={theme.onPrimary} />
            ) : (
              <>
                <Check size={17} color={theme.onPrimary} strokeWidth={2.5} />
                <Text style={[styles.buttonText, { color: theme.onPrimary }]}>Approve</Text>
              </>
            )}
          </AnimatedPressable>
        )}
      </View>
    </View>
  );
}

/** Il pallino nel colore del pin dell'edificio. */
function BuildingDot({ building }: { building: EventBuilding | null }) {
  const theme = useTheme();
  const dark = useColorScheme() === 'dark';
  const color = (dark ? building?.colorDark : building?.colorLight) ?? theme.textSecondary;
  return <View style={[styles.dot, { backgroundColor: color }]} />;
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    padding: 16,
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
  failure: {
    fontFamily: Fonts.regular,
    fontSize: 13,
  },
  buttons: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 2,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 46,
    borderRadius: 23,
  },
  buttonText: {
    fontFamily: Fonts.bold,
    fontSize: 14,
  },
  done: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingLeft: 16,
    paddingRight: 12,
    borderRadius: 18,
  },
  doneTexts: {
    flex: 1,
    gap: 2,
  },
  doneTitle: {
    fontFamily: Fonts.bold,
    fontSize: 14,
  },
  doneText: {
    fontFamily: Fonts.regular,
    fontSize: 12,
  },
  undo: {
    minWidth: 64,
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  undoText: {
    fontFamily: Fonts.bold,
    fontSize: 13,
  },
});
