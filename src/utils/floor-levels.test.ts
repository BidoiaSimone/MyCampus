import { groupFloorsByLevel, startLevelIndex } from './floor-levels';
import { describe, expect, it } from '@jest/globals';

describe('groupFloorsByLevel', () => {
  const floors = [
    { id: 4, level: 1, label: 'Alfa 1' },
    { id: 3, level: 0, label: 'BAS 0' },
    { id: 2, level: 0, label: 'Alfa 0' },
    { id: 1, level: -1, label: null },
  ];
  const places = [{ floor_id: 3 }, { floor_id: 3 }, { floor_id: 4 }, { floor_id: null }];

  it('groups the floors by level, from the lowest', () => {
    const levels = groupFloorsByLevel(floors, places);
    expect(levels.map((item) => item.level)).toEqual([-1, 0, 1]);
    expect(levels.map((item) => item.name)).toEqual(['Basement 1', 'Ground floor', 'Floor 1']);
    expect(levels.map((item) => item.short)).toEqual(['−1', '0', '1']);
  });

  it('keeps every floor of a level, sorted by name', () => {
    const ground = groupFloorsByLevel(floors, places)[1];
    expect(ground.sections.map((section) => section.name)).toEqual(['Alfa 0', 'BAS 0']);
  });

  it('counts the places of each floor, even on the same level', () => {
    const [basement, ground, first] = groupFloorsByLevel(floors, places);
    expect(basement.sections[0].placeCount).toBe(0);
    expect(ground.sections.map((section) => section.placeCount)).toEqual([0, 2]);
    expect(first.sections[0].placeCount).toBe(1);
  });
});

describe('startLevelIndex', () => {
  it('starts from the ground floor when there is one', () => {
    const levels = groupFloorsByLevel(
      [
        { id: 1, level: -1, label: null },
        { id: 2, level: 0, label: null },
      ],
      [],
    );
    expect(startLevelIndex(levels)).toBe(1);
  });

  it('otherwise starts from the lowest level', () => {
    const levels = groupFloorsByLevel([{ id: 1, level: 2, label: null }], []);
    expect(startLevelIndex(levels)).toBe(0);
  });
});
