import { router, useLocalSearchParams } from 'expo-router';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AsyncView } from '@/components/async-view';
import { BuildingCard } from '@/components/building-card';
import { SEARCH_SHEET_OVERLAP, SearchHero } from '@/components/search-hero';
import { ALL_BUILDINGS, fetchBuildingsWithCategory, fetchCategory } from '@/data/places';
import { useAsync } from '@/hooks/use-async';
import { useProfile } from '@/hooks/use-profile';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { summarizePlaces } from '@/utils/place-summary';

/**
 * Ricerca guidata, passo 2: in quale edificio?
 * Il servizio scelto resta in alto come chip gialla (toccandola si torna a sceglierne un altro);
 * sotto, una card per ogni edificio che lo ha, con foto e piani. "Show all" salta questo passo
 * e mostra i luoghi di tutti gli edifici.
 */
export default function BuildingsScreen() {
  const { category } = useLocalSearchParams<{ category: string }>();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  // La ricerca si apre dalla home, che c'è solo con un campus scelto: senza, nessun edificio.
  const campusId = useProfile().profile?.campus_id ?? '';

  const result = useAsync(
    async () => {
      const [info, buildings] = await Promise.all([
        fetchCategory(category),
        campusId ? fetchBuildingsWithCategory(category, campusId) : Promise.resolve([]),
      ]);
      return { info, buildings };
    },
    [category, campusId],
  );

  const info = result.data?.info;
  const count = result.data?.buildings.length;
  const hint =
    count === undefined || count === 0
      ? undefined
      : `Found in ${count} ${count === 1 ? 'building' : 'buildings'}.`;

  const openPlaces = (building: string) =>
    router.push({ pathname: '/search/[category]/[building]', params: { category, building } });

  return (
    <View style={[styles.screen, { backgroundColor: theme.searchHero }]}>
      <SearchHero
        step={2}
        title="Which building?"
        hint={hint}
        chip={
          info
            ? { label: info.label_en, icon: info.icon, onPress: () => router.dismissTo('/search') }
            : undefined
        }
        onBack={() => router.back()}
      />
      <View style={[styles.sheet, { backgroundColor: theme.searchSheet }]}>
        <AsyncView
          {...result}
          isEmpty={({ buildings }) => buildings.length === 0}
          emptyMessage="We haven't mapped this service in any building yet.">
          {({ buildings }) => {
            const total = buildings.reduce((sum, building) => sum + building.floors.length, 0);
            return (
              <ScrollView
                contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
                {buildings.map((building) => (
                  <BuildingCard
                    key={building.id}
                    building={building}
                    subtitle={summarizePlaces(building.floors)}
                    onPress={() => openPlaces(building.id)}
                  />
                ))}
                {buildings.length > 1 ? (
                  <AnimatedPressable
                    accessibilityRole="button"
                    accessibilityHint="Lists the places in every building"
                    pressScale={0.98}
                    onPress={() => openPlaces(ALL_BUILDINGS)}
                    style={[styles.showAll, { borderColor: theme.border }]}>
                    <Text style={[styles.showAllText, { color: theme.primary }]}>
                      Show all {total} places
                    </Text>
                  </AnimatedPressable>
                ) : null}
              </ScrollView>
            );
          }}
        </AsyncView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  sheet: {
    flex: 1,
    marginTop: -SEARCH_SHEET_OVERLAP,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
  content: {
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 22,
  },
  showAll: {
    height: 48,
    marginTop: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  showAllText: {
    fontFamily: Fonts.semibold,
    fontSize: 14,
  },
});
