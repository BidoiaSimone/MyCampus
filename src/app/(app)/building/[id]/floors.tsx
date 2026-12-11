import { router, useLocalSearchParams } from 'expo-router';
import { ArrowDown, ArrowUp, type LucideIcon } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AsyncView } from '@/components/async-view';
import { BUILDING_SHEET_OVERLAP, BuildingHero } from '@/components/building-hero';
import { FloorSectionCard } from '@/components/floor-section-card';
import { LevelStrip } from '@/components/level-strip';
import { fetchBuildingWithPlaces } from '@/data/places';
import type { BuildingWithPlaces } from '@/data/types';
import { useAsync } from '@/hooks/use-async';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { groupFloorsByLevel, startLevelIndex } from '@/utils/floor-levels';

/**
 * I piani di un edificio ("See all floors"), raggruppati per livello come in un ascensore:
 * in alto il blocco indaco dell'edificio, poi la pulsantiera dei livelli (si parte dal piano
 * terra), i piani del livello scelto (es. 'Alfa 0' e 'BAS 0') e i tasti per scendere o salire
 * di un livello. Toccando un piano si apre la sua pagina (piantina e luoghi).
 */
export default function BuildingFloorsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const building = useAsync(() => fetchBuildingWithPlaces(id), [id]);
  const theme = useTheme();

  return (
    <View style={[styles.screen, { backgroundColor: theme.buildingHero }]}>
      <BuildingHero
        building={building.data}
        detail={building.data ? floorsSummary(building.data) : undefined}
        withPhoto={false}
        onBack={() => router.back()}
      />
      <View style={[styles.sheet, { backgroundColor: theme.buildingSheet }]}>
        <AsyncView {...building}>{(data) => <FloorsBody building={data} />}</AsyncView>
      </View>
    </View>
  );
}

/** '11 levels · 15 floors', '1 level · 1 floor'. */
function floorsSummary(building: BuildingWithPlaces): string {
  const levels = new Set(building.floors.map((floor) => floor.level)).size;
  const floors = building.floors.length;
  return `${levels} ${levels === 1 ? 'level' : 'levels'} · ${floors} ${floors === 1 ? 'floor' : 'floors'}`;
}

function FloorsBody({ building }: { building: BuildingWithPlaces }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const levels = useMemo(
    () => groupFloorsByLevel(building.floors, building.places),
    [building.floors, building.places],
  );
  const [selected, setSelected] = useState(() => startLevelIndex(levels));

  if (levels.length === 0) {
    return (
      <Text style={[styles.empty, { color: theme.textSecondary }]}>
        No floors listed for this building yet.
      </Text>
    );
  }

  const current = levels[Math.min(selected, levels.length - 1)];
  const floors = current.sections.length;
  const atBottom = selected === 0;
  const atTop = selected === levels.length - 1;

  return (
    <>
      <View style={styles.strip}>
        <LevelStrip levels={levels} selected={selected} onSelect={setSelected} />
      </View>

      <View style={styles.titles}>
        <Text accessibilityRole="header" style={[styles.levelName, { color: theme.text }]}>
          {current.name}
        </Text>
        <Text style={[styles.levelCount, { color: theme.textSecondary }]}>
          {floors} {floors === 1 ? 'floor' : 'floors'} on this level
        </Text>
      </View>

      <ScrollView
        style={styles.sections}
        contentContainerStyle={styles.sectionsContent}
        showsVerticalScrollIndicator={false}>
        {current.sections.map((section) => (
          <FloorSectionCard
            key={section.floor.id}
            section={section}
            onPress={() =>
              router.push({
                pathname: '/building/[id]/floor/[floorId]',
                params: { id: building.id, floorId: String(section.floor.id) },
              })
            }
          />
        ))}
      </ScrollView>

      <View style={[styles.steps, { paddingBottom: insets.bottom + 12 }]}>
        <StepButton
          label="Level below"
          icon={ArrowDown}
          disabled={atBottom}
          fill={theme.floorStepDown}
          ink={theme.onFloorStepDown}
          onPress={() => setSelected(selected - 1)}
        />
        <StepButton
          label="Level above"
          icon={ArrowUp}
          disabled={atTop}
          fill={theme.floorStepUp}
          ink={theme.onFloorStepUp}
          onPress={() => setSelected(selected + 1)}
        />
      </View>
    </>
  );
}

type StepButtonProps = {
  label: string;
  icon: LucideIcon;
  disabled: boolean;
  fill: string;
  ink: string;
  onPress: () => void;
};

/** Scendere o salire di un livello: spento al livello più basso o più alto. */
function StepButton({ label, icon: Icon, disabled, fill, ink, onPress }: StepButtonProps) {
  const theme = useTheme();
  const background = disabled ? theme.buttonDisabled : fill;
  const color = disabled ? theme.onButtonDisabled : ink;

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      pressScale={0.97}
      onPress={onPress}
      style={[styles.step, { backgroundColor: background }]}>
      <Icon size={18} color={color} strokeWidth={2} />
      <Text numberOfLines={1} style={[styles.stepLabel, { color }]}>
        {label}
      </Text>
    </AnimatedPressable>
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
  strip: {
    paddingTop: 22,
  },
  titles: {
    gap: 4,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 14,
  },
  levelName: {
    fontFamily: Fonts.bold,
    fontSize: 24,
    letterSpacing: -0.2,
  },
  levelCount: {
    fontFamily: Fonts.regular,
    fontSize: 13,
  },
  sections: {
    flex: 1,
  },
  sectionsContent: {
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  steps: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  step: {
    flex: 1,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: 26,
  },
  stepLabel: {
    flexShrink: 1,
    fontFamily: Fonts.semibold,
    fontSize: 14,
  },
  empty: {
    paddingHorizontal: 20,
    paddingTop: 28,
    fontFamily: Fonts.regular,
    fontSize: 14,
  },
});
