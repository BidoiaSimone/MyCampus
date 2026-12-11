import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, MapPin } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AsyncView } from '@/components/async-view';
import { FloorPlanImage, NoFloorPlan } from '@/components/floor-plan';
import { fetchFloor } from '@/data/places';
import type { FloorWithPlaces } from '@/data/types';
import { useAsync } from '@/hooks/use-async';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { floorName } from '@/utils/format-floor';

/** Lo spazio tra il bordo della cornice e la piantina. */
const FRAME_PADDING = 10;

/**
 * La piantina di un piano a tutto schermo: indaco, con il nome del piano giallo accanto a
 * indietro e la piantina nella cornice, grande quanto lo schermo permette (non si ingrandisce,
 * come la mappa del campus). Con `place` il luogo è segnato e il suo nome è sotto.
 */
export default function FloorPlanScreen() {
  const { floor: floorId, place } = useLocalSearchParams<{ floor: string; place?: string }>();
  const floor = useAsync(() => fetchFloor(Number(floorId)), [floorId]);
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const data = floor.data;

  return (
    <View
      style={[
        styles.screen,
        {
          backgroundColor: theme.buildingHero,
          paddingTop: insets.top + 4,
          paddingBottom: insets.bottom + 16,
        },
      ]}>
      <View style={styles.bar}>
        <AnimatedPressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={6}
          pressScale={0.9}
          onPress={() => router.back()}
          style={[styles.round, { backgroundColor: theme.heroButton }]}>
          <ChevronLeft size={22} color={theme.onBuildingHero} strokeWidth={2} />
        </AnimatedPressable>
        {data ? (
          <View style={styles.titles}>
            <Text
              accessibilityRole="header"
              numberOfLines={1}
              style={[styles.title, { color: theme.buildingHeroTitle }]}>
              {floorName(data)}
            </Text>
            <Text numberOfLines={1} style={[styles.subtitle, { color: theme.buildingHeroMuted }]}>
              {data.building.name}
            </Text>
          </View>
        ) : null}
      </View>

      <AsyncView {...floor}>{(loaded) => <PlanFrame floor={loaded} placeId={place} />}</AsyncView>
    </View>
  );
}

function PlanFrame({ floor, placeId }: { floor: FloorWithPlaces; placeId?: string }) {
  const theme = useTheme();
  const [height, setHeight] = useState(0);
  const place = placeId ? floor.places.find((item) => item.id === placeId) : undefined;
  const name = floorName(floor);

  if (!floor.plan) {
    return (
      <View style={styles.body}>
        <NoFloorPlan message="We’re drawing it." />
      </View>
    );
  }

  return (
    <View style={styles.body}>
      <View style={styles.area} onLayout={(event) => setHeight(event.nativeEvent.layout.height)}>
        <View style={[styles.frame, { backgroundColor: theme.planCard }]}>
          {height > 0 ? (
            <FloorPlanImage
              plan={floor.plan}
              floorName={name}
              maxHeight={height - FRAME_PADDING * 2}
              spot={place?.spot}
              spotName={place?.name}
            />
          ) : null}
        </View>
      </View>

      {place ? (
        <View
          style={[styles.label, { backgroundColor: theme.planSpot, borderColor: theme.planCard }]}>
          <MapPin size={14} color={theme.onPlanSpot} strokeWidth={2.25} />
          <Text numberOfLines={1} style={[styles.labelText, { color: theme.onPlanSpot }]}>
            {place.spot ? place.name : `${place.name} isn’t marked on the plan yet`}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    gap: 16,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
  },
  round: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titles: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 18,
  },
  subtitle: {
    fontFamily: Fonts.regular,
    fontSize: 12,
  },
  body: {
    flex: 1,
    gap: 14,
    paddingHorizontal: 20,
  },
  area: {
    flex: 1,
    justifyContent: 'center',
  },
  frame: {
    padding: FRAME_PADDING,
    borderRadius: 22,
  },
  label: {
    alignSelf: 'center',
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 17,
    borderWidth: 2,
  },
  labelText: {
    flexShrink: 1,
    fontFamily: Fonts.bold,
    fontSize: 13,
  },
});
