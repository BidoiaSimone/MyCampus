import { describe, expect, it } from '@jest/globals';

import { dayRange, longDate } from './event-time';
import { isNewsOver, newsDateLabel, newsDateLong, newsDateNote, parseDay } from './news-date';

// Venerdì 11 dicembre 2026, 16:00.
const now = new Date(2026, 11, 11, 16, 0);

const none = { startsOn: null, endsOn: null };
const tomorrow = { startsOn: '2026-12-12', endsOn: null };
const week = { startsOn: '2026-12-14', endsOn: '2026-12-18' };
const ongoing = { startsOn: '2026-12-10', endsOn: '2026-12-12' };
const past = { startsOn: '2026-12-01', endsOn: null };

describe('parseDay', () => {
  it('reads the day in local time', () => {
    expect(parseDay('2026-12-15')).toEqual(new Date(2026, 11, 15));
  });
});

describe('dayRange and longDate', () => {
  it('writes ranges in one or two months', () => {
    expect(dayRange(new Date(2026, 11, 14), new Date(2026, 11, 18))).toBe('14 – 18 Dec');
    expect(dayRange(new Date(2026, 11, 29), new Date(2027, 0, 2))).toBe('29 Dec – 2 Jan');
    expect(dayRange(new Date(2026, 11, 14), new Date(2026, 11, 18), true)).toBe(
      'Mon 14 – Fri 18 Dec',
    );
  });

  it('writes the whole day', () => {
    expect(longDate(new Date(2026, 11, 12))).toBe('Saturday 12 December');
  });
});

describe('news dates', () => {
  it('has no label without a date', () => {
    expect(newsDateLabel(none, now)).toBeNull();
    expect(newsDateLong(none)).toBeNull();
    expect(newsDateNote(none, now)).toBeNull();
    expect(isNewsOver(none, now)).toBe(false);
  });

  it('labels one day like the events', () => {
    expect(newsDateLabel(tomorrow, now)).toBe('Tomorrow');
    expect(newsDateLabel(tomorrow, now, true)).toBe('Sat 12 Dec');
    expect(newsDateLong(tomorrow)).toBe('Saturday 12 December');
    expect(newsDateNote(tomorrow, now)).toBe('Tomorrow');
  });

  it('labels several days as a range', () => {
    expect(newsDateLabel(week, now)).toBe('14 – 18 Dec');
    expect(newsDateLong(week)).toBe('Mon 14 – Fri 18 Dec');
    expect(newsDateNote(week, now)).toBe('5 days · starts in 3 days');
    expect(newsDateNote(ongoing, now)).toBe('3 days · on now');
  });

  it('knows when a news is over', () => {
    expect(newsDateNote(past, now)).toBe('Over');
    expect(isNewsOver(past, now)).toBe(true);
    expect(isNewsOver(ongoing, now)).toBe(false);
  });
});
