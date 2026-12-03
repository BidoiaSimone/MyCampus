import { router, useLocalSearchParams } from 'expo-router';
import { Stack } from 'expo-router/stack';

import { AsyncView } from '@/components/async-view';
import { OptionCard } from '@/components/option-card';
import { OptionList } from '@/components/option-list';
import { fetchBuildingWithPlaces } from '@/data/places';
import { useAsync } from '@/hooks/use-async';
import { countPlaces } from '@/utils/building-services';
import { floorName, formatFloor } from '@/utils/format-floor';

/**
 * Tutti i luoghi di un edificio ("See all places"), dal piano più basso.
 * Con `floor` (da "See all floors") solo quelli di quel piano.
 */
export default function BuildingPlacesScreen() {
  const { id, floor } = useLocalSearchParams<{ id: string; floor?: string }>();
  const building = useAsync(() => fetchBuildingWithPlaces(id), [id]);

  return (
    <>
      <Stack.Screen options={{ title: building.data?.name ?? '' }} />
      <AsyncView {...building}>
        {(data) => {
          const level = floor === undefined ? null : Number(floor);
          const places =
            level === null ? data.places : data.places.filter((place) => place.floor === level);
          const onFloor = data.floors.find((item) => item.level === level);
          return (
            <OptionList
              heading={onFloor ? floorName(onFloor) : 'All places'}
              hint={
                places.length === 0
                  ? level === null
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
                    level === null ? formatFloor(place.floor) : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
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
