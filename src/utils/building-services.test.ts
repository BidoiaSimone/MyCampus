import { describe, expect, it } from '@jest/globals';

import { countPlaces, servicesOf } from './building-services';

const classroom = { id: 'room', label_en: 'Classroom', icon: 'presentation', sort_order: 10 };
const toilets = { id: 'bathroom', label_en: 'Toilets', icon: 'toilet', sort_order: 140 };
const vending = { id: 'vending', label_en: 'Vending machine', icon: 'can-soda', sort_order: 100 };

describe('servicesOf', () => {
  it('groups the places by category and counts them', () => {
    const services = servicesOf([
      { category: toilets },
      { category: classroom },
      { category: toilets },
      { category: classroom },
      { category: classroom },
    ]);

    expect(services).toEqual([
      { category: classroom, count: 3 },
      { category: toilets, count: 2 },
    ]);
  });

  it('keeps the order of the guided search', () => {
    const services = servicesOf([{ category: toilets }, { category: vending }, { category: classroom }]);

    expect(services.map((service) => service.category.id)).toEqual(['room', 'vending', 'bathroom']);
  });

  it('has no services when the building has no places', () => {
    expect(servicesOf([])).toEqual([]);
  });
});

describe('countPlaces', () => {
  it('uses the singular for one place', () => {
    expect(countPlaces(1)).toBe('1 place');
    expect(countPlaces(4)).toBe('4 places');
  });
});
