import { router, useLocalSearchParams } from 'expo-router';
import { Stack } from 'expo-router/stack';

import { AsyncView } from '@/components/async-view';
import { OptionCard } from '@/components/option-card';
import { OptionList } from '@/components/option-list';
import { fetchBuildingWithPlaces } from '@/data/places';
import { useAsync } from '@/hooks/use-async';
import { countPlaces } from '@/utils/building-services';
import { floorName } from '@/utils/format-floor';

/** I piani di un edificio ("See all floors"), dal più basso: toccandone uno si vedono i suoi luoghi. */
export default function BuildingFloorsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const building = useAsync(() => fetchBuildingWithPlaces(id), [id]);

  return (
    <>
      <Stack.Screen options={{ title: building.data?.name ?? '' }} />
      <AsyncView {...building}>
        {(data) => (
          <OptionList
            heading="Floors"
            hint={
              data.floors.length === 0
                ? 'No floors listed for this building yet.'
                : `${data.floors.length} ${data.floors.length === 1 ? 'floor' : 'floors'} in ${data.name}`
            }
            items={data.floors}
            keyOf={(floor) => String(floor.level)}
            renderItem={(floor) => {
              const count = data.places.filter((place) => place.floor === floor.level).length;
              return (
                <OptionCard
                  title={floorName(floor)}
                  subtitle={count === 0 ? 'No places yet' : countPlaces(count)}
                  onPress={() =>
                    router.push({
                      pathname: '/building/[id]/places',
                      params: { id: data.id, floor: String(floor.level) },
                    })
                  }
                />
              );
            }}
          />
        )}
      </AsyncView>
    </>
  );
}
