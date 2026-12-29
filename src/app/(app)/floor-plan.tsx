import { useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AsyncView } from '@/components/async-view';
import { DraggableSurface } from '@/components/draggable-surface';
import { FloorPlanCanvas, NoFloorPlan } from '@/components/floor-plan';
import { MapChips } from '@/components/map-chips';
import { MapFrame } from '@/components/map-frame';
import { fetchFloor } from '@/data/places';
import type { FloorPlan, FloorWithPlaces } from '@/data/types';
import { useAsync } from '@/hooks/use-async';
import { useTheme } from '@/hooks/use-theme';
import { fixedPlanSize, planScaleLimits } from '@/utils/floor-plan';
import { floorName } from '@/utils/format-floor';
import type { Size } from '@/utils/map-layout';

/** Il centro della piantina: da lì si parte e lì si torna col mirino. */
const CENTER = { x: 0.5, y: 0.5 };

/** Il luogo scelto dalla riga in basso; `n` cambia a ogni tocco, anche sullo stesso luogo. */
type Selection = { id: string; n: number };

/**
 * La piantina di un piano a tutto schermo, come la mappa del campus: indaco, il nome del piano
 * in giallo accanto a indietro, la piantina nella cornice bianca (si apre tutta intera, poi si
 * ingrandisce con due dita e si trascina) e sotto i luoghi segnati da toccare per trovarli. Con
 * `place` si apre con quel luogo già segnato.
 */
export default function FloorPlanScreen() {
  const { floor: floorId, place } = useLocalSearchParams<{ floor: string; place?: string }>();
  const floor = useAsync(() => fetchFloor(Number(floorId)), [floorId]);
  const data = floor.data;

  if (!data) {
    return (
      <MapFrame title="Floor plan" overline="Floor plan">
        <AsyncView {...floor}>{() => null}</AsyncView>
      </MapFrame>
    );
  }
  return <FloorPlanView floor={data} placeId={place} />;
}

function FloorPlanView({ floor, placeId }: { floor: FloorWithPlaces; placeId?: string }) {
  const theme = useTheme();
  const name = floorName(floor);
  const opened = placeId ? floor.places.find((p) => p.id === placeId) : undefined;
  const marked = useMemo(
    () =>
      floor.places
        .filter((p) => p.spot)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [floor.places],
  );
  const [selection, setSelection] = useState<Selection | null>(
    opened?.spot ? { id: opened.id, n: 0 } : null,
  );
  const selected = marked.find((p) => p.id === selection?.id) ?? null;

  let footer = null;
  if (floor.plan && marked.length > 0) {
    footer = (
      <MapChips
        caption={
          opened && !opened.spot
            ? `${opened.name} isn’t marked on the plan yet`
            : 'Tap a place to find it on the plan'
        }
        hint="Marks this place on the plan"
        items={marked.map((p) => ({ id: p.id, name: p.name, dot: theme.planSpot }))}
        selectedId={selected?.id ?? null}
        onSelect={(id) => setSelection((current) => ({ id, n: (current?.n ?? 0) + 1 }))}
      />
    );
  }

  return (
    <MapFrame
      title={name}
      overline={`${floor.building.name} · Floor plan`}
      insideColor={floor.plan ? theme.planBackdrop : undefined}
      footer={footer}>
      {floor.plan ? (
        <DraggablePlan
          plan={floor.plan}
          floorName={name}
          selected={selected}
          focusKey={selection?.n ?? 0}
          onRecenter={() => setSelection(null)}
        />
      ) : (
        <View style={styles.empty}>
          <NoFloorPlan message="We’re drawing it." />
        </View>
      )}
    </MapFrame>
  );
}

type DraggablePlanProps = {
  plan: FloorPlan;
  floorName: string;
  /** Il luogo scelto: è segnato e la piantina ci va sopra. */
  selected: { name: string; spot: { x: number; y: number } | null } | null;
  focusKey: number;
  onRecenter: () => void;
};

function DraggablePlan({ plan, floorName: name, selected, focusKey, onRecenter }: DraggablePlanProps) {
  const sizeFor = useCallback((box: Size) => fixedPlanSize(box, plan.size), [plan.size]);
  const limits = useCallback((box: Size) => planScaleLimits(box, plan.size), [plan.size]);

  return (
    <DraggableSurface
      sizeFor={sizeFor}
      limits={limits}
      home={CENTER}
      focus={selected?.spot ?? null}
      focusKey={focusKey}
      hint="Pinch to zoom the plan"
      recenterLabel="Back to the whole floor"
      onRecenter={onRecenter}>
      {(size, scale) => (
        <FloorPlanCanvas
          plan={plan}
          size={size}
          scale={scale}
          floorName={name}
          spot={selected?.spot}
          spotName={selected?.name}
        />
      )}
    </DraggableSurface>
  );
}

const styles = StyleSheet.create({
  empty: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
  },
});
