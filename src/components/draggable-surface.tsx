import { LocateFixed, Move } from 'lucide-react-native';
import { AnimatedPressable } from 'panelui-native/primitives/animated-pressable';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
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
import { useTheme } from '@/hooks/use-theme';
import { Fonts } from '@/theme';
import { clampOffset, maxOffset, offsetForFocus, type Offset, type Size } from '@/utils/map-layout';

/** Quanto dura lo spostamento animato verso un punto o verso il centro. */
const MOVE_MS = 420;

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
  /** Il contenuto, disegnato a `size`. */
  children: (size: Size) => ReactNode;
};

/**
 * Un contenuto più grande della sua cornice che si trascina con un dito ma non si ingrandisce
 * (la mappa del campus, la piantina di un piano). È disegnato una volta sola a misura fissa, così
 * le scritte e i pin restano nitidi. In alto l'etichetta gialla "trascina" (sparisce al primo
 * trascinamento), in basso a destra il mirino. Se il contenuto sta tutto nella cornice, niente
 * etichetta e niente mirino: non c'è niente da trascinare.
 */
export function DraggableSurface(props: DraggableSurfaceProps) {
  const [box, setBox] = useState<Size>();

  return (
    <View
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
  children,
  box,
}: DraggableSurfaceProps & { box: Size }) {
  const theme = useTheme();
  const canvas = useMemo(() => sizeFor(box), [sizeFor, box]);
  const homeOffset = useMemo(() => offsetForFocus(home, canvas, box), [home, canvas, box]);
  const room = maxOffset(canvas, box);
  const draggable = room.x > 0 || room.y > 0;

  // All'inizio, se c'è già un punto da mostrare (es. il luogo aperto), si parte da lì.
  const start = focus ? offsetForFocus(focus, canvas, box) : homeOffset;
  const x = useSharedValue(start.x);
  const y = useSharedValue(start.y);
  // La velocità arriva solo durante il movimento: la teniamo per lo scorrimento finale.
  const velocityX = useSharedValue(0);
  const velocityY = useSharedValue(0);
  const dragged = useSharedValue(false);
  const hintOpacity = useSharedValue(1);

  // Scelto un punto (es. dalla riga in basso), il contenuto scivola fino a lui.
  const focusX = focus?.x;
  const focusY = focus?.y;
  useEffect(() => {
    if (focusX === undefined || focusY === undefined) return;
    const target = offsetForFocus({ x: focusX, y: focusY }, canvas, box);
    x.value = withTiming(target.x, { duration: MOVE_MS });
    y.value = withTiming(target.y, { duration: MOVE_MS });
  }, [focusKey, focusX, focusY, canvas, box, x, y]);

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
        hintOpacity.value = withTiming(0, { duration: 300 });
      }
    },
    onDeactivate: () => {
      'worklet';
      // Lasciato andare, il contenuto scivola ancora un po' e si ferma prima dei bordi.
      const max = maxOffset(canvas, box);
      x.value = withDecay({ velocity: velocityX.value, clamp: [-max.x, max.x] });
      y.value = withDecay({ velocity: velocityY.value, clamp: [-max.y, max.y] });
    },
  });

  const canvasStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }],
  }));
  const hintStyle = useAnimatedStyle(() => ({ opacity: hintOpacity.value }));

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
            {children(canvas)}
          </Animated.View>
        </View>
      </GestureDetector>

      {draggable ? (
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
              x.value = withTiming(homeOffset.x, { duration: MOVE_MS });
              y.value = withTiming(homeOffset.y, { duration: MOVE_MS });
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
