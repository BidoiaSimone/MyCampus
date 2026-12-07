import { LocateFixed, Move } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDecay,
  withTiming,
} from 'react-native-reanimated';

import { GlassSurface } from '@/components/glass-surface';
import { MapCanvas } from '@/components/map-canvas';
import type { CampusMap, MapPin } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { pinsCenter } from '@/utils/campus-map';
import {
  clampOffset,
  fixedMapSize,
  maxOffset,
  offsetForFocus,
  type Offset,
  type Size,
} from '@/utils/map-layout';

/** Quanto dura lo spostamento animato verso un edificio o verso il centro. */
const MOVE_MS = 420;

type DraggableMapProps = {
  map: CampusMap;
  /** L'edificio scelto dalla riga in basso: il suo pin è evidenziato. */
  selectedId: string | null;
  /** Cambia a ogni scelta (anche dello stesso edificio): la mappa ci torna sopra. */
  focusKey: number;
  onPinPress: (pin: MapPin) => void;
  /** Il tasto mirino: la mappa torna al centro e non resta nessun edificio scelto. */
  onRecenter: () => void;
};

/**
 * La mappa grande, dentro la sua cornice: si trascina con un dito ma non si ingrandisce.
 * È disegnata una volta sola a misura fissa (copre la cornice + 30%), così i pin non vengono
 * mai scalati e restano nitidi. In alto l'etichetta gialla "trascina" (sparisce al primo
 * trascinamento), in basso a destra il mirino per tornare al centro.
 */
export function DraggableMap(props: DraggableMapProps) {
  const [box, setBox] = useState<Size>();

  return (
    <View
      style={styles.fill}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setBox({ width, height });
      }}>
      {box ? (
        <DraggableCanvas key={`${box.width}x${box.height}`} {...props} box={box} />
      ) : null}
    </View>
  );
}

function DraggableCanvas({
  map,
  selectedId,
  focusKey,
  onPinPress,
  onRecenter,
  box,
}: DraggableMapProps & { box: Size }) {
  const theme = useTheme();
  const canvas = useMemo(() => fixedMapSize(box, map.size), [box, map.size]);
  const home = useMemo(
    () => offsetForFocus(pinsCenter(map.pins), canvas, box),
    [map.pins, canvas, box],
  );

  const x = useSharedValue(home.x);
  const y = useSharedValue(home.y);
  // La velocità arriva solo durante il movimento: la teniamo per lo scorrimento finale.
  const velocityX = useSharedValue(0);
  const velocityY = useSharedValue(0);
  const dragged = useSharedValue(false);
  const hint = useSharedValue(1);

  // Scelto un edificio dalla riga in basso, la mappa scivola fino a lui.
  useEffect(() => {
    const pin = map.pins.find((p) => p.buildingId === selectedId);
    if (!pin) return;
    const target = offsetForFocus(pin, canvas, box);
    x.value = withTiming(target.x, { duration: MOVE_MS });
    y.value = withTiming(target.y, { duration: MOVE_MS });
  }, [focusKey, selectedId, map.pins, canvas, box, x, y]);

  function moveTo(target: Offset) {
    x.value = withTiming(target.x, { duration: MOVE_MS });
    y.value = withTiming(target.y, { duration: MOVE_MS });
  }

  const pan = usePanGesture({
    onBegin: () => {
      'worklet';
      cancelAnimation(x);
      cancelAnimation(y);
    },
    onUpdate: (event) => {
      'worklet';
      const next = clampOffset(
        { x: x.value + event.changeX, y: y.value + event.changeY },
        canvas,
        box,
      );
      x.value = next.x;
      y.value = next.y;
      velocityX.value = event.velocityX;
      velocityY.value = event.velocityY;
      if (!dragged.value) {
        // Ha capito che si trascina: l'etichetta non serve più.
        dragged.value = true;
        hint.value = withTiming(0, { duration: 300 });
      }
    },
    onDeactivate: () => {
      'worklet';
      // Lasciata andare, la mappa scivola ancora un po' e si ferma prima dei bordi.
      const max = maxOffset(canvas, box);
      x.value = withDecay({ velocity: velocityX.value, clamp: [-max.x, max.x] });
      y.value = withDecay({ velocity: velocityY.value, clamp: [-max.y, max.y] });
    },
  });

  const canvasStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }],
  }));
  const hintStyle = useAnimatedStyle(() => ({ opacity: hint.value }));

  return (
    <View style={styles.fill}>
      <GestureDetector gesture={pan}>
        <View style={styles.fill} collapsable={false}>
          <Animated.View
            style={[
              styles.canvas,
              {
                left: (box.width - canvas.width) / 2,
                top: (box.height - canvas.height) / 2,
              },
              canvasStyle,
            ]}>
            <MapCanvas map={map} size={canvas} selectedId={selectedId} onPinPress={onPinPress} />
          </Animated.View>
        </View>
      </GestureDetector>

      {/* Solo per chi vede la mappa: con lo screen reader si usano i pin e la riga in basso. */}
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={styles.hintRow}>
        <Animated.View
          style={[
            styles.hint,
            {
              backgroundColor: theme.mapHint,
              borderColor: theme.mapHintBorder,
              shadowColor: theme.mapShadow,
            },
            hintStyle,
          ]}>
          <Move size={18} color={theme.onMapHint} strokeWidth={2} />
          <Text style={[styles.hintText, { color: theme.onMapHint }]}>
            Drag the map to see the rest
          </Text>
        </Animated.View>
      </View>

      <AnimatedPressable
        accessibilityRole="button"
        accessibilityLabel="Back to the whole campus"
        hitSlop={4}
        pressScale={0.9}
        onPress={() => {
          moveTo(home);
          onRecenter();
        }}
        style={styles.recenterSpot}>
        <GlassSurface style={[styles.recenter, { shadowColor: theme.mapShadow }]}>
          <LocateFixed size={20} color={theme.primary} strokeWidth={2} />
        </GlassSurface>
      </AnimatedPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
    overflow: 'hidden',
  },
  canvas: {
    position: 'absolute',
  },
  hintRow: {
    position: 'absolute',
    top: 12,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 40,
    paddingLeft: 12,
    paddingRight: 16,
    borderRadius: 20,
    borderWidth: 2,
    shadowOpacity: 0.35,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  hintText: {
    fontFamily: Fonts.bold,
    fontSize: 14,
  },
  recenterSpot: {
    position: 'absolute',
    right: 10,
    bottom: 10,
  },
  recenter: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.18,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
});
