import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MapHero } from '@/components/map-hero';
import { useTheme } from '@/hooks/use-theme';

type MapFrameProps = {
  /** In giallo accanto a indietro: il nome del campus o del piano. */
  title: string;
  /** La riga piccola sopra il titolo; di solito 'Campus map'. */
  overline?: string;
  /** Il contenuto della cornice: la mappa, o il caricamento, l'errore e i messaggi. */
  children: ReactNode;
  footer?: ReactNode;
  /** Il fondo dentro la cornice, dove la pianta non arriva; di solito quello dell'app. */
  insideColor?: string;
};

/**
 * La schermata a tutto schermo di una pianta (mappa del campus o piantina di un piano): indaco,
 * intestazione con indietro, cornice bianca che prende tutto lo spazio e, sotto, il `footer`.
 */
export function MapFrame({ title, overline, children, footer, insideColor }: MapFrameProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.screen,
        { backgroundColor: theme.mapHero, paddingBottom: insets.bottom + 12 },
      ]}>
      <MapHero title={title} overline={overline} onBack={() => router.back()} />
      <View
        style={[styles.frame, { backgroundColor: theme.mapFrame, shadowColor: theme.mapShadow }]}>
        <View style={[styles.inside, { backgroundColor: insideColor ?? theme.background }]}>
          {children}
        </View>
      </View>
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  frame: {
    flex: 1,
    marginTop: 14,
    marginHorizontal: 10,
    padding: 12,
    borderRadius: 32,
    shadowOpacity: 0.4,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 14 },
    elevation: 10,
  },
  inside: {
    flex: 1,
    borderRadius: 22,
    overflow: 'hidden',
  },
  footer: {
    paddingTop: 14,
  },
});
