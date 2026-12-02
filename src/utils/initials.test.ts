import { initials } from './initials';

describe('initials', () => {
  it('takes the first letter of the first and last name', () => {
    expect(initials('Lucia Maria Rossi')).toBe('LR');
  });

  it('uses one letter for a single name, in capitals', () => {
    expect(initials('luca')).toBe('L');
  });

  it('ignores extra spaces', () => {
    expect(initials('  Anna   Bianchi ')).toBe('AB');
  });

  it('returns nothing when there is no name', () => {
    expect(initials(null)).toBe('');
    expect(initials(undefined)).toBe('');
    expect(initials('   ')).toBe('');
  });

  it('keeps letters made of more than one character together', () => {
    expect(initials('Élodie Ñúñez')).toBe('ÉÑ');
  });
});
