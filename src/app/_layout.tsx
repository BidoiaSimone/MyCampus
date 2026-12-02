import '../global.css';

import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, SplashScreen, ThemeProvider } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { PanelUIProvider } from 'panelui-native/provider';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { useOnboarding } from '@/hooks/use-onboarding';
import { FONT_FILES } from '@/lib/fonts';
import { SessionProvider, useSession } from '@/hooks/use-session';
import { useTheme } from '@/hooks/use-theme';

// Lo splash resta finché non sappiamo se c'è una sessione salvata e finché Sora non è caricato:
// niente lampo della schermata di login né del font di sistema.
SplashScreen.preventAutoHideAsync().catch(() => {
  // Sul web non c'è splash.
});

export default function RootLayout() {
  const scheme = useColorScheme();
  // Se il font non si carica si va avanti lo stesso: il testo usa il font di sistema.
  const [fontsLoaded, fontError] = useFonts(FONT_FILES);

  if (!fontsLoaded && !fontError) return null;

  return (
    <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
      <PanelUIProvider>
        <SessionProvider>
          <RootNavigator />
        </SessionProvider>
      </PanelUIProvider>
    </ThemeProvider>
  );
}

/**
 * Due gruppi di schermate, mai visibili insieme:
 * - (app): la guida del campus, solo con una sessione aperta;
 * - (auth): presentazione, scelta, accesso e registrazione, solo senza sessione.
 * Quando la sessione cambia (login, logout, token scaduto) Expo Router cancella la cronologia del
 * gruppo vecchio e apre l'altro: senza sessione la presentazione (la prima volta) o la scelta
 * accedi/registrati, con la sessione la home.
 * Attenzione: è solo navigazione. I dati li protegge il database (RLS), non questo file.
 */
function RootNavigator() {
  const theme = useTheme();
  const { isLoading, session } = useSession();
  const { seen: onboardingSeen } = useOnboarding();

  useEffect(() => {
    if (!isLoading) SplashScreen.hide();
  }, [isLoading]);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.background },
      }}>
      <Stack.Protected guard={!!session} redirectTo={onboardingSeen ? '/welcome' : '/onboarding'}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={!session}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}
