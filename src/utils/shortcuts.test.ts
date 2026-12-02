import type { Category } from '@/data/types';

import { HOME_SHORTCUTS, pickShortcutCategories } from './shortcuts';

const category = (id: string, sort_order = 0): Category => ({
  id,
  label_en: id,
  label_it: id,
  icon: null,
  sort_order,
});

describe('HOME_SHORTCUTS', () => {
  it('has four shortcuts, one per button of the 2×2 grid', () => {
    expect(HOME_SHORTCUTS).toHaveLength(4);
    expect(new Set(HOME_SHORTCUTS).size).toBe(4);
  });
});

describe('pickShortcutCategories', () => {
  it('keeps the given order and skips categories that no longer exist', () => {
    const categories = [category('room', 1), category('bar', 7), category('smoking', 8)];
    const picked = pickShortcutCategories(['smoking', 'gone', 'room'], categories);
    expect(picked.map((c) => c.id)).toEqual(['smoking', 'room']);
  });
});
