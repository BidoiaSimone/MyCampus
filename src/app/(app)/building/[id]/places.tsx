import { router, useLocalSearchParams } from 'expo-router';
import { Stack } from 'expo-router/stack';

import { AsyncView } from '@/components/async-view';
import { OptionCard } from '@/components/option-card';
import { OptionList } from '@/components/option-list';
import { fetchBuildingWithPlaces } from '@/data/places';
import { useAsync } from '@/hooks/use-async';
import { countPlaces } from '@/utils/building-services';
import { placeFloorName } from '@/utils/format-floor';

/**
 * Tutti i luoghi di un edificio ("See all places"), dal piano più basso.
 * I luoghi di un piano solo hanno la loro pagina (building/[id]/floor/[floorId]).
 */
export default function BuildingPlacesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const building = useAsync(() => fetchBuildingWithPlaces(id), [id]);

  return (
    <>
      <Stack.Screen options={{ title: building.data?.name ?? '' }} />
      <AsyncView {...building}>
        {(data) => (
          <OptionList
            heading="All places"
            hint={
              data.places.length === 0
                ? 'No places in this building yet.'
                : `${countPlaces(data.places.length)} in ${data.name}`
            }
            items={data.places}
            keyOf={(place) => place.id}
            renderItem={(place) => (
              <OptionCard
                title={place.name}
                icon={place.category.icon}
                subtitle={[place.category.label_en, place.room_code, placeFloorName(place)]
                  .filter(Boolean)
                  .join(' · ')}
                verified={place.is_verified}
                onPress={() => router.push({ pathname: '/place/[id]', params: { id: place.id } })}
              />
            )}
          />
        )}
      </AsyncView>
    </>
  );
}
