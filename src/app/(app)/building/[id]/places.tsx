import { router, useLocalSearchParams } from 'expo-router';
import { Stack } from 'expo-router/stack';

import { AsyncView } from '@/components/async-view';
import { OptionCard } from '@/components/option-card';
import { OptionList } from '@/components/option-list';
import { fetchBuildingWithPlaces } from '@/data/places';
import { useAsync } from '@/hooks/use-async';
import { countPlaces } from '@/utils/building-services';
import { floorName, placeFloorName } from '@/utils/format-floor';

/**
 * Tutti i luoghi di un edificio ("See all places"), dal piano più basso.
 * Con `floor` (da "See all floors", è l'id del piano) solo quelli di quel piano.
 */
export default function BuildingPlacesScreen() {
  const { id, floor } = useLocalSearchParams<{ id: string; floor?: string }>();
  const building = useAsync(() => fetchBuildingWithPlaces(id), [id]);

  return (
    <>
      <Stack.Screen options={{ title: building.data?.name ?? '' }} />
      <AsyncView {...building}>
        {(data) => {
          const floorId = floor === undefined ? null : Number(floor);
          const places =
            floorId === null
              ? data.places
              : data.places.filter((place) => place.floor_id === floorId);
          const onFloor = data.floors.find((item) => item.id === floorId);
          return (
            <OptionList
              heading={onFloor ? floorName(onFloor) : 'All places'}
              hint={
                places.length === 0
                  ? floorId === null
                    ? 'No places in this building yet.'
                    : 'No places on this floor yet.'
                  : `${countPlaces(places.length)} in ${data.name}`
              }
              items={places}
              keyOf={(place) => place.id}
              renderItem={(place) => (
                <OptionCard
                  title={place.name}
                  icon={place.category.icon}
                  subtitle={[
                    place.category.label_en,
                    place.room_code,
                    floorId === null ? placeFloorName(place) : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                  verified={place.is_verified}
                  onPress={() => router.push({ pathname: '/place/[id]', params: { id: place.id } })}
                />
              )}
            />
          );
        }}
      </AsyncView>
    </>
  );
}
