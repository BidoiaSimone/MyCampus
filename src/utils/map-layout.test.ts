import {
  clampOffset,
  coverSize,
  fixedMapSize,
  MAP_SCALE,
  MAP_SCALE_LIMITS,
  maxOffset,
  offsetForFocus,
  zoomAround,
} from './map-layout';

const image = { width: 1440, height: 2560 }; // 9:16
const phone = { width: 360, height: 640 }; // stesso rapporto
const card = { width: 360, height: 300 }; // la mappa piccola nella home

describe('coverSize', () => {
  it('fills a box with the same ratio exactly', () => {
    expect(coverSize(phone, image)).toEqual({ width: 360, height: 640 });
  });

  it('covers a wider box, overflowing vertically', () => {
    expect(coverSize(card, image)).toEqual({ width: 360, height: 640 });
  });
});

describe('fixedMapSize', () => {
  it('is the cover size made MAP_SCALE times bigger', () => {
    const size = fixedMapSize(phone, image);
    expect(size.width).toBeCloseTo(360 * MAP_SCALE);
    expect(size.height).toBeCloseTo(640 * MAP_SCALE);
  });

  it('always leaves something to drag on both sides', () => {
    const frame = { width: 347, height: 597 };
    const max = maxOffset(fixedMapSize(frame, image), frame);
    expect(max.x).toBeGreaterThan(0);
    expect(max.y).toBeGreaterThan(0);
  });
});

describe('MAP_SCALE_LIMITS', () => {
  it('lets the map shrink to exactly cover the box, and zoom in from there', () => {
    expect(MAP_SCALE_LIMITS.min).toBeCloseTo(1 / MAP_SCALE);
    expect(MAP_SCALE_LIMITS.max).toBeGreaterThan(1);
  });

  it('leaves no room to drag at the minimum scale on a box with the same ratio', () => {
    const frame = { width: 360, height: 640 };
    const max = maxOffset(fixedMapSize(frame, image), frame, MAP_SCALE_LIMITS.min);
    expect(max.x).toBeCloseTo(0);
    expect(max.y).toBeCloseTo(0);
  });
});

describe('maxOffset and clampOffset', () => {
  it('does not move when the map fits exactly', () => {
    expect(maxOffset({ width: 360, height: 640 }, phone)).toEqual({ x: 0, y: 0 });
  });

  it('lets a bigger map move by half of what overflows', () => {
    expect(maxOffset({ width: 720, height: 1280 }, phone)).toEqual({ x: 180, y: 320 });
  });

  it('keeps the edges of the map out of sight', () => {
    expect(clampOffset({ x: 999, y: -999 }, { width: 360, height: 640 }, card)).toEqual({
      x: 0,
      y: -170,
    });
  });

  it('lets a zoomed map move by half of what overflows', () => {
    expect(maxOffset(phone, phone, 2)).toEqual({ x: 180, y: 320 });
});

  it('does not move when the zoomed map is smaller than the box', () => {
    const max = maxOffset(phone, phone, 0.5);
    expect(max.x).toBeCloseTo(0);
    expect(max.y).toBeCloseTo(0);
  });

  it('keeps the edges of a zoomed map out of sight', () => {
    expect(clampOffset({ x: 999, y: -999 }, phone, phone, 2)).toEqual({ x: 180, y: -320 });
  });
});

describe('offsetForFocus', () => {
  it('centres the focus point when there is room', () => {
    const offset = offsetForFocus({ x: 0.5, y: 0.4 }, { width: 360, height: 640 }, card);
    expect(offset.x).toBe(0);
    expect(offset.y).toBeCloseTo(64);
  });

  it('stops at the edge instead of showing the background', () => {
    expect(offsetForFocus({ x: 0.5, y: 0 }, { width: 360, height: 640 }, card).y).toBe(170);
  });

  it('takes the zoom into account', () => {
    // a scala 2 la mappa è alta 1280: il punto al 40% sta 128 punti sopra il centro
    const offset = offsetForFocus({ x: 0.5, y: 0.4 }, phone, card, 2);
    expect(offset.x).toBeCloseTo(0);
    expect(offset.y).toBeCloseTo(128);
  });
});

describe('zoomAround', () => {
  const limits = { min: 1, max: 4 };
  const still = { scale: 1, offset: { x: 0, y: 0 } };

  it('multiplies the scale by the factor', () => {
    expect(zoomAround(still, 2, { x: 180, y: 320 }, phone, phone, limits).scale).toBe(2);
  });

  it('does not move the map when zooming around the centre', () => {
    const { offset } = zoomAround(still, 2, { x: 180, y: 320 }, phone, phone, limits);
    expect(offset.x).toBeCloseTo(0);
    expect(offset.y).toBeCloseTo(0);
  });

  it('keeps the point under the fingers where it was', () => {
    // dita a (270, 160): 90 a destra e 160 sopra il centro del riquadro
    const { scale, offset } = zoomAround(still, 2, { x: 270, y: 160 }, phone, phone, limits);
    expect(scale).toBe(2);
    // il punto della mappa sotto le dita, prima e dopo, misurato dal centro del riquadro:
    // spostamento + (distanza dal centro della mappa) * scala
    const before = 0 + 90 * 1;
    const after = offset.x + 90 * scale;
    expect(after).toBeCloseTo(before);
    expect(offset.y + -160 * scale).toBeCloseTo(-160);
  });

  it('never goes beyond the maximum scale', () => {
    expect(zoomAround(still, 10, { x: 180, y: 320 }, phone, phone, limits).scale).toBe(4);
  });

  it('never goes below the minimum scale, and then does not move', () => {
    const result = zoomAround(still, 0.1, { x: 50, y: 50 }, phone, phone, limits);
    expect(result.scale).toBe(1);
    expect(result.offset.x).toBeCloseTo(0);
    expect(result.offset.y).toBeCloseTo(0);
  });

  it('never shows the edges of the map when zooming out', () => {
    // molto ingrandita e spostata al massimo, poi si rimpicciolisce attorno al centro
    const zoomed = { scale: 2, offset: { x: 180, y: 320 } };
    const { scale, offset } = zoomAround(zoomed, 0.5, { x: 180, y: 320 }, phone, phone, limits);
    expect(scale).toBe(1);
    expect(offset.x).toBeCloseTo(0);
    expect(offset.y).toBeCloseTo(0);
  });

  it('keeps the offset within what the new scale allows', () => {
    const { scale, offset } = zoomAround(still, 2, { x: 0, y: 0 }, phone, phone, limits);
    const max = maxOffset(phone, phone, scale);
    expect(Math.abs(offset.x)).toBeLessThanOrEqual(max.x);
    expect(Math.abs(offset.y)).toBeLessThanOrEqual(max.y);
  });
});