import { router } from 'expo-router';
import { Stack } from 'expo-router/stack';

import { AsyncView } from '@/components/async-view';
import { NoCampus } from '@/components/no-campus';
import { ZoomableMap } from '@/components/zoomable-map';
import { fetchCampusMap } from '@/data/campus-map';
import { useAsync } from '@/hooks/use-async';
import { useProfile } from '@/hooks/use-profile';

/** La mappa grande del campus scelto nel profilo. Toccando un pin si vedono i luoghi dell'edificio. */
export default function MapScreen() {
  const { profile } = useProfile();
  const campusId = profile?.campus_id;

  if (!campusId) {
    return (
      <>
        <Stack.Screen options={{ title: 'Campus map' }} />
        <NoCampus onChoose={() => router.push('/change-campus')} />
      </>
    );
  }
  return <CampusMapScreen campusId={campusId} />;
}

function CampusMapScreen({ campusId }: { campusId: string }) {
  const map = useAsync(() => fetchCampusMap(campusId), [campusId]);

  return (
    <>
      <Stack.Screen options={{ title: map.data?.name ?? 'Campus map' }} />
      <AsyncView
        {...map}
        isEmpty={(data) => data === null}
        emptyMessage="There’s no map for this campus yet.">
        {(data) =>
          data ? (
            <ZoomableMap
              map={data}
              onPinPress={(pin) =>
                router.push({ pathname: '/building/[id]', params: { id: pin.buildingId } })
              }
            />
          ) : null
        }
      </AsyncView>
    </>
  );
}
