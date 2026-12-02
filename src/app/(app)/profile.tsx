import { Stack } from 'expo-router/stack';
import { Button } from 'panelui-native/components/button';
import { Input } from 'panelui-native/components/input';
import { RadioGroup } from 'panelui-native/components/radio-group';
import { Skeleton } from 'panelui-native/components/skeleton';
import { Typography } from 'panelui-native/components/typography';
import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/async-view';
import { InlineError } from '@/components/inline-error';
import { signOut } from '@/data/auth';
import { fetchCampuses } from '@/data/campuses';
import type { Profile, UserRole } from '@/data/types';
import { useAsync } from '@/hooks/use-async';
import { useProfile } from '@/hooks/use-profile';
import { useSession } from '@/hooks/use-session';
import { Spacing } from '@/theme';
import { authErrorMessage } from '@/utils/auth-errors';
import { MAX_NAME_LENGTH, normalizeName, validateName } from '@/utils/auth-validation';

const SAVE_ERROR = 'Couldn’t save. Check your connection and try again.';

/** Profilo: i dati dell'account (nome modificabile), il campus, l'uscita. */
export default function ProfileScreen() {
  const { status, profile, error, retry } = useProfile();

  return (
    <>
      <Stack.Screen options={{ title: 'Profile' }} />
      <AsyncView status={status} data={profile} error={error} retry={retry}>
        {(data) => (
          <ScrollView
            contentInsetAdjustmentBehavior="automatic"
            automaticallyAdjustKeyboardInsets
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.content}>
            <AccountSection profile={data} />
            <CampusSection campusId={data.campus_id} />
            <SignOutSection />
          </ScrollView>
        )}
      </AsyncView>
    </>
  );
}

function SectionHeader({ title, description }: { title: string; description?: string }) {
  return (
    <View className="gap-1">
      <Typography type="h4">{title}</Typography>
      {description ? (
        <Typography type="body-sm" className="text-muted-foreground">
          {description}
        </Typography>
      ) : null}
    </View>
  );
}

const ROLE_LABELS: Record<UserRole, string> = {
  student: 'Student',
  moderator: 'Moderator',
  admin: 'Admin',
};

/** Nome (modificabile), email e ruolo. Email e ruolo non si cambiano da qui. */
function AccountSection({ profile }: { profile: Profile }) {
  const { session } = useSession();
  const { update } = useProfile();
  const [name, setName] = useState(profile.display_name ?? '');
  const [nameError, setNameError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const changed = normalizeName(name) !== (profile.display_name ?? '');

  async function saveName() {
    const invalid = validateName(name);
    setNameError(invalid);
    if (invalid || !changed) return;

    setSaving(true);
    try {
      await update({ display_name: normalizeName(name) });
      setName(normalizeName(name));
    } catch {
      setNameError(SAVE_ERROR);
    } finally {
      setSaving(false);
    }
  }

  return (
    <View className="gap-4 rounded-2xl bg-surface p-4">
      <View className="gap-2">
        <Input
          variant="filled"
          label="Name"
          placeholder="How should we call you?"
          value={name}
          onChangeText={(value) => {
            setName(value);
            setNameError(undefined);
          }}
          errorMessage={nameError}
          maxLength={MAX_NAME_LENGTH}
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          returnKeyType="done"
          onSubmitEditing={saveName}
        />
        {changed ? (
          <View className="flex-row justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              disabled={saving}
              onPress={() => {
                setName(profile.display_name ?? '');
                setNameError(undefined);
              }}>
              Cancel
            </Button>
            <Button size="sm" loading={saving} onPress={saveName}>
              Save name
            </Button>
          </View>
        ) : null}
      </View>

      <InfoRow label="Email" value={session?.user.email ?? '—'} />
      <InfoRow label="Role" value={ROLE_LABELS[profile.role]} />
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-baseline justify-between gap-3">
      <Typography type="body-sm" className="text-muted-foreground">
        {label}
      </Typography>
      <Typography type="body-sm" className="shrink text-right" numberOfLines={1}>
        {value}
      </Typography>
    </View>
  );
}

/** La scelta del campus: si salva appena si tocca un'opzione. */
function CampusSection({ campusId }: { campusId: string | null }) {
  const campuses = useAsync(fetchCampuses, []);
  const { update } = useProfile();
  const [error, setError] = useState<string>();

  async function choose(id: string) {
    if (id === campusId) return;
    setError(undefined);
    try {
      await update({ campus_id: id });
    } catch {
      setError(SAVE_ERROR);
    }
  }

  let body: ReactNode;
  if (campuses.status === 'loading') {
    body = <Skeleton className="h-16 rounded-2xl" label="Loading the campuses" />;
  } else if (campuses.status === 'error') {
    body = <InlineError message="Couldn’t load the campuses." onRetry={campuses.retry} />;
  } else if (campuses.data.length === 0) {
    body = (
      <Typography type="body-sm" className="text-muted-foreground">
        There are no campuses yet. Ask the MyCampus team.
      </Typography>
    );
  } else {
    body = (
      <RadioGroup variant="card" value={campusId ?? undefined} onValueChange={choose}>
        {campuses.data.map((campus) => (
          <RadioGroup.Item
            key={campus.id}
            value={campus.id}
            label={campus.name}
            description={campus.address ?? undefined}
          />
        ))}
      </RadioGroup>
    );
  }

  return (
    <View className="gap-3">
      <SectionHeader
        title="Your campus"
        description={
          campusId ? 'You can change it whenever you like.' : 'Pick the campus you study at to start.'
        }
      />
      {body}
      {error ? (
        <Typography type="body-sm" className="text-destructive-foreground">
          {error}
        </Typography>
      ) : null}
    </View>
  );
}

function SignOutSection() {
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string>();

  async function handleSignOut() {
    setError(undefined);
    setSigningOut(true);
    try {
      await signOut();
      // La sessione si chiude e le route protette riportano alla schermata accedi/registrati.
    } catch (err) {
      setError(authErrorMessage(err));
      setSigningOut(false);
    }
  }

  return (
    <View className="gap-2">
      {error ? (
        <Typography type="body-sm" className="text-destructive-foreground">
          {error}
        </Typography>
      ) : null}
      <Button variant="outline" loading={signingOut} onPress={handleSignOut}>
        Sign out
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: Spacing.md,
    gap: Spacing.xl,
  },
});
