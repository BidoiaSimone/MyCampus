import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';

import { useOnboarding } from '@/hooks/use-onboarding';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';

// Sotto accesso, registrazione e conferma c'è sempre la scelta accedi/registrati, anche se
// ci si arriva da un link diretto: così "indietro" porta sempre lì.
export const unstable_settings = { anchor: 'welcome' };

/**
 * Schermate per chi non ha ancora fatto l'accesso.
 * La presentazione compare solo la prima volta: quando viene segnata come vista, la sua guard
 * diventa falsa ed Expo Router torna da solo all'ancora, cioè `welcome`.
 */
export default function AuthLayout() {
  const theme = useTheme();
  const { seen } = useOnboarding();

  return (
    <>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          title: '',
          headerStyle: { backgroundColor: theme.background },
          headerTintColor: theme.primary,
          headerTitleStyle: { fontFamily: Fonts.semibold },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: theme.background },
        }}>
        <Stack.Protected guard={!seen}>
          <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
        </Stack.Protected>
        <Stack.Screen name="welcome" options={{ headerShown: false }} />
        <Stack.Screen name="sign-in" />
        <Stack.Screen name="sign-up" />
      </Stack>
    </>
  );
}
