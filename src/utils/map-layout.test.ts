import { clampOffset, coverSize, maxOffset, offsetForFocus, zoomAround } from './map-layout';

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

describe('maxOffset and clampOffset', () => {
  it('does not move when the map fits exactly', () => {
    expect(maxOffset({ width: 360, height: 640 }, phone, 1)).toEqual({ x: 0, y: 0 });
  });

  it('lets a zoomed map move by half of what overflows', () => {
    expect(maxOffset({ width: 360, height: 640 }, phone, 2)).toEqual({ x: 180, y: 320 });
  });

  it('keeps the edges of the map out of sight', () => {
    expect(clampOffset({ x: 999, y: -999 }, { width: 360, height: 640 }, card, 1)).toEqual({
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

describe('zoomAround', () => {
  const canvas = { width: 360, height: 640 };

  it('keeps the point under the fingers still', () => {
    const focal = { x: 270, y: 160 }; // a destra, in alto
    const result = zoomAround({ scale: 1, offset: { x: 0, y: 0 } }, 2, focal, canvas, phone);
    expect(result.scale).toBe(2);
    // Il punto a 90 punti a destra del centro e 160 sopra: raddoppiato, la mappa si sposta in senso opposto.
    expect(result.offset).toEqual({ x: -90, y: 160 });
  });

  it('never zooms out below the whole map or beyond the maximum', () => {
    const center = { x: 180, y: 320 };
    expect(zoomAround({ scale: 1, offset: { x: 0, y: 0 } }, 0.5, center, canvas, phone).scale).toBe(1);
    expect(zoomAround({ scale: 3, offset: { x: 0, y: 0 } }, 10, center, canvas, phone).scale).toBe(4);
  });
});
