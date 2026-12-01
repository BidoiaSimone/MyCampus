import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';

import { ProfileProvider } from '@/hooks/use-profile';
import { useTheme } from '@/hooks/use-theme';

/**
 * La guida del campus: raggiungibile solo dopo l'accesso (vedi src/app/_layout.tsx).
 * Il profilo (con il campus scelto) è caricato qui una volta e condiviso da tutte le schermate.
 */
export default function AppLayout() {
  const theme = useTheme();

  return (
    <ProfileProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.header },
          headerTintColor: theme.onHeader,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: theme.background },
        }}
      />
    </ProfileProvider>
  );
}
