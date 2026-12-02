import { rowsOf } from './rows-of';

describe('rowsOf', () => {
  it('splits into rows, the last one shorter', () => {
    expect(rowsOf([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(rowsOf([], 2)).toEqual([]);
  });
});
