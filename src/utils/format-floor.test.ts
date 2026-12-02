import { floorName, formatFloor } from './format-floor';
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
