import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AsyncView } from '@/components/async-view';
import { BUILDING_SHEET_OVERLAP, BuildingHero } from '@/components/building-hero';
import { FloorPlaceCard, VerifiedLegend } from '@/components/floor-place-card';
import { FloorPlanCard, NO_FLOOR_PLAN_HEIGHT, NoFloorPlan } from '@/components/floor-plan';
import { PlaceChips, type PlaceChip } from '@/components/place-chips';
import { fetchFloor } from '@/data/places';
import type { FloorWithPlaces } from '@/data/types';
import { useAsync } from '@/hooks/use-async';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { countPlaces } from '@/utils/building-services';
import { floorName, formatFloor } from '@/utils/format-floor';
import { groupPlaces } from '@/utils/place-groups';

/** Di quanto la piantina entra nel blocco indaco (come la foto di un edificio). */
const PLAN_RISE = 110;
/** Senza piantina il riquadro è basso: entra solo un po' nell'indaco. */
const EMPTY_RISE = 58;
const ALL = 'all';

/**
 * Un piano di un edificio (da "See all floors" o dalla scheda di un luogo): il blocco indaco con
 * il nome del piano in giallo, la piantina a cavallo (o "No floor plan yet"), i filtri a chip con
 * gli stessi gruppi della ricerca guidata e i luoghi del piano. Scorre solo la lista.
 */
export default function FloorScreen() {
  const { floorId } = useLocalSearchParams<{ id: string; floorId: string }>();
  const floor = useAsync(() => fetchFloor(Number(floorId)), [floorId]);
  const theme = useTheme();
  const data = floor.data;

  return (
    <View style={[styles.screen, { backgroundColor: theme.buildingHero }]}>
      <BuildingHero
        building={data?.building}
        title={data ? floorName(data) : undefined}
        detail={data ? floorSummary(data) : undefined}
        withPhoto={false}
        rise={data ? (data.plan ? PLAN_RISE : EMPTY_RISE) : undefined}
        onBack={() => router.back()}
      />
      <View style={[styles.sheet, { backgroundColor: theme.buildingSheet }]}>
        <AsyncView {...floor}>{(loaded) => <FloorBody floor={loaded} />}</AsyncView>
      </View>
    </View>
  );
}

/** 'Basement 1 · 12 places'; se il piano non ha un nome suo, il numero è già nel titolo. */
function floorSummary(floor: FloorWithPlaces): string {
  const places = countPlaces(floor.places.length);
  return floor.label ? `${formatFloor(floor.level)} · ${places}` : places;
}

function FloorBody({ floor }: { floor: FloorWithPlaces }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const name = floorName(floor);
  const groups = useMemo(() => groupPlaces(floor.places), [floor.places]);
  const chips: PlaceChip[] = useMemo(
    () => [
      { key: ALL, title: 'All', count: floor.places.length },
      ...groups.map((group) => ({
        key: group.title,
        title: group.title,
        count: group.places.length,
      })),
    ],
    [floor.places.length, groups],
  );
  const [selected, setSelected] = useState(ALL);
  const group = groups.find((item) => item.title === selected);
  const places = group?.places ?? floor.places;
  const rise = floor.plan ? PLAN_RISE : EMPTY_RISE;

  return (
    <>
      <View style={[styles.media, { marginTop: -(rise - BUILDING_SHEET_OVERLAP) }]}>
        {floor.plan ? (
          <FloorPlanCard
            plan={floor.plan}
            floorName={name}
            maxHeight={176}
            caption="Tap the plan to see it full screen"
            onPress={() =>
              router.push({ pathname: '/floor-plan', params: { floor: String(floor.id) } })
            }
          />
        ) : (
          <View style={{ height: NO_FLOOR_PLAN_HEIGHT }}>
            <NoFloorPlan
              message={
                floor.places.length > 0
                  ? 'We’re drawing it. The places are all listed below.'
                  : 'We’re drawing it.'
              }
            />
          </View>
        )}
      </View>

      {floor.places.length === 0 ? (
        <Text style={[styles.empty, { color: theme.textSecondary }]}>
          No places on this floor yet.
        </Text>
      ) : (
        <>
          <View style={styles.chips}>
            <PlaceChips chips={chips} selected={selected} onSelect={setSelected} />
          </View>

          <View style={styles.listHeader}>
            <Text style={[styles.count, { color: theme.textSecondary }]}>
              {group
                ? `${countPlaces(places.length)} · ${group.title}`
                : countPlaces(places.length)}
            </Text>
            <VerifiedLegend />
          </View>

          <ScrollView
            style={styles.list}
            contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 24 }]}
            showsVerticalScrollIndicator={false}>
            {places.map((place) => (
              <FloorPlaceCard
                key={place.id}
                name={place.name}
                category={place.category.label_en}
                icon={place.category.icon}
                verified={place.is_verified}
                onPress={() => router.push({ pathname: '/place/[id]', params: { id: place.id } })}
              />
            ))}
          </ScrollView>
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  sheet: {
    flex: 1,
    marginTop: -BUILDING_SHEET_OVERLAP,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  media: {
    // La card risale nel blocco indaco: sta sopra sia all'indaco sia al fondo grigio.
    paddingHorizontal: 20,
    zIndex: 1,
  },
  chips: {
    paddingTop: 14,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
  },
  count: {
    flexShrink: 1,
    fontFamily: Fonts.semibold,
    fontSize: 12,
  },
  list: {
    flex: 1,
  },
  listContent: {
    gap: 8,
    paddingHorizontal: 20,
  },
  empty: {
    paddingHorizontal: 20,
    paddingTop: 24,
    fontFamily: Fonts.regular,
    fontSize: 14,
  },
});
