import { MAP_SCALE } from './map-layout';
import {
  containSize,
  fixedPlanSize,
  PLAN_MAX_SCALE,
  PLAN_PIXELS_PER_POINT,
  planScaleLimits,
  toFloorPlan,
  toPlanSpot,
} from './floor-plan';

const url = (path: string) => `https://example.test/floor-plans/${path}`;

describe('toFloorPlan', () => {
  const row = {
    plan_light_path: 'alfa/bas-2-light.png',
    plan_dark_path: 'alfa/bas-2-dark.png',
    plan_width: 1600,
    plan_height: 900,
  };

  it('builds the image URLs and keeps the size', () => {
    expect(toFloorPlan(row, url)).toEqual({
      lightUrl: 'https://example.test/floor-plans/alfa/bas-2-light.png',
      darkUrl: 'https://example.test/floor-plans/alfa/bas-2-dark.png',
      size: { width: 1600, height: 900 },
    });
  });

  it('has no dark image when only the light one exists', () => {
    expect(toFloorPlan({ ...row, plan_dark_path: null }, url)?.darkUrl).toBeNull();
  });

  it('returns null for a floor without a plan', () => {
    expect(
      toFloorPlan(
        { plan_light_path: null, plan_dark_path: null, plan_width: null, plan_height: null },
        url,
      ),
    ).toBeNull();
  });
});

describe('toPlanSpot', () => {
  it('returns the point when both coordinates are there', () => {
    expect(toPlanSpot({ plan_x: 0.2, plan_y: 0.75 })).toEqual({ x: 0.2, y: 0.75 });
  });

  it('keeps a point on the edge (0 is a real coordinate)', () => {
    expect(toPlanSpot({ plan_x: 0, plan_y: 0 })).toEqual({ x: 0, y: 0 });
  });

  it('returns null when the place is not marked', () => {
    expect(toPlanSpot({ plan_x: null, plan_y: null })).toBeNull();
  });
});

describe('containSize', () => {
  it('fits a wide plan to the width of the box', () => {
    expect(containSize({ width: 330, height: 220 }, { width: 1600, height: 800 })).toEqual({
      width: 330,
      height: 165,
    });
  });

  it('fits a tall plan to the height of the box', () => {
    expect(containSize({ width: 330, height: 220 }, { width: 900, height: 1800 })).toEqual({
      width: 110,
      height: 220,
    });
  });

  it('draws nothing before the box is measured', () => {
    expect(containSize({ width: 0, height: 220 }, { width: 100, height: 100 })).toEqual({
      width: 0,
      height: 0,
    });
  });
});

describe('fixedPlanSize', () => {
  const phone = { width: 360, height: 560 };

  it('is as big as the campus map when that keeps the plan sharp', () => {
    // verticale: coprire il riquadro non la ingrandisce troppo
    const size = fixedPlanSize(phone, { width: 2120, height: 1800 });
    expect(size.height).toBeCloseTo(560 * MAP_SCALE);
    expect(size.width).toBeCloseTo((560 * MAP_SCALE * 2120) / 1800);
  });

  it('stops at PLAN_PIXELS_PER_POINT for a wide plan, keeping its shape', () => {
    const size = fixedPlanSize(phone, { width: 2120, height: 512 });
    expect(size.width).toBeCloseTo(2120 / PLAN_PIXELS_PER_POINT);
    expect(size.height).toBeCloseTo((size.width * 512) / 2120);
  });

  it('still fits the whole plan in a box wider than that (tablet)', () => {
    const size = fixedPlanSize({ width: 1300, height: 900 }, { width: 2120, height: 512 });
    expect(size.width).toBeCloseTo(1300);
  });
});

describe('planScaleLimits', () => {
  const phone = { width: 360, height: 560 };

  it.each([
    ['wide', { width: 2120, height: 512 }],
    ['almost square', { width: 2120, height: 1800 }],
    ['tall', { width: 700, height: 2100 }],
  ])('starts with the whole %s plan inside the box, touching two edges', (_, image) => {
    const drawn = fixedPlanSize(phone, image);
    const { min, max } = planScaleLimits(phone, image);
    const width = drawn.width * min;
    const height = drawn.height * min;
    expect(width).toBeLessThanOrEqual(phone.width + 0.01);
    expect(height).toBeLessThanOrEqual(phone.height + 0.01);
    expect(Math.max(width / phone.width, height / phone.height)).toBeCloseTo(1);
    expect(max).toBe(PLAN_MAX_SCALE);
  });

  it('can still zoom on a tablet, where the plan is drawn to fit', () => {
    const { min, max } = planScaleLimits({ width: 1300, height: 900 }, { width: 2120, height: 512 });
    expect(min).toBeCloseTo(1);
    expect(max).toBeGreaterThan(min);
  });
});
