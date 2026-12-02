import type { Category } from '@/data/types';

import { filterCategories, groupCategories, OTHER_GROUP_TITLE } from './category-groups';

const category = (id: string, label_en = id, label_it = id, sort_order = 0): Category => ({
  id,
  label_en,
  label_it,
  icon: null,
  sort_order,
});

describe('groupCategories', () => {
  it('follows the group order and skips empty groups', () => {
    const groups = groupCategories([category('microwave'), category('library'), category('aed')]);
    expect(groups.map((group) => group.title)).toEqual(['Study', 'Food & drinks', 'Safety']);
  });

  it('leaves out the excluded categories without moving them to Other', () => {
    const groups = groupCategories([category('room'), category('library')], ['room']);
    expect(groups).toHaveLength(1);
    expect(groups[0].categories.map((c) => c.id)).toEqual(['library']);
  });

  it('puts unknown categories in Other, by sort order', () => {
    const groups = groupCategories([category('zzz', 'Z', 'Z', 9), category('yyy', 'Y', 'Y', 1)]);
    expect(groups).toEqual([
      { title: OTHER_GROUP_TITLE, categories: [category('yyy', 'Y', 'Y', 1), category('zzz', 'Z', 'Z', 9)] },
    ]);
  });
});

describe('filterCategories', () => {
  const all = [
    category('bar', 'Café / bar', 'Bar'),
    category('printer', 'Printer / copier', 'Stampante / fotocopiatrice'),
  ];

  it('matches English and Italian names, ignoring case and accents', () => {
    expect(filterCategories(all, 'CAFE').map((c) => c.id)).toEqual(['bar']);
    expect(filterCategories(all, 'stamp').map((c) => c.id)).toEqual(['printer']);
  });

  it('returns everything for an empty query', () => {
    expect(filterCategories(all, '  ')).toHaveLength(2);
  });
});
