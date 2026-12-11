import { containSize, toFloorPlan, toPlanSpot } from './floor-plan';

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
