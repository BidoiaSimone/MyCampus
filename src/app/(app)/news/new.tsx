import { router } from 'expo-router';
import { CalendarDays, Send, ShieldCheck, X } from 'lucide-react-native';
import { Alert } from 'panelui-native/components/alert';
import { DatePicker } from 'panelui-native/components/date-picker';
import { Input } from 'panelui-native/components/input';
import { Skeleton } from 'panelui-native/components/skeleton';
import { Textarea } from 'panelui-native/components/textarea';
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
import { postNews } from '@/data/news';
import { useAsync } from '@/hooks/use-async';
import { useProfile } from '@/hooks/use-profile';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { shortDate, startOfDay } from '@/utils/event-time';
import {
  NEWS_DESCRIPTION_MAX,
  NEWS_SPOT_MAX,
  NEWS_TITLE_MAX,
  validateNewsForm,
  type NewsDateMode,
} from '@/utils/news-form';

/** Fin dove si può scegliere un giorno: un anno da oggi. */
const MAX_DAYS_AHEAD = 365;

/**
 * "Post news": solo moderatori e admin (la rotta esiste solo per loro, e il database lo
 * controlla comunque). Niente approvazione: pubblicata la news, si apre la sua pagina.
 */
export default function NewNewsScreen() {
  const theme = useTheme();
  const { profile } = useProfile();
  const campusId = profile?.campus_id ?? null;
  const campuses = useAsync(fetchCampuses, []);
  const campusName = campuses.data?.find((campus) => campus.id === campusId)?.name;

  return (
    <View style={[styles.screen, { backgroundColor: theme.eventHero }]}>
      <EventsHero
        overline={campusName}
        title="Post news"
        backIcon={<X size={22} color={theme.onEventHero} strokeWidth={2} />}
        backLabel="Close"
        onBack={() => router.back()}
      />
      <View style={[styles.sheet, { backgroundColor: theme.eventSheet }]}>
        {campusId ? (
          <NewsForm campusId={campusId} campusName={campusName} />
        ) : (
          <Text style={[styles.noCampus, { color: theme.textSecondary }]}>
            Choose your campus in the profile before posting news.
          </Text>
        )}
      </View>
    </View>
  );
}

function NewsForm({ campusId, campusName }: { campusId: string; campusName?: string }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [today] = useState(() => startOfDay(new Date()));

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [buildingId, setBuildingId] = useState<string | null>(null);
  const [spot, setSpot] = useState('');
  const [dateMode, setDateMode] = useState<NewsDateMode>('none');
  const [from, setFrom] = useState<Date>(today);
  const [to, setTo] = useState<Date>(() => addDays(today, 1));

  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string>();

  const values = { title, description, buildingId, spot, dateMode, from, to };
  // Gli errori dei campi compaiono dopo il primo invio, poi si aggiornano mentre si corregge.
  const checked = validateNewsForm(values);
  const errors = submitted && !checked.ok ? checked.errors : {};

  function pickFrom(day: Date) {
    setFrom(day);
    // L'ultimo giorno resta sempre dopo il primo.
    if (to <= day) setTo(addDays(day, 1));
  }

  async function submit() {
    if (saving) return;
    setSubmitted(true);
    setFormError(undefined);
    const result = validateNewsForm(values);
    if (!result.ok) return;

    setSaving(true);
    try {
      const news = await postNews({
        campusId,
        title: result.title,
        description: result.description,
        buildingId: result.buildingId,
        spot: result.spot,
        startsOn: result.startsOn,
        endsOn: result.endsOn,
      });
      router.replace({ pathname: '/news/[id]', params: { id: news.id } });
    } catch {
      setFormError('Couldn’t post the news. Check your connection and try again.');
      setSaving(false);
    }
  }

  return (
    <>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={styles.form}>
        <View style={[styles.notice, { backgroundColor: theme.tonal }]}>
          <ShieldCheck size={18} color={theme.primary} strokeWidth={2} />
          <Text style={[styles.noticeText, { color: theme.primary }]}>
            Only moderators can post news. It goes live right away, no review needed.
          </Text>
        </View>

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
          placeholder="e.g. Library open until midnight"
          value={title}
          onChangeText={setTitle}
          errorMessage={errors.title}
          maxLength={NEWS_TITLE_MAX}
        />

        <Textarea
          label="Description"
          placeholder="What students need to know…"
          value={description}
          onChangeText={setDescription}
          errorMessage={errors.description}
          maxLength={NEWS_DESCRIPTION_MAX}
          rows={4}
          autoGrow
          maxRows={8}
        />

        <Field label="Place" optional>
          <BuildingChoices campusId={campusId} selected={buildingId} onSelect={setBuildingId} />
          {buildingId ? (
            <Input
              accessibilityLabel="Room or spot (optional)"
              placeholder="Room or spot (optional), e.g. Library"
              value={spot}
              onChangeText={setSpot}
              maxLength={NEWS_SPOT_MAX}
            />
          ) : null}
        </Field>

        <Field label="Date" optional error={errors.to}>
          <DateModes value={dateMode} onChange={setDateMode} />
          {dateMode !== 'none' ? (
            <View style={styles.days}>
              <DatePicker
                selected={from}
                onSelect={(next) => next && pickFrom(startOfDay(next))}
                minDate={today}
                maxDate={addDays(today, MAX_DAYS_AHEAD)}
                weekStartsOn={1}
                locale="en-GB"
                presentation="bottom-sheet">
                <DayField caption={dateMode === 'one' ? 'Day' : 'From'} day={from} />
              </DatePicker>
              {dateMode === 'several' ? (
                <DatePicker
                  selected={to}
                  onSelect={(next) => next && setTo(startOfDay(next))}
                  minDate={addDays(from, 1)}
                  maxDate={addDays(today, MAX_DAYS_AHEAD)}
                  weekStartsOn={1}
                  locale="en-GB"
                  presentation="bottom-sheet">
                  <DayField caption="To" day={to} invalid={!!errors.to} />
                </DatePicker>
              ) : null}
            </View>
          ) : null}
        </Field>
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
          accessibilityLabel="Publish now"
          accessibilityState={{ busy: saving, disabled: saving }}
          pressScale={0.98}
          onPress={submit}
          style={[styles.submit, { backgroundColor: theme.eventFab }]}>
          {saving ? (
            <ActivityIndicator color={theme.onEventFab} />
          ) : (
            <>
              <Send size={18} color={theme.onEventFab} strokeWidth={2.25} />
              <Text style={[styles.submitText, { color: theme.onEventFab }]}>Publish now</Text>
            </>
          )}
        </AnimatedPressable>
        <Text style={[styles.footnote, { color: theme.textSecondary }]}>
          {`Everyone on ${campusName ?? 'your campus'} sees it right away.`}
        </Text>
      </View>
    </>
  );
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

type FieldProps = {
  label: string;
  optional?: boolean;
  error?: string;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/** Un'etichetta sopra un gruppo di controlli, con l'eventuale errore sotto. */
function Field({ label, optional, error, style, children }: FieldProps) {
  const theme = useTheme();
  return (
    <View style={[styles.field, style]}>
      <Text style={[styles.label, { color: theme.text }]}>
        {label}
        {optional ? (
          <Text style={[styles.optional, { color: theme.textSecondary }]}> (optional)</Text>
        ) : null}
      </Text>
      {children}
      {error ? (
        <Text accessibilityLiveRegion="polite" style={[styles.error, { color: theme.danger }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const MODES: { value: NewsDateMode; label: string }[] = [
  { value: 'none', label: 'No date' },
  { value: 'one', label: 'One day' },
  { value: 'several', label: 'Several days' },
];

/** Nessuna data, un giorno o più giorni: tre segmenti, quello scelto indaco. */
type DateModesProps = {
  value: NewsDateMode;
  onChange: (mode: NewsDateMode) => void;
};

function DateModes({ value, onChange }: DateModesProps) {
  const theme = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      style={[styles.modes, { backgroundColor: theme.eventChoice }]}>
      {MODES.map((mode) => {
        const selected = mode.value === value;
        return (
          <AnimatedPressable
            key={mode.value}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={mode.label}
            pressScale={0.97}
            onPress={() => onChange(mode.value)}
            style={[styles.mode, selected ? { backgroundColor: theme.eventChoiceActive } : null]}>
            <Text
              numberOfLines={1}
              style={[
                styles.modeText,
                { color: selected ? theme.onEventChoiceActive : theme.onEventChoice },
              ]}>
              {mode.label}
            </Text>
          </AnimatedPressable>
        );
      })}
    </View>
  );
}

type DayFieldProps = {
  caption: string;
  day: Date;
  invalid?: boolean;
  /** Lo passa il DatePicker di PanelUI per aprire il calendario. */
  onPress?: () => void;
};

/** Il campo che apre il calendario: sembra un input, è un bottone. */
function DayField({ caption, day, invalid, onPress }: DayFieldProps) {
  const theme = useTheme();
  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={`${caption}: ${shortDate(day)}`}
      pressScale={0.98}
      onPress={onPress}
      style={[
        styles.picker,
        {
          backgroundColor: theme.eventField,
          borderColor: invalid ? theme.danger : theme.eventFieldBorder,
        },
      ]}>
      <CalendarDays size={18} color={theme.primary} strokeWidth={2} />
      <View style={styles.pickerTexts}>
        <Text style={[styles.pickerCaption, { color: theme.textSecondary }]}>{caption}</Text>
        <Text numberOfLines={1} style={[styles.pickerText, { color: theme.text }]}>
          {shortDate(day)}
        </Text>
      </View>
    </AnimatedPressable>
  );
}

type BuildingChoicesProps = {
  campusId: string;
  selected: string | null;
  onSelect: (buildingId: string | null) => void;
};

/** Gli edifici del campus (dai pin della mappa), più "No place" per una news generale. */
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
      <Choice label="No place" selected={selected === null} onPress={() => onSelect(null)} />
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

type ChoiceProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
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
  noCampus: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    padding: 28,
    paddingTop: 40,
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
  optional: {
    fontFamily: Fonts.regular,
    fontSize: 13,
  },
  error: {
    fontFamily: Fonts.regular,
    fontSize: 13,
  },
  modes: {
    flexDirection: 'row',
    gap: 2,
    padding: 3,
    borderRadius: 14,
  },
  mode: {
    flex: 1,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeText: {
    fontFamily: Fonts.semibold,
    fontSize: 13,
  },
  days: {
    flexDirection: 'row',
    gap: 12,
  },
  picker: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 54,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  pickerTexts: {
    flex: 1,
  },
  pickerCaption: {
    fontFamily: Fonts.regular,
    fontSize: 11,
  },
  pickerText: {
    fontFamily: Fonts.medium,
    fontSize: 15,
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
});
