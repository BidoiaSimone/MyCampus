import 'react-native-gesture-handler/jestSetup';

import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { createGestureController } from 'react-native-gesture-handler/jest-utils';
import { getAnimatedStyle } from 'react-native-reanimated';

import { fixedPlanSize, planScaleLimits } from '@/utils/floor-plan';
import { MAP_SCALE_LIMITS, maxOffset, type Size } from '@/utils/map-layout';

import { DraggableSurface } from './draggable-surface';

// Il mirino non c'entra con questi test (e panelui non viene compilato da Jest).
jest.mock('panelui-native/primitives/animated-pressable', () => ({ AnimatedPressable: () => null }));
jest.mock('@/components/glass-surface', () => ({ GlassSurface: () => null }));

// Lega i gesti al runtime nativo, che nei test non c'è.
jest.mock('react-native-worklets', () => ({
  ...jest.requireActual('react-native-worklets'),
  getUIRuntimeHolder: () => ({}),
}));

const box = { width: 360, height: 640 };
const canvas = { width: 468, height: 832 }; // 1,3 volte il riquadro, come la mappa del campus

function view() {
  // I tipi di Reanimated qui sono sbagliati (senza argomenti e senza risultato).
  const readStyle = getAnimatedStyle as unknown as (component: unknown) => {
    transform: Record<string, number>[];
  };
  const style = readStyle(screen.getByTestId('surface-canvas'));
  const { translateX, translateY, scale } = Object.assign({}, ...style.transform);
  return { x: translateX as number, y: translateY as number, scale: scale as number };
}

function expectNoEmptyBands() {
  const { x, y, scale } = view();
  const max = maxOffset(canvas, box, scale);
  expect(Math.abs(x)).toBeLessThanOrEqual(max.x + 0.01);
  expect(Math.abs(y)).toBeLessThanOrEqual(max.y + 0.01);
}

async function wait(ms: number) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

const corner = { focalX: 340, focalY: 600 };

/** Mappa ingrandita al massimo su un angolo, con le dita già sollevate. */
async function renderFullyZoomed() {
  await render(
    <GestureHandlerRootView>
      <DraggableSurface
        sizeFor={() => canvas}
        limits={MAP_SCALE_LIMITS}
        home={{ x: 0.5, y: 0.5 }}
        focus={null}
        focusKey={0}
        hint="Drag"
        recenterLabel="Recenter"
        onRecenter={jest.fn()}>
        {() => <Text>map</Text>}
      </DraggableSurface>
    </GestureHandlerRootView>,
  );
  await fireEvent(screen.getByTestId('surface'), 'layout', { nativeEvent: { layout: box } });
  const pinch = createGestureController('surface-pinch');
  await act(async () => {
    pinch.begin();
    pinch.activate({ scale: 1, ...corner });
    pinch.update({ scale: 10, ...corner });
    pinch.end();
  });
  await wait(50);
  expect(view().scale).toBeCloseTo(MAP_SCALE_LIMITS.max);
}

describe('DraggableSurface', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('stays fully zoomed when a quick pinch is also seen as a double tap', async () => {
    await renderFullyZoomed();
    const tap = createGestureController('surface-double-tap');
    const pan = createGestureController('surface-pan');
    const pinch = createGestureController('surface-pinch');

    // Su iOS ogni dito che si appoggia conta come un tocco: due dita = doppio tocco.
    // Il tocco finisce col primo dito che si alza, il trascinamento con l'ultimo.
    await act(async () => {
      tap.begin();
      pan.begin();
      pinch.begin();
      pinch.activate({ scale: 1, ...corner });
      pan.activate();
      pan.update({ translationX: -5, translationY: -5, velocityX: -50, velocityY: -50 });
      pinch.update({ scale: 1.5, ...corner });
      tap.activate({ x: 340, y: 600 });
      tap.end();
      pinch.end();
      pan.end();
    });
    await wait(1500);

    expect(view().scale).toBeCloseTo(MAP_SCALE_LIMITS.max);
    expectNoEmptyBands();
  });

  it('never shows empty bands when dragged while it is zooming out', async () => {
    await renderFullyZoomed();
    const tap = createGestureController('surface-double-tap');
    const pan = createGestureController('surface-pan');

    await act(async () => {
      tap.begin();
      tap.activate({ x: 340, y: 600 });
      tap.end();
    });
    await wait(50);
    await act(async () => {
      pan.begin();
      pan.activate();
      pan.update({ translationX: -5, translationY: -5, velocityX: -50, velocityY: -50 });
      pan.end();
    });
    await wait(1500);

    expect(view().scale).toBeCloseTo(MAP_SCALE_LIMITS.min);
    expectNoEmptyBands();
  });

  it('still zooms out with a real double tap', async () => {
    await renderFullyZoomed();
    // Dopo un pizzico, un doppio tocco vero deve continuare a funzionare.
    const tap = createGestureController('surface-double-tap');
    await act(async () => {
      tap.begin();
      tap.activate({ x: 340, y: 600 });
      tap.end();
    });
    await wait(1500);

    expect(view().scale).toBeCloseTo(MAP_SCALE_LIMITS.min);
    expectNoEmptyBands();
  });

  it('opens a floor plan whole and centred, even on a marked place, then zooms with a pinch', async () => {
    const image = { width: 2120, height: 512 };
    const limitsFor = (b: Size) => planScaleLimits(b, image);
    await render(
      <GestureHandlerRootView>
        <DraggableSurface
          sizeFor={(b) => fixedPlanSize(b, image)}
          limits={limitsFor}
          home={{ x: 0.5, y: 0.5 }}
          focus={{ x: 0.9, y: 0.1 }}
          focusKey={0}
          hint="Pinch"
          recenterLabel="Recenter"
          onRecenter={jest.fn()}>
          {() => <Text>plan</Text>}
        </DraggableSurface>
      </GestureHandlerRootView>,
    );
    await fireEvent(screen.getByTestId('surface'), 'layout', { nativeEvent: { layout: box } });
    await wait(500);

    const opened = view();
    expect(fixedPlanSize(box, image).width * opened.scale).toBeCloseTo(box.width);
    expect(opened.x).toBeCloseTo(0);
    expect(opened.y).toBeCloseTo(0);

    const pinch = createGestureController('surface-pinch');
    await act(async () => {
      pinch.begin();
      pinch.activate({ scale: 1, ...corner });
      pinch.update({ scale: 2, ...corner });
      pinch.end();
    });
    await wait(50);
    expect(view().scale).toBeCloseTo(opened.scale * 2);
  });
});
