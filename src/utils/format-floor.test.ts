import { compareFloors, floorName, formatFloor, placeFloorName } from './format-floor';
import { describe, expect, it } from '@jest/globals';

describe('formatFloor', () => {
  it('names the ground floor', () => {
    expect(formatFloor(0)).toBe('Ground floor');
  });

  it('numbers upper floors and basements', () => {
    expect(formatFloor(2)).toBe('Floor 2');
    expect(formatFloor(-1)).toBe('Basement 1');
  });

  it('returns null when the floor is unknown', () => {
    expect(formatFloor(null)).toBeNull();
    expect(formatFloor(undefined)).toBeNull();
  });
});

describe('floorName', () => {
  it('uses the name on the signs when the floor has one', () => {
    expect(floorName({ level: 1, label: 'ZETA B' })).toBe('ZETA B');
  });

  it('falls back to the floor number', () => {
    expect(floorName({ level: 0, label: null })).toBe('Ground floor');
    expect(floorName({ level: -1, label: '' })).toBe('Basement 1');
  });
});

describe('placeFloorName', () => {
  it('uses the name of the floor so two floors on the same level stay distinct', () => {
    expect(placeFloorName({ floor: 0, building_floor: { label: 'Alfa 0' } })).toBe('Alfa 0');
    expect(placeFloorName({ floor: 0, building_floor: { label: 'BAS 0' } })).toBe('BAS 0');
  });

  it('falls back to the floor number, and to null outdoors', () => {
    expect(placeFloorName({ floor: 1, building_floor: { label: null } })).toBe('Floor 1');
    expect(placeFloorName({ floor: null, building_floor: null })).toBeNull();
  });
});

describe('compareFloors', () => {
  it('sorts by level, then by name on the same level', () => {
    const floors = [
      { level: 0, label: 'BAS 0' },
      { level: 1, label: 'Alfa 1' },
      { level: 0, label: 'Alfa 0' },
      { level: -1, label: 'Alfa -1' },
    ];
    expect([...floors].sort(compareFloors).map((f) => f.label)).toEqual([
      'Alfa -1',
      'Alfa 0',
      'BAS 0',
      'Alfa 1',
    ]);
  });
});
