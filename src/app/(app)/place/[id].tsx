import { router, useLocalSearchParams } from 'expo-router';
import { Building2, ChevronRight, DoorOpen, Layers } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AsyncView } from '@/components/async-view';
import { CategoryIcon } from '@/components/category-icon';
import {
  DetailHero,
  DetailSheet,
  DetailTitle,
  InfoCard,
  InfoRow,
  TextCard,
  detailStyles,
} from '@/components/detail-parts';
import { FloorPlanCard, NoFloorPlan } from '@/components/floor-plan';
import { VerifiedBadge } from '@/components/verified-badge';
import { fetchPlace } from '@/data/places';
import type { PlaceDetail } from '@/data/types';
import { useAsync } from '@/hooks/use-async';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { shortDate } from '@/utils/event-time';
import { floorName, formatFloor } from '@/utils/format-floor';

/**
 * La scheda di un luogo: nel blocco indaco l'edificio e il piano accanto a indietro, la categoria
 * in giallo e il nome. Sotto: se un moderatore l'ha controllato di persona (i luoghi non ancora
 * verificati si mostrano lo stesso, con l'avviso), edificio e piano da toccare, l'aula, come
 * trovarlo e la piantina del piano col luogo segnato (o "No floor plan yet").
 */
export default function PlaceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const place = useAsync(() => fetchPlace(id), [id]);
  const theme = useTheme();

  return (
    <View style={[styles.screen, { backgroundColor: theme.eventHero }]}>
      {place.status === 'success' && place.data ? (
        <PlaceDetailView place={place.data} />
      ) : (
        // Mentre si carica il blocco indaco col tasto indietro c'è già.
        <>
          <DetailHero overline="Place" />
          <DetailSheet>
            <AsyncView {...place}>{() => null}</AsyncView>
          </DetailSheet>
        </>
      )}
    </View>
  );
}

function PlaceDetailView({ place }: { place: PlaceDetail }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const floor = place.building_floor;
  const floorLabel = floor ? floorName(floor) : null;
  // 'BAS 2' ha accanto il numero vero ('Floor 2'); 'Floor 2' da solo no.
  const floorNote = floor?.label ? formatFloor(floor.level) : null;
  const openFloor = floor
    ? () =>
        router.push({
          pathname: '/building/[id]/floor/[floorId]',
          params: { id: place.building.id, floorId: String(floor.id) },
        })
    : undefined;

  return (
    <>
      <DetailHero overline={[place.building.name, floorLabel ?? 'Outdoors'].join(' · ')}>
        <View style={styles.heading}>
          <View style={[styles.pill, { backgroundColor: theme.placePill }]}>
            <CategoryIcon name={place.category.icon} color={theme.onPlacePill} size={15} />
            <Text style={[styles.pillText, { color: theme.onPlacePill }]}>
              {place.category.label_en}
            </Text>
          </View>
          <DetailTitle>{place.name}</DetailTitle>
        </View>
      </DetailHero>

      <DetailSheet>
        <ScrollView
          contentContainerStyle={[detailStyles.content, { paddingBottom: insets.bottom + 24 }]}
          showsVerticalScrollIndicator={false}>
          <View style={styles.verified}>
            <VerifiedBadge verified={place.is_verified} size="large" />
            <Text style={[styles.verifiedText, { color: theme.textSecondary }]}>
              {place.is_verified
                ? place.verified_at
                  ? `Checked on site on ${shortDate(new Date(place.verified_at))}`
                  : 'Checked on site'
                : 'Details may be wrong'}
            </Text>
          </View>

          <InfoCard>
            <InfoRow
              divider
              icon={<Building2 size={20} color={theme.primary} strokeWidth={2} />}
              label="Building"
              value={place.building.name}
              accessibilityHint="Opens the building"
              onPress={() =>
                router.push({ pathname: '/building/[id]', params: { id: place.building.id } })
              }
            />
            <InfoRow
              divider={Boolean(place.room_code)}
              icon={<Layers size={20} color={theme.primary} strokeWidth={2} />}
              label="Floor"
              value={floorLabel ?? 'Outdoors'}
              note={floorNote}
              accessibilityHint="Opens the floor with its plan"
              onPress={openFloor}
            />
            {place.room_code ? (
              <InfoRow
                icon={<DoorOpen size={20} color={theme.primary} strokeWidth={2} />}
                label="Room"
                value={place.room_code}
              />
            ) : null}
          </InfoCard>

          {place.description ? <TextCard title="How to find it" text={place.description} /> : null}

          {floor && floorLabel && openFloor ? (
            <>
              <View style={styles.planHeader}>
                <Text accessibilityRole="header" style={[styles.planTitle, { color: theme.text }]}>
                  On the floor plan
                </Text>
                <AnimatedPressable
                  accessibilityRole="link"
                  accessibilityLabel={`All of ${floorLabel}`}
                  hitSlop={8}
                  pressScale={0.95}
                  onPress={openFloor}
                  style={styles.planLink}>
                  <Text numberOfLines={1} style={[styles.planLinkText, { color: theme.primary }]}>
                    {`All of ${floorLabel}`}
                  </Text>
                  <ChevronRight size={16} color={theme.primary} strokeWidth={2} />
                </AnimatedPressable>
              </View>

              {floor.plan ? (
                <FloorPlanCard
                  plan={floor.plan}
                  floorName={floorLabel}
                  maxHeight={220}
                  spot={place.spot}
                  spotName={place.name}
                  caption={
                    place.spot
                      ? `${place.name} · tap to enlarge`
                      : 'Not marked yet · tap to enlarge'
                  }
                  onPress={() =>
                    router.push({
                      pathname: '/floor-plan',
                      params: { floor: String(floor.id), place: place.id },
                    })
                  }
                />
              ) : (
                <NoFloorPlan
                  message={
                    place.description
                      ? `We haven’t drawn ${floorLabel} yet. Use “How to find it” above for now.`
                      : `We haven’t drawn ${floorLabel} yet.`
                  }
                />
              )}
            </>
          ) : null}
        </ScrollView>
      </DetailSheet>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  heading: {
    alignItems: 'flex-start',
    gap: 10,
    paddingHorizontal: 20,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 28,
    paddingLeft: 10,
    paddingRight: 12,
    borderRadius: 14,
  },
  pillText: {
    fontFamily: Fonts.semibold,
    fontSize: 12,
  },
  verified: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 4,
  },
  verifiedText: {
    flexShrink: 1,
    fontFamily: Fonts.regular,
    fontSize: 12,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 4,
    paddingTop: 8,
  },
  planTitle: {
    fontFamily: Fonts.bold,
    fontSize: 18,
  },
  planLink: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  planLinkText: {
    flexShrink: 1,
    fontFamily: Fonts.semibold,
    fontSize: 13,
  },
});
