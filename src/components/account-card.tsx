import { Pencil } from 'lucide-react-native';
import { Button } from 'panelui-native/components/button';
import { Input } from 'panelui-native/components/input';
import { Typography } from 'panelui-native/components/typography';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { useState } from 'react';
import { View } from 'react-native';

import type { Profile, UserRole } from '@/data/types';
import { useProfile } from '@/hooks/use-profile';
import { useTheme } from '@/hooks/use-theme';
import { MAX_NAME_LENGTH, normalizeName, validateName } from '@/utils/auth-validation';

const SAVE_ERROR = 'Couldn’t save. Check your connection and try again.';

const ROLE_LABELS: Record<UserRole, string> = {
  student: 'Student',
  moderator: 'Moderator',
  admin: 'Admin',
};

type AccountCardProps = {
  profile: Profile;
  email: string | undefined;
};

/**
 * La card bianca che sale sul blocco indaco: nome (con la matita si modifica qui dentro),
 * email e ruolo. Email e ruolo non si cambiano dall'app.
 */
export function AccountCard({ profile, email }: AccountCardProps) {
  const theme = useTheme();

  return (
    <View
      className="rounded-3xl px-4 py-1"
      style={{
        backgroundColor: theme.profileCard,
        shadowColor: theme.mapShadow,
        shadowOpacity: 0.12,
        shadowRadius: 24,
        shadowOffset: { width: 0, height: 10 },
        elevation: 6,
      }}>
      <NameRow profile={profile} />
      <View className="h-px bg-border" />
      <InfoRow label="Email" value={email ?? '—'} />
      <View className="h-px bg-border" />
      <View className="min-h-12 flex-row items-center justify-between py-2.5">
        <Typography type="body-sm" className="text-muted-foreground">
          Role
        </Typography>
        <View className="rounded-full bg-tonal px-3 py-1.5">
          <Typography type="body-xs" weight="semibold" style={{ color: theme.primary }}>
            {ROLE_LABELS[profile.role]}
          </Typography>
        </View>
      </View>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="min-h-12 flex-row items-center justify-between gap-3 py-2.5">
      <Typography type="body-sm" className="text-muted-foreground">
        {label}
      </Typography>
      <Typography type="body-sm" className="shrink text-right" numberOfLines={1}>
        {value}
      </Typography>
    </View>
  );
}

/** Il nome: si legge, e con la matita diventa un campo con Annulla/Salva. */
function NameRow({ profile }: { profile: Profile }) {
  const theme = useTheme();
  const { update } = useProfile();
  const saved = profile.display_name ?? '';
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(saved);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  function startEditing() {
    setName(saved);
    setError(undefined);
    setEditing(true);
  }

  async function save() {
    const invalid = validateName(name);
    setError(invalid);
    if (invalid) return;
    if (normalizeName(name) === saved) {
      setEditing(false);
      return;
    }

    setSaving(true);
    try {
      await update({ display_name: normalizeName(name) });
      setEditing(false);
    } catch {
      setError(SAVE_ERROR);
    } finally {
      setSaving(false);
    }
  }

  if (editing) {
    return (
      <View className="gap-2 py-3">
        <Input
          variant="filled"
          label="Name"
          placeholder="How should we call you?"
          value={name}
          onChangeText={(value) => {
            setName(value);
            setError(undefined);
          }}
          errorMessage={error}
          maxLength={MAX_NAME_LENGTH}
          autoFocus
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          returnKeyType="done"
          onSubmitEditing={save}
        />
        <View className="flex-row justify-end gap-2">
          <Button variant="ghost" size="sm" disabled={saving} onPress={() => setEditing(false)}>
            Cancel
          </Button>
          <Button size="sm" loading={saving} onPress={save}>
            Save name
          </Button>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-row items-center gap-3 py-3">
      <View className="flex-1 gap-0.5">
        <Typography type="body-xs" className="text-muted-foreground">
          Name
        </Typography>
        <Typography type="body" weight="medium" numberOfLines={1}>
          {saved || 'Add your name'}
        </Typography>
      </View>
      <AnimatedPressable
        accessibilityRole="button"
        accessibilityLabel="Edit name"
        pressScale={0.92}
        onPress={startEditing}
        className="h-11 w-11 items-center justify-center rounded-2xl bg-tonal">
        <Pencil size={18} color={theme.primary} strokeWidth={2} />
      </AnimatedPressable>
    </View>
  );
}
