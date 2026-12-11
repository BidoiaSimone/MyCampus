import { OTHER_GROUP_TITLE } from './category-groups';
import { groupPlaces } from './place-groups';

const place = (name: string, category_id: string) => ({ name, category_id });

describe('groupPlaces', () => {
  it('uses the groups of the guided search, in their order', () => {
    const groups = groupPlaces([
      place('Bathroom 1', 'bathroom'),
      place('Caffetteria', 'bar'),
      place('Aula Studio', 'study-room'),
    ]);
    expect(groups.map((group) => group.title)).toEqual([
      'Study',
      'Food & drinks',
      'In the building',
    ]);
  });

  it('keeps the order of the places inside a group', () => {
    const groups = groupPlaces([
      place('Water dispenser', 'water-dispenser'),
      place('Caffetteria', 'bar'),
      place('Vending machines', 'vending'),
    ]);
    expect(groups[0].places.map((p) => p.name)).toEqual([
      'Water dispenser',
      'Caffetteria',
      'Vending machines',
    ]);
  });

  it('puts unknown categories in Other, at the end', () => {
    const groups = groupPlaces([place('Mystery', 'zzz'), place('Lift', 'elevator')]);
    expect(groups.map((group) => group.title)).toEqual(['In the building', OTHER_GROUP_TITLE]);
  });

  it('returns no groups for a floor without places', () => {
    expect(groupPlaces([])).toEqual([]);
  });
});
