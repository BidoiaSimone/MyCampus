import { LocateFixed, Move } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  GestureDetector,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDecay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { GlassSurface } from '@/components/glass-surface';
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import {
  clampOffset,
  maxOffset,
  offsetForFocus,
  zoomAround,
  type Offset,
  type ScaleLimits,
  type Size,
} from '@/utils/map-layout';

/** Quanto dura lo spostamento animato verso un punto o verso il centro. */
const MOVE_MS = 420;

/** Il doppio tocco ingrandisce di tanto rispetto all'inizio; un altro doppio tocco ci torna. */
const DOUBLE_TAP_FACTOR = 2.6;

/** Senza `limits` il contenuto non si ingrandisce. */
const NO_ZOOM: ScaleLimits = { min: 1, max: 1 };

type DraggableSurfaceProps = {
  /** Quanto è grande il contenuto, dato il riquadro: è disegnato una volta a questa misura. */
  sizeFor: (box: Size) => Size;
  /** Il punto (frazioni 0–1 del contenuto) da tenere al centro all'inizio e col mirino. */
  home: Offset;
  /** Il punto da raggiungere; ci si torna ogni volta che cambia `focusKey`. */
  focus: Offset | null;
  focusKey: number;
  /** L'etichetta gialla in alto, es. 'Drag the map to see the rest'. */
  hint: string;
  /** Per lo screen reader, es. 'Back to the whole campus'. */
  recenterLabel: string;
  /** Il tasto mirino: il contenuto torna a `home`. */
  onRecenter: () => void;
  /** Il contenuto, disegnato a `size`; `scale` è l'ingrandimento del momento. */
  children: (size: Size, scale: SharedValue<number>) => ReactNode;
  /**
   * Quanto si può ingrandire (1 = la misura a cui è disegnato), anche in base al riquadro; si
   * parte dal minimo. Senza, non si ingrandisce.
   */
  limits?: ScaleLimits | ((box: Size) => ScaleLimits);
};

/**
 * Un contenuto più grande della sua cornice che si trascina con un dito e, se si danno i `limits`,
 * si ingrandisce con due dita o col doppio tocco (la mappa del campus, la piantina di un piano).
 * È disegnato una volta sola a misura fissa e ingrandito con una trasformazione. In alto
 * l'etichetta gialla "trascina" (sparisce al primo trascinamento), in basso a destra il mirino
 * (torna all'inizio, anche come ingrandimento). Se il contenuto sta tutto nella cornice e non si
 * può ingrandire, niente etichetta e niente mirino: non c'è niente da fare.
 */
export function DraggableSurface(props: DraggableSurfaceProps) {
  const [box, setBox] = useState<Size>();

  return (
    <View
      testID="surface"
      style={styles.fill}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setBox({ width, height });
      }}>
      {box ? <DraggableContent key={`${box.width}x${box.height}`} {...props} box={box} /> : null}
    </View>
  );
}

function DraggableContent({
  sizeFor,
  home,
  focus,
  focusKey,
  hint,
  recenterLabel,
  onRecenter,
  limits: limitsProp = NO_ZOOM,
  children,
  box,
}: DraggableSurfaceProps & { box: Size }) {
  const theme = useTheme();
  const canvas = useMemo(() => sizeFor(box), [sizeFor, box]);
  const limits = useMemo(
    () => (typeof limitsProp === 'function' ? limitsProp(box) : limitsProp),
    [limitsProp, box],
  );
  // Si parte (e col mirino si torna) tutti rimpiccioliti: si vede il contenuto intero, poi si ingrandisce.
  const startScale = limits.min;
  const homeOffset = useMemo(
    () => offsetForFocus(home, canvas, box, startScale),
    [home, canvas, box, startScale],
  );
  const room = maxOffset(canvas, box, startScale);
  const zoomable = limits.max > limits.min;
  // Col mirino e l'etichetta quando c'è qualcosa da fare: trascinare, o ingrandire.
  const interactive = room.x > 0 || room.y > 0 || zoomable;

  // All'inizio, se c'è già un punto da mostrare (es. il luogo aperto), si parte da lì.
  const start = focus ? offsetForFocus(focus, canvas, box, startScale) : homeOffset;
  const x = useSharedValue(start.x);
  const y = useSharedValue(start.y);
  // 1 = la misura a cui è disegnato il contenuto; si cambia con pizzico e doppio tocco.
  const scale = useSharedValue(startScale);
  // La velocità arriva solo durante il movimento: la teniamo per lo scorrimento finale.
  const velocityX = useSharedValue(0);
  const velocityY = useSharedValue(0);
  const dragged = useSharedValue(false);
  const hintOpacity = useSharedValue(1);
  // Le dita si sono mosse da quando è cominciato il (possibile) doppio tocco: non è un doppio tocco.
  const movedDuringTap = useSharedValue(false);

  // Scelto un punto (es. dalla riga in basso), il contenuto scivola fino a lui.
  const focusX = focus?.x;
  const focusY = focus?.y;
  useEffect(() => {
    if (focusX === undefined || focusY === undefined) return;
    const target = offsetForFocus({ x: focusX, y: focusY }, canvas, box, scale.get());
    x.value = withTiming(target.x, { duration: MOVE_MS });
    y.value = withTiming(target.y, { duration: MOVE_MS });
  }, [focusKey, focusX, focusY, canvas, box, x, y, scale]);

  const pan = usePanGesture({
    testID: 'surface-pan',
    onBegin: () => {
      'worklet';
      cancelAnimation(x);
      cancelAnimation(y);
    },
    onActivate: () => {
      'worklet';
      movedDuringTap.set(true);
    },
    onUpdate: (event) => {
      'worklet';
      const next = clampOffset(
        { x: x.value + event.changeX, y: y.value + event.changeY },
        canvas,
        box,
        scale.value,
      );
      x.set(next.x);
      y.set(next.y);
      velocityX.value = event.velocityX;
      velocityY.value = event.velocityY;
      if (!dragged.value) {
        // Ha capito che si trascina: l'etichetta non serve più.
        dragged.value = true;
        hintOpacity.value = withTiming(0, { duration: 300 });
      }
    },
    onDeactivate: () => {
      'worklet';
      // Lasciato andare, il contenuto scivola ancora un po' e si ferma prima dei bordi.
      const max = maxOffset(canvas, box, scale.value);
      x.set(withDecay({ velocity: velocityX.value, clamp: [-max.x, max.x] }));
      y.set(withDecay({ velocity: velocityY.value, clamp: [-max.y, max.y] }));
    },
  });

  // Due dita: il punto sotto le dita resta fermo mentre ci si ingrandisce.
  const pinch = usePinchGesture({
    testID: 'surface-pinch',
    onBegin: () => {
      'worklet';
      cancelAnimation(x);
      cancelAnimation(y);
      cancelAnimation(scale);
    },
    onActivate: () => {
      'worklet';
      movedDuringTap.set(true);
    },
    onUpdate: (event) => {
      'worklet';
      const next = zoomAround(
        { scale: scale.value, offset: { x: x.value, y: y.value } },
        event.scaleChange,
        { x: event.focalX, y: event.focalY },
        canvas,
        box,
        limits,
      );
      scale.set(next.scale);
      x.set(next.offset.x);
      y.set(next.offset.y);
    },
  });

  // Doppio tocco: ingrandisce dove si tocca; se è già ingrandito, torna alla misura iniziale.
  // Su iOS ogni dito che si appoggia conta come un tocco, quindi anche un pizzico veloce arriva
  // qui: se intanto le dita si sono mosse (pizzico o trascinamento) non si fa niente.
  const doubleTap = useTapGesture({
    testID: 'surface-double-tap',
    numberOfTaps: 2,
    onBegin: () => {
      'worklet';
      movedDuringTap.set(false);
    },
    onActivate: (event) => {
      'worklet';
      if (movedDuringTap.value) return;
      cancelAnimation(x);
      cancelAnimation(y);
      cancelAnimation(scale);
      const current = { scale: scale.value, offset: { x: x.value, y: y.value } };
      const next =
        scale.value > startScale + 0.01
          ? { scale: startScale, offset: clampOffset(current.offset, canvas, box, startScale) }
          : zoomAround(
              current,
              (startScale * DOUBLE_TAP_FACTOR) / scale.value,
              { x: event.x, y: event.y },
              canvas,
              box,
              limits,
            );
      scale.set(withTiming(next.scale, { duration: MOVE_MS }));
      x.set(withTiming(next.offset.x, { duration: MOVE_MS }));
      y.set(withTiming(next.offset.y, { duration: MOVE_MS }));
    },
  });

  const gesture = useSimultaneousGestures(pan, pinch, doubleTap);

  // Posizione e ingrandimento si animano separatamente (es. un trascinamento mentre la mappa si
  // rimpicciolisce): si limita qui, all'ingrandimento del momento, così non si vedono mai i bordi.
  const canvasStyle = useAnimatedStyle(() => {
    const shown = clampOffset({ x: x.value, y: y.value }, canvas, box, scale.value);
    return {
      transform: [{ translateX: shown.x }, { translateY: shown.y }, { scale: scale.value }],
    };
  });
  const hintStyle = useAnimatedStyle(() => ({ opacity: hintOpacity.value }));

  return (
    <View style={styles.fill}>
      <GestureDetector gesture={gesture}>
        <View style={styles.fill} collapsable={false}>
          <Animated.View
            testID="surface-canvas"
            style={[
              styles.canvas,
              {
                left: (box.width - canvas.width) / 2,
                top: (box.height - canvas.height) / 2,
              },
              canvasStyle,
            ]}>
            {children(canvas, scale)}
          </Animated.View>
        </View>
      </GestureDetector>

      {interactive ? (
        <>
          {/* Solo per chi vede: con lo screen reader si usano i pin e la riga in basso. */}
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
              <Text style={[styles.hintText, { color: theme.onMapHint }]}>{hint}</Text>
            </Animated.View>
          </View>

          <AnimatedPressable
            accessibilityRole="button"
            accessibilityLabel={recenterLabel}
            hitSlop={4}
            pressScale={0.9}
            onPress={() => {
              x.set(withTiming(homeOffset.x, { duration: MOVE_MS }));
              y.set(withTiming(homeOffset.y, { duration: MOVE_MS }));
              scale.set(withTiming(startScale, { duration: MOVE_MS }));
              onRecenter();
            }}
            style={styles.recenterSpot}>
            <GlassSurface style={[styles.recenter, { shadowColor: theme.mapShadow }]}>
              <LocateFixed size={20} color={theme.primary} strokeWidth={2} />
            </GlassSurface>
          </AnimatedPressable>
        </>
      ) : null}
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
