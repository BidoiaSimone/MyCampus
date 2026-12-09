import { describe, expect, it } from '@jest/globals';

import { placeLabel, validateEventForm } from './event-form';

// Lunedì 7 dicembre 2026, 12:30.
const now = new Date(2026, 11, 7, 12, 30);
const wednesday = new Date(2026, 11, 9);
const today = new Date(2026, 11, 7);

const values = {
  title: 'Board games night',
  description: '',
  day: wednesday,
  from: { hour: 18, minute: 0 },
  to: { hour: 21, minute: 0 },
  spot: '',
};

describe('placeLabel', () => {
  const alfa = { name: 'Alfa' };

  it('joins the building and the spot', () => {
    expect(placeLabel({ building: alfa, spot: 'Room A1' })).toBe('Alfa · Room A1');
    expect(placeLabel({ building: alfa, spot: null })).toBe('Alfa');
    expect(placeLabel({ building: null, spot: 'Main gate' })).toBe('Main gate');
  });

  it('says whole campus when there is no place', () => {
    expect(placeLabel({ building: null, spot: null })).toBe('Whole campus');
  });
});

describe('validateEventForm', () => {
  it('builds the start and the end on the chosen day', () => {
    const result = validateEventForm(
      {
        ...values,
        title: ' Board games night ',
        spot: '  Atrium ',
        description: ' Bring friends ',
      },
      now,
    );
    expect(result).toEqual({
      ok: true,
      title: 'Board games night',
      description: 'Bring friends',
      startsAt: new Date(2026, 11, 9, 18, 0),
      endsAt: new Date(2026, 11, 9, 21, 0),
      spot: 'Atrium',
    });
  });

  it('only keeps the date of the chosen day', () => {
    const result = validateEventForm({ ...values, day: new Date(2026, 11, 9, 23, 59) }, now);
    expect(result.ok && result.startsAt).toEqual(new Date(2026, 11, 9, 18, 0));
  });

  it('lets the end time out', () => {
    const result = validateEventForm({ ...values, to: undefined }, now);
    expect(result.ok && result.endsAt).toBeNull();
  });

  it('asks for a name and a start time', () => {
    const result = validateEventForm({ ...values, title: '  ', from: undefined }, now);
    expect(result).toEqual({
      ok: false,
      errors: { title: 'Give the event a name.', from: 'When does it start?' },
    });
  });

  it('refuses a name that is too long', () => {
    const result = validateEventForm({ ...values, title: 'x'.repeat(81) }, now);
    expect(result).toEqual({ ok: false, errors: { title: 'Keep it under 80 characters.' } });
  });

  it('refuses a start in the past and an end before the start', () => {
    expect(
      validateEventForm(
        { ...values, day: today, from: { hour: 9, minute: 0 }, to: undefined },
        now,
      ),
    ).toEqual({ ok: false, errors: { from: 'This time has already passed.' } });
    expect(validateEventForm({ ...values, to: { hour: 17, minute: 0 } }, now)).toEqual({
      ok: false,
      errors: { to: 'It has to end after it starts.' },
    });
  });
});
