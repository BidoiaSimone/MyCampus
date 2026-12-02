import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AsyncView } from '@/components/async-view';
import {
  BUILDING_PHOTO_RISE,
  BUILDING_SHEET_OVERLAP,
  BuildingHero,
} from '@/components/building-hero';
import { BuildingLinks } from '@/components/building-links';
import { BuildingPhoto } from '@/components/building-photo';
import { NoServices } from '@/components/no-services';
import { ServiceGrid } from '@/components/service-grid';
import { fetchBuildingWithPlaces } from '@/data/places';
import type { BuildingWithPlaces } from '@/data/types';
import { useAsync } from '@/hooks/use-async';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { servicesOf } from '@/utils/building-services';

/**
 * Un edificio (dal suo pin sulla mappa): in alto il blocco indaco con nome e indirizzo, la foto
 * (o "No image yet") a cavallo, i tasti per tutti i luoghi e tutti i piani, e i servizi.
 * Scorre solo la lista dei servizi: il resto sta fermo. Senza luoghi, al posto dei servizi
 * c'è un avviso e i due tasti sono spenti.
 */
export default function BuildingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const building = useAsync(() => fetchBuildingWithPlaces(id), [id]);
  const theme = useTheme();

  return (
    <View style={[styles.screen, { backgroundColor: theme.buildingHero }]}>
      <BuildingHero building={building.data} onBack={() => router.back()} />
      <View style={[styles.sheet, { backgroundColor: theme.buildingSheet }]}>
        <AsyncView {...building}>{(data) => <BuildingBody building={data} />}</AsyncView>
      </View>
    </View>
  );
}

function BuildingBody({ building }: { building: BuildingWithPlaces }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const services = servicesOf(building.places);
  const params = { id: building.id };

  return (
    <>
      <View style={styles.photoWrap}>
        <View style={[styles.photoShadow, { shadowColor: theme.text }]}>
          <BuildingPhoto uri={building.photoUrl} name={building.name} style={styles.photo} />
        </View>
      </View>

      <View style={styles.links}>
        <BuildingLinks
          onPlaces={
            building.places.length > 0
              ? () => router.push({ pathname: '/building/[id]/places', params })
              : null
          }
          onFloors={
            building.floors.length > 0
              ? () => router.push({ pathname: '/building/[id]/floors', params })
              : null
          }
        />
      </View>

      <View style={styles.servicesHeader}>
        <Text accessibilityRole="header" style={[styles.servicesTitle, { color: theme.text }]}>
          Available services
        </Text>
        {services.length > 0 ? (
          <Text style={[styles.servicesCount, { color: theme.textSecondary }]}>
            {services.length} {services.length === 1 ? 'service' : 'services'}
          </Text>
        ) : null}
      </View>

      {services.length > 0 ? (
        <ScrollView
          style={styles.services}
          contentContainerStyle={[styles.servicesContent, { paddingBottom: insets.bottom + 24 }]}
          showsVerticalScrollIndicator={false}>
          <ServiceGrid
            services={services}
            onPress={(service) =>
              router.push({
                pathname: '/search/[category]/[building]',
                params: { category: service.category.id, building: building.id },
              })
            }
          />
        </ScrollView>
      ) : (
        <View style={styles.notice}>
          <NoServices buildingName={building.name} />
        </View>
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
  photoWrap: {
    // La foto risale nel blocco indaco: sta sopra sia all'indaco sia al fondo grigio.
    marginTop: -(BUILDING_PHOTO_RISE - BUILDING_SHEET_OVERLAP),
    paddingHorizontal: 20,
    zIndex: 1,
  },
  photoShadow: {
    borderRadius: 20,
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  photo: {
    borderRadius: 20,
    aspectRatio: 1.9,
  },
  links: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  servicesHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 12,
  },
  servicesTitle: {
    fontFamily: Fonts.bold,
    fontSize: 18,
  },
  servicesCount: {
    fontFamily: Fonts.medium,
    fontSize: 13,
  },
  services: {
    flex: 1,
  },
  servicesContent: {
    paddingHorizontal: 20,
    paddingTop: 2,
  },
  notice: {
    paddingHorizontal: 20,
  },
});
