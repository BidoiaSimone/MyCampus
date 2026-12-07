import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AsyncView } from '@/components/async-view';
import { BuildingChips } from '@/components/building-chips';
import { DraggableMap } from '@/components/draggable-map';
import { MapHero } from '@/components/map-hero';
import { NoCampus } from '@/components/no-campus';
import { fetchCampusMap } from '@/data/campus-map';
import { useAsync } from '@/hooks/use-async';
import { useProfile } from '@/hooks/use-profile';
import { useTheme } from '@/hooks/use-theme';

/**
 * La mappa grande del campus scelto nel profilo, tutta su indaco: in alto indietro e il nome del
 * campus in giallo, al centro la pianta in una cornice bianca (si trascina, non si ingrandisce),
 * in basso gli edifici da toccare per portarci la mappa. Toccando un pin si apre l'edificio.
 */
export default function MapScreen() {
  const { profile } = useProfile();
  const campusId = profile?.campus_id;

  if (!campusId) {
    return (
      <MapLayout title="Campus map">
        <NoCampus onChoose={() => router.push('/profile')} />
      </MapLayout>
    );
  }
  return <CampusMapScreen campusId={campusId} />;
}

/** L'edificio scelto dalla riga in basso; `n` cambia a ogni tocco, anche sullo stesso edificio. */
type Selection = { id: string; n: number };

function CampusMapScreen({ campusId }: { campusId: string }) {
  const map = useAsync(() => fetchCampusMap(campusId), [campusId]);
  const [selection, setSelection] = useState<Selection | null>(null);
  const selectedId = selection?.id ?? null;

  return (
    <MapLayout
      title={map.data?.name ?? 'Campus map'}
      footer={
        map.data && map.data.pins.length > 0 ? (
          <BuildingChips
            pins={map.data.pins}
            selectedId={selectedId}
            onSelect={(pin) =>
              setSelection((current) => ({ id: pin.buildingId, n: (current?.n ?? 0) + 1 }))
            }
          />
        ) : null
      }>
      <AsyncView
        {...map}
        isEmpty={(data) => data === null}
        emptyMessage="There’s no map for this campus yet.">
        {(data) =>
          data ? (
            <DraggableMap
              map={data}
              selectedId={selectedId}
              focusKey={selection?.n ?? 0}
              onRecenter={() => setSelection(null)}
              onPinPress={(pin) =>
                router.push({ pathname: '/building/[id]', params: { id: pin.buildingId } })
              }
            />
          ) : null
        }
      </AsyncView>
    </MapLayout>
  );
}

type MapLayoutProps = {
  title: string;
  /** Il contenuto della cornice: la mappa, o il caricamento, l'errore e i messaggi. */
  children: ReactNode;
  footer?: ReactNode;
};

/** Indaco, intestazione, cornice bianca che prende tutto lo spazio e, sotto, il `footer`. */
function MapLayout({ title, children, footer }: MapLayoutProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.screen,
        { backgroundColor: theme.mapHero, paddingBottom: insets.bottom + 12 },
      ]}>
      <MapHero title={title} onBack={() => router.back()} />
      <View
        style={[styles.frame, { backgroundColor: theme.mapFrame, shadowColor: theme.mapShadow }]}>
        <View style={[styles.inside, { backgroundColor: theme.background }]}>{children}</View>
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
