import { router, useLocalSearchParams } from 'expo-router';
import { Stack } from 'expo-router/stack';

import { AsyncView } from '@/components/async-view';
import { BuildingPhoto } from '@/components/building-photo';
import { OptionCard } from '@/components/option-card';
import { OptionList } from '@/components/option-list';
import { fetchBuildingWithPlaces } from '@/data/places';
import { useAsync } from '@/hooks/use-async';
import { formatFloor } from '@/utils/format-floor';

/** Un edificio (dal suo pin sulla mappa): la sua foto, se c'è, e tutti i suoi luoghi dal piano più basso. */
export default function BuildingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const building = useAsync(() => fetchBuildingWithPlaces(id), [id]);

  return (
    <>
      <Stack.Screen options={{ title: building.data?.name ?? '' }} />
      <AsyncView {...building}>
        {(data) => (
          <OptionList
            media={data.photoUrl ? <BuildingPhoto uri={data.photoUrl} name={data.name} /> : undefined}
            heading={data.name}
            hint={
              data.places.length === 0
                ? 'No places in this building yet.'
                : `${data.places.length} ${data.places.length === 1 ? 'place' : 'places'}`
            }
            items={data.places}
            keyOf={(place) => place.id}
            renderItem={(place) => (
              <OptionCard
                title={place.name}
                icon={place.category.icon}
                subtitle={[place.category.label_en, place.room_code, formatFloor(place.floor)]
                  .filter(Boolean)
                  .join(' · ')}
                onPress={() => router.push({ pathname: '/place/[id]', params: { id: place.id } })}
              />
            )}
          />
        )}
      </AsyncView>
    </>
  );
}
