import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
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
} from 'react-native-reanimated';

import { MapCanvas } from '@/components/map-canvas';
import type { CampusMap, MapPin } from '@/data/types';
import { pinsCenter } from '@/utils/campus-map';
import {
  clampOffset,
  coverSize,
  maxOffset,
  MIN_SCALE,
  offsetForFocus,
  zoomAround,
  type Size,
} from '@/utils/map-layout';

/** Con il doppio tocco si arriva qui; un altro doppio tocco torna alla mappa intera. */
const DOUBLE_TAP_SCALE = 2.5;

type ZoomableMapProps = {
  map: CampusMap;
  onPinPress: (pin: MapPin) => void;
};

/**
 * La mappa grande: due dita per ingrandire, un dito per spostarsi, doppio tocco per zoomare.
 * I gesti girano sul thread UI (Gesture Handler + Reanimated): niente scatti anche su telefoni lenti.
 */
export function ZoomableMap({ map, onPinPress }: ZoomableMapProps) {
  const [box, setBox] = useState<Size>();

  return (
    <View
      style={styles.fill}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setBox({ width, height });
      }}>
      {box ? <ZoomableCanvas map={map} box={box} onPinPress={onPinPress} /> : null}
    </View>
  );
}

function ZoomableCanvas({ map, box, onPinPress }: ZoomableMapProps & { box: Size }) {
  const canvas = coverSize(box, map.size);
  const start = offsetForFocus(pinsCenter(map.pins), canvas, box);

  const scale = useSharedValue(MIN_SCALE);
  const x = useSharedValue(start.x);
  const y = useSharedValue(start.y);
  // La velocità arriva solo durante il movimento: la teniamo per lo scorrimento finale.
  const velocityX = useSharedValue(0);
  const velocityY = useSharedValue(0);

  function stopMotion() {
    'worklet';
    cancelAnimation(x);
    cancelAnimation(y);
  }

  const pinch = usePinchGesture({
    onBegin: () => {
      'worklet';
      stopMotion();
    },
    onUpdate: (event) => {
      'worklet';
      const next = zoomAround(
        { scale: scale.value, offset: { x: x.value, y: y.value } },
        event.scaleChange,
        { x: event.focalX, y: event.focalY },
        canvas,
        box,
      );
      scale.value = next.scale;
      x.value = next.offset.x;
      y.value = next.offset.y;
    },
  });

  const pan = usePanGesture({
    onBegin: () => {
      'worklet';
      stopMotion();
    },
    onUpdate: (event) => {
      'worklet';
      const next = clampOffset(
        { x: x.value + event.changeX, y: y.value + event.changeY },
        canvas,
        box,
        scale.value,
      );
      x.value = next.x;
      y.value = next.y;
      velocityX.value = event.velocityX;
      velocityY.value = event.velocityY;
    },
    onDeactivate: () => {
      'worklet';
      // Lasciata andare, la mappa scivola ancora un po' e si ferma prima dei bordi.
      const max = maxOffset(canvas, box, scale.value);
      x.value = withDecay({ velocity: velocityX.value, clamp: [-max.x, max.x] });
      y.value = withDecay({ velocity: velocityY.value, clamp: [-max.y, max.y] });
    },
  });

  const doubleTap = useTapGesture({
    numberOfTaps: 2,
    onActivate: (event) => {
      'worklet';
      stopMotion();
      const zoomedIn = scale.value > MIN_SCALE + 0.01;
      const next = zoomedIn
        ? { scale: MIN_SCALE, offset: clampOffset({ x: x.value, y: y.value }, canvas, box, MIN_SCALE) }
        : zoomAround(
            { scale: scale.value, offset: { x: x.value, y: y.value } },
            DOUBLE_TAP_SCALE / scale.value,
            { x: event.x, y: event.y },
            canvas,
            box,
          );
      scale.value = withTiming(next.scale);
      x.value = withTiming(next.offset.x);
      y.value = withTiming(next.offset.y);
    },
  });

  const gesture = useSimultaneousGestures(pinch, pan, doubleTap);

  const canvasStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }, { scale: scale.value }],
  }));

  return (
    <GestureDetector gesture={gesture}>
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
          <MapCanvas map={map} size={canvas} zoom={scale} onPinPress={onPinPress} />
        </Animated.View>
      </View>
    </GestureDetector>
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
});
