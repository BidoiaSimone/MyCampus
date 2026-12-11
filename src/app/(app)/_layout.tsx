import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';

import { ProfileProvider, useProfile } from '@/hooks/use-profile';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { canReview } from '@/utils/roles';

/**
 * La guida del campus: raggiungibile solo dopo l'accesso (vedi src/app/_layout.tsx).
 * Il profilo (con il campus scelto) è caricato qui una volta e condiviso da tutte le schermate.
 */
export default function AppLayout() {
  return (
    <ProfileProvider>
      <StatusBar style="light" />
      <AppStack />
    </ProfileProvider>
  );
}

function AppStack() {
  const theme = useTheme();
  const { profile } = useProfile();
  const sheet = {
    presentation: 'formSheet',
    sheetAllowedDetents: 'fitToContents',
    sheetGrabberVisible: true,
    sheetCornerRadius: 32,
    headerShown: false,
    contentStyle: { backgroundColor: theme.background },
  } as const;

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.header },
        headerTintColor: theme.onHeader,
        headerTitleStyle: { fontFamily: Fonts.semibold },
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: theme.background },
      }}>
      {/* La home disegna la sua intestazione (icona dell'app, campus, profilo). */}
      <Stack.Screen name="index" options={{ headerShown: false }} />
      {/* Anche il profilo: il blocco indaco con indietro, avatar e nome. */}
      <Stack.Screen name="profile" options={{ headerShown: false }} />
      {/* Ricerca guidata, passi 1 e 2: il blocco indaco con i passi e il titolo giallo. */}
      <Stack.Screen name="search/index" options={{ headerShown: false }} />
      <Stack.Screen name="search/[category]/index" options={{ headerShown: false }} />
      {/* Cambio campus: una schermata normale (non uno sheet), così niente si trascina. */}
      <Stack.Screen name="change-campus" options={{ title: 'Campus' }} />
      {/* Mappa grande: indaco con il nome del campus accanto a indietro e la pianta in cornice. */}
      <Stack.Screen name="map" options={{ headerShown: false }} />
      {/* Edificio: il blocco indaco con nome, indirizzo e la foto a cavallo. */}
      <Stack.Screen name="building/[id]/index" options={{ headerShown: false }} />
      {/* Piani: lo stesso blocco indaco, con la pulsantiera dei livelli. */}
      <Stack.Screen name="building/[id]/floors" options={{ headerShown: false }} />
      {/* Un piano: il blocco indaco col nome del piano, la piantina a cavallo e i luoghi. */}
      <Stack.Screen name="building/[id]/floor/[floorId]" options={{ headerShown: false }} />
      {/* La piantina di un piano a tutto schermo, su indaco come la mappa grande. */}
      <Stack.Screen name="floor-plan" options={{ headerShown: false }} />
      {/* Un luogo: lo stesso blocco indaco delle pagine di eventi e news. */}
      <Stack.Screen name="place/[id]" options={{ headerShown: false }} />
      {/* Eventi e "New event": il blocco indaco con il titolo giallo, come la ricerca. */}
      <Stack.Screen name="events/index" options={{ headerShown: false }} />
      <Stack.Screen name="events/new" options={{ headerShown: false }} />
      {/* Pagina di un evento e News: stesso blocco indaco con il titolo giallo. */}
      <Stack.Screen name="events/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="news/index" options={{ headerShown: false }} />
      <Stack.Screen name="news/[id]" options={{ headerShown: false }} />
      {/* "To review": esiste solo per moderatori e admin. Per gli altri la rotta non c'è
            (la navigazione e basta: i permessi veri li controlla il database). */}
      <Stack.Protected guard={canReview(profile?.role)}>
        <Stack.Screen name="review/index" options={{ headerShown: false }} />
        {/* La revisione di un luogo o di un evento: modale a tutta altezza, si chiude in basso. */}
        <Stack.Screen
          name="review/item"
          options={{
            presentation: 'modal',
            headerShown: false,
            contentStyle: { backgroundColor: theme.eventSheet },
          }}
        />
        {/* "Post news": le news le pubblicano solo moderatori e admin. */}
        <Stack.Screen name="news/new" options={{ headerShown: false }} />
        {/* Conferma per cancellare un evento o una news, dalla loro pagina. */}
        <Stack.Screen name="delete" options={sheet} />
      </Stack.Protected>
      {/* Sheet di conferma: alti quanto il loro contenuto. */}
      <Stack.Screen name="sign-out" options={sheet} />
    </Stack>
  );
}
