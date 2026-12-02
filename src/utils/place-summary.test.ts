import { summarizePlaces } from './place-summary';

describe('summarizePlaces', () => {
  it('names the floor when all places are on one floor', () => {
    expect(summarizePlaces([0, 0])).toBe('2 places · Ground floor');
    expect(summarizePlaces([-1])).toBe('1 place · Basement 1');
  });

  it('lists the floors in order, without repeats', () => {
    expect(summarizePlaces([2, -1, 0, 2])).toBe('4 places · Floors −1, 0, 2');
  });

  it('counts outdoor places without adding a floor', () => {
    expect(summarizePlaces([null])).toBe('1 place');
    expect(summarizePlaces([null, 1])).toBe('2 places · Floor 1');
  });
});
