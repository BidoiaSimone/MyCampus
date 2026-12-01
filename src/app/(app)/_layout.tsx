import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';

import { useTheme } from '@/hooks/use-theme';

/** La guida del campus: raggiungibile solo dopo l'accesso (vedi src/app/_layout.tsx). */
export default function AppLayout() {
  const theme = useTheme();

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.header },
          headerTintColor: theme.onHeader,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: theme.background },
        }}
      />
    </>
  );
}
