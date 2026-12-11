import { router } from 'expo-router';
import { useState } from 'react';

import { AsyncView } from '@/components/async-view';
import { BuildingChips } from '@/components/building-chips';
import { DraggableMap } from '@/components/draggable-map';
import { MapFrame } from '@/components/map-frame';
import { NoCampus } from '@/components/no-campus';
import { fetchCampusMap } from '@/data/campus-map';
import { useAsync } from '@/hooks/use-async';
import { useProfile } from '@/hooks/use-profile';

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
      <MapFrame title="Campus map">
        <NoCampus onChoose={() => router.push('/profile')} />
      </MapFrame>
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
    <MapFrame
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
    </MapFrame>
  );
}
