import { router } from 'expo-router';
import { ArrowDown, Check, MapPin } from 'lucide-react-native';
import { Button } from 'panelui-native/components/button';
import { Skeleton } from 'panelui-native/components/skeleton';
import { Typography } from 'panelui-native/components/typography';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { InlineError } from '@/components/inline-error';
import { fetchCampuses } from '@/data/campuses';
import type { Campus } from '@/data/types';
import { useAsync } from '@/hooks/use-async';
import { useProfile } from '@/hooks/use-profile';
import { useTheme } from '@/hooks/use-theme';
import { campusSwitchAction } from '@/utils/campus-switch';

const SAVE_ERROR = 'Couldn’t save. Check your connection and try again.';

/**
 * Schermata in cui si cambia davvero il campus, in due passi: si sceglie dalla lista, poi si
 * conferma il passaggio "da → a". Chi non aveva ancora un campus salta la conferma.
 * Si apre solo dal profilo. È una schermata normale (non uno sheet) e i campus si possono solo
 * toccare: niente si trascina o si sposta. Salvando si torna dritti alla home (non al profilo
 * da cui si era partiti), che col profilo condiviso (useProfile) mostra già il nuovo campus.
 * "Keep current campus" invece torna semplicemente indietro.
 */
export default function ChangeCampusScreen() {
  const { profile, update } = useProfile();
  const campuses = useAsync(fetchCampuses, []);
  const currentId = profile?.campus_id ?? null;

  const [pickedId, setPickedId] = useState<string | null>(currentId);
  const [step, setStep] = useState<'pick' | 'confirm'>('pick');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const insets = useSafeAreaInsets();
  // La lista scorre solo se i campus non ci stanno nello spazio: altrimenti le card starebbero
  // ferme comunque, ma si potrebbero trascinare su e giù senza motivo.
  const [contentHeight, setContentHeight] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);
  const overflows = viewportHeight > 0 && contentHeight > viewportHeight;

  const current = campuses.data?.find((campus) => campus.id === currentId);
  const picked = campuses.data?.find((campus) => campus.id === pickedId);
  const action = campusSwitchAction(currentId, pickedId);

  async function save() {
    if (!pickedId) return;
    setError(undefined);
    setSaving(true);
    try {
      await update({ campus_id: pickedId });
      // Chiude cambio campus e profilo in un colpo solo e torna alla home ('/'): se la home
      // non fosse nella pila, dismissTo la apre al posto di questa schermata.
      router.dismissTo('/');
    } catch {
      setError(SAVE_ERROR);
      setSaving(false);
    }
  }

  function next() {
    if (action === 'confirm') setStep('confirm');
    else if (action === 'save') void save();
  }

  if (step === 'confirm' && current && picked) {
    return (
      <ConfirmStep
        from={current}
        to={picked}
        saving={saving}
        error={error}
        onConfirm={save}
        onKeep={() => router.back()}
      />
    );
  }

  let list: ReactNode;
  if (campuses.status === 'loading') {
    list = (
      <View className="gap-2.5">
        <Skeleton className="h-20 rounded-2xl" label="Loading the campuses" />
        <Skeleton className="h-20 rounded-2xl" />
      </View>
    );
  } else if (campuses.status === 'error') {
    list = <InlineError message="Couldn’t load the campuses." onRetry={campuses.retry} />;
  } else if (!campuses.data?.length) {
    list = (
      <Typography type="body-sm" className="text-muted-foreground">
        There are no campuses yet. Ask the MyCampus team.
      </Typography>
    );
  } else {
    list = (
      <ScrollView
        accessibilityRole="radiogroup"
        accessibilityLabel="Campuses"
        style={{ flexGrow: 0 }}
        contentContainerStyle={{ gap: 10 }}
        onLayout={(event) => setViewportHeight(event.nativeEvent.layout.height)}
        onContentSizeChange={(_, height) => setContentHeight(height)}
        scrollEnabled={overflows}
        showsVerticalScrollIndicator={overflows}
        bounces={false}
        overScrollMode="never">
        {campuses.data.map((campus) => (
          <CampusOption
            key={campus.id}
            campus={campus}
            current={campus.id === currentId}
            selected={campus.id === pickedId}
            onPress={() => {
              setPickedId(campus.id);
              setError(undefined);
            }}
          />
        ))}
      </ScrollView>
    );
  }

  let label = 'Pick a campus';
  if (action === 'confirm' && picked) label = `Switch to ${picked.name}`;
  else if (action === 'save' && picked) label = `Choose ${picked.name}`;
  else if (currentId) label = 'Pick a different campus';

  return (
    <View className="flex-1 gap-4 px-4 pt-6" style={{ paddingBottom: insets.bottom + 16 }}>
      <ScreenHeader
        title={currentId ? 'Change campus' : 'Choose your campus'}
        description="The map, the buildings and the search on your home follow the campus you pick."
      />
      <View className="flex-1">{list}</View>
      {error ? (
        <Typography type="body-sm" className="text-destructive-foreground">
          {error}
        </Typography>
      ) : null}
      <Button
        size="lg"
        fullWidth
        disabled={action === 'none'}
        loading={saving}
        onPress={next}>
        {label}
      </Button>
    </View>
  );
}

function ScreenHeader({ title, description }: { title: string; description: string }) {
  return (
    <View className="gap-1.5 px-1">
      <Typography type="h3" className="tracking-tight">
        {title}
      </Typography>
      <Typography type="body-sm" className="text-muted-foreground">
        {description}
      </Typography>
    </View>
  );
}

type CampusOptionProps = {
  campus: Campus;
  current: boolean;
  selected: boolean;
  onPress: () => void;
};

/**
 * Una card della lista: icona, nome, indirizzo (o "Current") e il pallino di selezione.
 * Si può solo toccare per sceglierla: nessuna animazione, niente che si muova.
 */
function CampusOption({ campus, current, selected, onPress }: CampusOptionProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={current ? `${campus.name}, your current campus` : campus.name}
      onPress={onPress}
      className="flex-row items-center gap-3 rounded-2xl p-3"
      style={{
        backgroundColor: theme.profileCard,
        borderWidth: selected ? 2 : 1.5,
        borderColor: selected ? theme.primary : theme.border,
      }}>
      <View
        className={`h-12 w-12 items-center justify-center rounded-xl ${
          selected ? 'bg-sunflower-soft' : 'bg-tonal'
        }`}>
        <MapPin size={22} color={selected ? theme.searchIcon : theme.primary} strokeWidth={2} />
      </View>
      <View className="flex-1 gap-1">
        <Typography type="body" weight="semibold" numberOfLines={2}>
          {campus.name}
        </Typography>
        {current ? (
          <View className="self-start rounded-full bg-tonal px-2 py-0.5">
            <Typography type="body-xs" weight="semibold" style={{ color: theme.primary }}>
              Current
            </Typography>
          </View>
        ) : campus.address ? (
          <Typography type="body-xs" className="text-muted-foreground" numberOfLines={1}>
            {campus.address}
          </Typography>
        ) : null}
      </View>
      {selected ? (
        <View
          className="h-6 w-6 items-center justify-center rounded-full"
          style={{ backgroundColor: theme.primary }}>
          <Check size={14} color={theme.onPrimary} strokeWidth={3} />
        </View>
      ) : (
        <View className="h-6 w-6 rounded-full" style={{ borderWidth: 2, borderColor: theme.border }} />
      )}
    </Pressable>
  );
}

type ConfirmStepProps = {
  from: Campus;
  to: Campus;
  saving: boolean;
  error: string | undefined;
  onConfirm: () => void;
  onKeep: () => void;
};

/** Secondo passo: "da → a", cosa cambia, e i due pulsanti. */
function ConfirmStep({ from, to, saving, error, onConfirm, onKeep }: ConfirmStepProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 gap-4 px-5 pt-6" style={{ paddingBottom: insets.bottom + 16 }}>
      <Typography type="h4" className="tracking-tight">
        Switch campus?
      </Typography>

      <View accessible accessibilityLabel={`From ${from.name} to ${to.name}`}>
        <View className="gap-0.5 rounded-2xl bg-surface px-3.5 py-3">
          <Typography type="body-xs" className="text-muted-foreground">
            From
          </Typography>
          <Typography type="body" weight="semibold" className="text-muted-foreground">
            {from.name}
          </Typography>
        </View>
        <View
          className="z-10 -my-3 h-9 w-9 items-center justify-center self-center rounded-full bg-sunflower"
          style={{ borderWidth: 3, borderColor: theme.background }}>
          <ArrowDown size={18} color={theme.onAccent} strokeWidth={2.5} />
        </View>
        <View className="gap-0.5 rounded-2xl bg-primary px-3.5 py-3">
          <Typography type="body-xs" className="text-primary-foreground opacity-80">
            To
          </Typography>
          <Typography type="body" weight="semibold" className="text-primary-foreground">
            {to.name}
          </Typography>
        </View>
      </View>

      <View className="gap-2.5">
        <Typography type="body-sm" weight="semibold" className="text-muted-foreground">
          What changes
        </Typography>
        <ChangeRow>The map on your home</ChangeRow>
        <ChangeRow>The buildings and places in the search</ChangeRow>
        <Typography type="body-sm" className="text-muted-foreground">
          Your name and account stay the same. You can switch back at any time.
        </Typography>
      </View>

      {error ? (
        <Typography type="body-sm" className="text-destructive-foreground">
          {error}
        </Typography>
      ) : null}

      <View className="mt-auto gap-2.5">
        <Button size="lg" fullWidth loading={saving} onPress={onConfirm}>
          Switch campus
        </Button>
        <Button variant="secondary" size="lg" fullWidth disabled={saving} onPress={onKeep}>
          Keep current campus
        </Button>
      </View>
    </View>
  );
}

function ChangeRow({ children }: { children: string }) {
  const theme = useTheme();

  return (
    <View className="flex-row items-center gap-2.5">
      <Check size={18} color={theme.primary} strokeWidth={2.25} />
      <Typography type="body-sm" className="flex-1">
        {children}
      </Typography>
    </View>
  );
}
