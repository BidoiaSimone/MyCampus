import { router } from 'expo-router';
import { LogOut } from 'lucide-react-native';
import { Button } from 'panelui-native/components/button';
import { Typography } from 'panelui-native/components/typography';
import { useState } from 'react';
import { View } from 'react-native';

import { signOut } from '@/data/auth';
import { useTheme } from '@/hooks/use-theme';
import { authErrorMessage } from '@/utils/auth-errors';

/**
 * Sheet di conferma del sign out (si apre dal profilo, vedi src/app/(app)/_layout.tsx).
 * Dopo l'uscita la sessione si chiude e le route protette portano alla schermata accedi/registrati,
 * quindi lo sheet sparisce da solo.
 */
export default function SignOutSheet() {
  const theme = useTheme();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string>();

  async function confirm() {
    setError(undefined);
    setSigningOut(true);
    try {
      await signOut();
    } catch (err) {
      setError(authErrorMessage(err));
      setSigningOut(false);
    }
  }

  return (
    <View className="items-center gap-4 px-5 pb-6 pt-9">
      <View
        className="h-16 w-16 items-center justify-center rounded-full"
        style={{ backgroundColor: theme.dangerSoft }}>
        <LogOut size={28} color={theme.danger} strokeWidth={2} />
      </View>

      <View className="items-center gap-2">
        <Typography type="h4" className="text-center">
          Sign out of MyCampus?
        </Typography>
        <Typography type="body-sm" className="max-w-80 text-center text-muted-foreground">
          You’ll need your email and password to get back in. Your name and campus stay saved on
          your account.
        </Typography>
      </View>

      {error ? (
        <Typography type="body-sm" className="text-center text-destructive-foreground">
          {error}
        </Typography>
      ) : null}

      <View className="mt-2 gap-2.5 self-stretch">
        <Button variant="destructive" size="lg" fullWidth loading={signingOut} onPress={confirm}>
          Sign out
        </Button>
        <Button
          variant="secondary"
          size="lg"
          fullWidth
          disabled={signingOut}
          onPress={() => router.back()}>
          Cancel
        </Button>
      </View>
    </View>
  );
}
