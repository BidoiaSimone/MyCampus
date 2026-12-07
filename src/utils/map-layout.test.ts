import {
  clampOffset,
  coverSize,
  fixedMapSize,
  MAP_SCALE,
  maxOffset,
  offsetForFocus,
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
});
