import { router, useLocalSearchParams } from 'expo-router';
import { Stack } from 'expo-router/stack';

import { AsyncView } from '@/components/async-view';
import { OptionCard } from '@/components/option-card';
import { OptionList } from '@/components/option-list';
import { ALL_BUILDINGS, fetchPlaces } from '@/data/places';
import { useAsync } from '@/hooks/use-async';
import { useProfile } from '@/hooks/use-profile';
import { placeFloorName } from '@/utils/format-floor';

/**
 * Ricerca guidata, passo 3: quale luogo?
 * Con `building` = `ALL_BUILDINGS` ("Show all" al passo 2) mostra i luoghi di tutti gli edifici,
 * con il nome dell'edificio sotto ognuno.
 */
export default function PlacesScreen() {
  const { category, building } = useLocalSearchParams<{ category: string; building: string }>();
  const all = building === ALL_BUILDINGS;
  const campusId = useProfile().profile?.campus_id ?? '';
  const places = useAsync(
    () =>
      campusId ? fetchPlaces(category, all ? null : building, campusId) : Promise.resolve([]),
    [category, building, campusId],
  );

  return (
    <>
      <Stack.Screen options={{ title: '' }} />
      <AsyncView
        {...places}
        isEmpty={(items) => items.length === 0}
        emptyMessage={all ? 'No places found.' : 'No places found in this building.'}>
        {(items) => (
          <OptionList
            heading={all ? 'All the places' : "Here's what we found"}
            items={items}
            keyOf={(place) => place.id}
            renderItem={(place) => (
              <OptionCard
                title={place.name}
                subtitle={[all ? place.building.name : null, place.room_code, placeFloorName(place)]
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
