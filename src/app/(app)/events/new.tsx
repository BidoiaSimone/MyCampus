import { router } from 'expo-router';
import { CalendarDays, Check, Clock, Send, ShieldCheck, X } from 'lucide-react-native';
import { Alert } from 'panelui-native/components/alert';
import { DatePicker } from 'panelui-native/components/date-picker';
import { Input } from 'panelui-native/components/input';
import { Skeleton } from 'panelui-native/components/skeleton';
import { Textarea } from 'panelui-native/components/textarea';
import { TimePicker } from 'panelui-native/components/time-picker';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EVENTS_SHEET_OVERLAP, EventsHero } from '@/components/events-hero';
import { InlineError } from '@/components/inline-error';
import { fetchCampusMap } from '@/data/campus-map';
import { fetchCampuses } from '@/data/campuses';
import { proposeEvent } from '@/data/events';
import type { CampusEvent } from '@/data/types';
import { useAsync } from '@/hooks/use-async';
import { useProfile } from '@/hooks/use-profile';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import {
  DESCRIPTION_MAX,
  MAX_DAYS_AHEAD,
  SPOT_MAX,
  TITLE_MAX,
  validateEventForm,
  type TimeOfDay,
} from '@/utils/event-form';
import { formatTime, shortDate, startOfDay } from '@/utils/event-time';
import { canReview } from '@/utils/roles';

/**
 * "New event": chiunque può proporre un evento del proprio campus. Parte non pubblicato e lo
 * vede solo chi l'ha proposto, finché un moderatore non lo approva; dopo l'invio la schermata
 * lo dice e riporta agli eventi.
 * Per moderatori e admin niente approvazione: l'evento esce già pubblicato (lo decide il
 * database) e, salvato, si apre direttamente la sua pagina.
 */
export default function NewEventScreen() {
  const theme = useTheme();
  const { profile } = useProfile();
  const campusId = profile?.campus_id ?? null;
  const campuses = useAsync(fetchCampuses, []);
  const campusName = campuses.data?.find((campus) => campus.id === campusId)?.name;
  const [sent, setSent] = useState<CampusEvent | null>(null);
  const moderator = canReview(profile?.role);

  return (
    <View style={[styles.screen, { backgroundColor: theme.eventHero }]}>
      <EventsHero
        overline={campusName}
        title={sent ? 'Sent for review' : 'New event'}
        backIcon={<X size={22} color={theme.onEventHero} strokeWidth={2} />}
        backLabel="Close"
        onBack={() => router.back()}
      />
      <View style={[styles.sheet, { backgroundColor: theme.eventSheet }]}>
        {!campusId ? (
          <Text style={[styles.centerText, styles.noCampus, { color: theme.textSecondary }]}>
            Choose your campus in the profile before proposing an event.
          </Text>
        ) : sent ? (
          <SentForReview event={sent} onAnother={() => setSent(null)} />
        ) : (
          <EventForm
            campusId={campusId}
            campusName={campusName}
            moderator={moderator}
            onSent={(event) =>
              event.isPublished
                ? router.replace({ pathname: '/events/[id]', params: { id: event.id } })
                : setSent(event)
            }
          />
        )}
      </View>
    </View>
  );
}

type EventFormProps = {
  campusId: string;
  campusName?: string;
  /** Moderatori e admin pubblicano subito: cambiano l'avviso, il bottone e la nota. */
  moderator: boolean;
  onSent: (event: CampusEvent) => void;
};

function EventForm({ campusId, campusName, moderator, onSent }: EventFormProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [today] = useState(() => startOfDay(new Date()));

  const [title, setTitle] = useState('');
  const [day, setDay] = useState<Date>(today);
  const [from, setFrom] = useState<TimeOfDay>();
  const [to, setTo] = useState<TimeOfDay>();
  const [buildingId, setBuildingId] = useState<string | null>(null);
  const [spot, setSpot] = useState('');
  const [description, setDescription] = useState('');

  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string>();

  const values = { title, description, day, from, to, spot };
  // Gli errori dei campi compaiono dopo il primo invio, poi si aggiornano mentre si corregge.
  const errors = submitted ? errorsOf(validateEventForm(values, new Date())) : {};

  async function submit() {
    if (saving) return;
    setSubmitted(true);
    setFormError(undefined);
    const result = validateEventForm(values, new Date());
    if (!result.ok) return;

    setSaving(true);
    try {
      const event = await proposeEvent({
        campusId,
        title: result.title,
        description: result.description,
        startsAt: result.startsAt,
        endsAt: result.endsAt,
        buildingId,
        spot: result.spot,
      });
      onSent(event);
    } catch {
      setFormError('Couldn’t send the event. Check your connection and try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={styles.form}>
        {moderator ? (
          <View style={[styles.notice, { backgroundColor: theme.tonal }]}>
            <ShieldCheck size={18} color={theme.primary} strokeWidth={2} />
            <Text style={[styles.noticeText, { color: theme.primary }]}>
              You’re a moderator: your event goes live right away, no review needed.
            </Text>
          </View>
        ) : (
          <View style={[styles.notice, { backgroundColor: theme.eventPending }]}>
            <ShieldCheck size={18} color={theme.onEventPending} strokeWidth={2} />
            <Text style={[styles.noticeText, { color: theme.onEventPending }]}>
              Anyone can propose an event. A moderator checks it before it shows up for everyone.
            </Text>
          </View>
        )}

        {formError ? (
          <Alert variant="destructive" accessibilityLiveRegion="polite">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Description>{formError}</Alert.Description>
            </Alert.Content>
          </Alert>
        ) : null}

        <Input
          label="Title"
          placeholder="e.g. Board games night"
          value={title}
          onChangeText={setTitle}
          errorMessage={errors.title}
          maxLength={TITLE_MAX}
        />

        <Field label="Day">
          <DatePicker
            selected={day}
            onSelect={(next) => next && setDay(startOfDay(next))}
            minDate={today}
            maxDate={addDays(today, MAX_DAYS_AHEAD)}
            weekStartsOn={1}
            locale="en-GB"
            presentation="bottom-sheet">
            <PickerField
              icon={<CalendarDays size={18} color={theme.primary} strokeWidth={2} />}
              text={shortDate(day)}
              label="Day"
            />
          </DatePicker>
        </Field>

        <View style={styles.times}>
          <Field label="From" error={errors.from} style={styles.time}>
            <TimePicker
              value={from}
              onValueChange={setFrom}
              hourCycle={24}
              minuteStep={5}
              presentation="bottom-sheet">
              <PickerField
                icon={<Clock size={18} color={theme.primary} strokeWidth={2} />}
                text={from ? timeText(from) : 'Start'}
                placeholder={!from}
                invalid={!!errors.from}
                label="Start time"
              />
            </TimePicker>
          </Field>
          <Field label="To (optional)" error={errors.to} style={styles.time}>
            <TimePicker
              value={to}
              onValueChange={setTo}
              hourCycle={24}
              minuteStep={5}
              presentation="bottom-sheet">
              <PickerField
                icon={<Clock size={18} color={theme.primary} strokeWidth={2} />}
                text={to ? timeText(to) : 'End'}
                placeholder={!to}
                invalid={!!errors.to}
                label="End time"
              />
            </TimePicker>
            {to ? (
              <AnimatedPressable
                accessibilityRole="button"
                accessibilityLabel="Remove the end time"
                hitSlop={8}
                onPress={() => setTo(undefined)}
                style={styles.clear}>
                <Text style={[styles.clearText, { color: theme.primary }]}>No end time</Text>
              </AnimatedPressable>
            ) : null}
          </Field>
        </View>

        <Field label="Building">
          <BuildingChoices campusId={campusId} selected={buildingId} onSelect={setBuildingId} />
        </Field>

        <Input
          label="Room or spot (optional)"
          placeholder="e.g. Atrium, Room A1"
          value={spot}
          onChangeText={setSpot}
          maxLength={SPOT_MAX}
        />

        <Textarea
          label="Description (optional)"
          placeholder="What happens, what to bring…"
          value={description}
          onChangeText={setDescription}
          maxLength={DESCRIPTION_MAX}
          rows={3}
          autoGrow
          maxRows={6}
        />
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
        <AnimatedPressable
          accessibilityRole="button"
          accessibilityLabel={moderator ? 'Publish event' : 'Send for review'}
          accessibilityState={{ busy: saving, disabled: saving }}
          pressScale={0.98}
          onPress={submit}
          style={[styles.submit, { backgroundColor: theme.eventFab }]}>
          {saving ? (
            <ActivityIndicator color={theme.onEventFab} />
          ) : (
            <>
              <Send size={18} color={theme.onEventFab} strokeWidth={2.25} />
              <Text style={[styles.submitText, { color: theme.onEventFab }]}>
                {moderator ? 'Publish event' : 'Send for review'}
              </Text>
            </>
          )}
        </AnimatedPressable>
        <Text style={[styles.footnote, { color: theme.textSecondary }]}>
          {moderator
            ? `Everyone on ${campusName ?? 'your campus'} sees it right away.`
            : 'Until it’s approved, only you can see it.'}
        </Text>
      </View>
    </>
  );
}

function errorsOf(result: ReturnType<typeof validateEventForm>) {
  return result.ok ? {} : result.errors;
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function timeText(time: TimeOfDay): string {
  return formatTime(new Date(2000, 0, 1, time.hour, time.minute));
}

type FieldProps = {
  label: string;
  error?: string;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/** Un'etichetta sopra un controllo che non è un campo di testo, con l'eventuale errore sotto. */
function Field({ label, error, style, children }: FieldProps) {
  const theme = useTheme();
  return (
    <View style={[styles.field, style]}>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      {children}
      {error ? (
        <Text accessibilityLiveRegion="polite" style={[styles.error, { color: theme.danger }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

type PickerFieldProps = {
  icon: ReactNode;
  text: string;
  label: string;
  placeholder?: boolean;
  invalid?: boolean;
  /** Lo passa il DatePicker / TimePicker di PanelUI per aprire il pannello. */
  onPress?: () => void;
};

/** Il campo che apre il calendario o l'orologio: sembra un input, è un bottone. */
function PickerField({ icon, text, label, placeholder, invalid, onPress }: PickerFieldProps) {
  const theme = useTheme();
  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${text}`}
      pressScale={0.98}
      onPress={onPress}
      style={[
        styles.picker,
        {
          backgroundColor: theme.eventField,
          borderColor: invalid ? theme.danger : theme.eventFieldBorder,
        },
      ]}>
      {icon}
      <Text
        numberOfLines={1}
        style={[styles.pickerText, { color: placeholder ? theme.textSecondary : theme.text }]}>
        {text}
      </Text>
    </AnimatedPressable>
  );
}

type ChoiceProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** Il pallino nel colore del pin, per gli edifici. */
  dot?: string;
};

function Choice({ label, selected, onPress, dot }: ChoiceProps) {
  const theme = useTheme();
  return (
    <AnimatedPressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      pressScale={0.96}
      onPress={onPress}
      style={[
        styles.choice,
        { backgroundColor: selected ? theme.eventChoiceActive : theme.eventChoice },
      ]}>
      {dot ? (
        <View style={[styles.choiceDot, { backgroundColor: dot, borderColor: theme.eventCard }]} />
      ) : null}
      <Text
        style={[
          styles.choiceText,
          { color: selected ? theme.onEventChoiceActive : theme.onEventChoice },
        ]}>
        {label}
      </Text>
    </AnimatedPressable>
  );
}

type BuildingChoicesProps = {
  campusId: string;
  selected: string | null;
  onSelect: (buildingId: string | null) => void;
};

/** Gli edifici del campus (dai pin della mappa), più "Whole campus" per un evento ovunque. */
function BuildingChoices({ campusId, selected, onSelect }: BuildingChoicesProps) {
  const map = useAsync(() => fetchCampusMap(campusId), [campusId]);
  const dark = useColorScheme() === 'dark';

  if (map.status === 'loading') {
    return <Skeleton className="h-10 rounded-full" label="Loading the buildings" />;
  }
  if (map.status === 'error') {
    return <InlineError message="Couldn’t load the buildings." onRetry={map.retry} />;
  }

  const pins = [...(map.data?.pins ?? [])].sort((a, b) => a.name.localeCompare(b.name));
  return (
    <View accessibilityRole="radiogroup" style={styles.choices}>
      <Choice label="Whole campus" selected={selected === null} onPress={() => onSelect(null)} />
      {pins.map((pin) => (
        <Choice
          key={pin.buildingId}
          label={pin.name}
          dot={(dark ? pin.colorDark : pin.colorLight) ?? undefined}
          selected={selected === pin.buildingId}
          onPress={() => onSelect(pin.buildingId)}
        />
      ))}
    </View>
  );
}

function SentForReview({ event, onAnother }: { event: CampusEvent; onAnother: () => void }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.sent, { paddingBottom: insets.bottom + 24 }]}>
      <View style={[styles.sentIcon, { backgroundColor: theme.eventSuccess }]}>
        <Check size={40} color={theme.onEventSuccess} strokeWidth={2.5} />
      </View>
      <Text accessibilityRole="header" style={[styles.sentTitle, { color: theme.text }]}>
        Thanks!
      </Text>
      <Text style={[styles.centerText, { color: theme.textSecondary }]}>
        A moderator on campus will check “{event.title}”. Until then you’ll find it in Events under
        “Your proposals”.
      </Text>
      <AnimatedPressable
        accessibilityRole="button"
        pressScale={0.98}
        onPress={() => router.back()}
        style={[styles.back, { backgroundColor: theme.primary }]}>
        <Text style={[styles.backText, { color: theme.onPrimary }]}>Back to events</Text>
      </AnimatedPressable>
      <AnimatedPressable accessibilityRole="button" hitSlop={8} onPress={onAnother}>
        <Text style={[styles.another, { color: theme.primary }]}>Propose another event</Text>
      </AnimatedPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  sheet: {
    flex: 1,
    marginTop: -EVENTS_SHEET_OVERLAP,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
  form: {
    gap: 20,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 24,
  },
  notice: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    borderRadius: 16,
  },
  noticeText: {
    flex: 1,
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  field: {
    gap: 8,
  },
  label: {
    fontFamily: Fonts.semibold,
    fontSize: 14,
  },
  error: {
    fontFamily: Fonts.regular,
    fontSize: 13,
  },
  times: {
    flexDirection: 'row',
    gap: 12,
  },
  time: {
    flex: 1,
  },
  picker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 50,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  pickerText: {
    flex: 1,
    fontFamily: Fonts.medium,
    fontSize: 15,
  },
  clear: {
    alignSelf: 'flex-start',
  },
  clearText: {
    fontFamily: Fonts.semibold,
    fontSize: 13,
  },
  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  choiceDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
  },
  choiceText: {
    fontFamily: Fonts.semibold,
    fontSize: 14,
  },
  footer: {
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  submit: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 26,
  },
  submitText: {
    fontFamily: Fonts.bold,
    fontSize: 15,
  },
  footnote: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    textAlign: 'center',
  },
  sent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    paddingHorizontal: 28,
  },
  sentIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sentTitle: {
    fontFamily: Fonts.bold,
    fontSize: 22,
  },
  centerText: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    padding: 24,
    paddingTop: 0,
  },
  noCampus: {
    paddingTop: 32,
  },
  back: {
    alignSelf: 'stretch',
    height: 52,
    marginTop: 8,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontFamily: Fonts.bold,
    fontSize: 15,
  },
  another: {
    fontFamily: Fonts.semibold,
    fontSize: 14,
    paddingVertical: 8,
  },
});
