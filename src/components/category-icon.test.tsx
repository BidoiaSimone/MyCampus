import { BookOpenText, CanSoda, Croissant, MapPin } from 'lucide-react-native';

import { categoryIcon } from './category-icon';

describe('categoryIcon', () => {
  it('finds the Lucide icon saved for a category', () => {
    expect(categoryIcon('book-open-text')).toBe(BookOpenText);
    expect(categoryIcon('can-soda')).toBe(CanSoda);
    expect(categoryIcon('croissant')).toBe(Croissant);
  });

  it('falls back to the map pin when the name is missing or unknown', () => {
    expect(categoryIcon(null)).toBe(MapPin);
    expect(categoryIcon(undefined)).toBe(MapPin);
    expect(categoryIcon('')).toBe(MapPin);
    expect(categoryIcon('not-an-icon')).toBe(MapPin);
  });
});
