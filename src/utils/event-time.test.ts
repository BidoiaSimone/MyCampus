import { describe, expect, it } from '@jest/globals';

import {
  dayTitle,
  eventWhen,
  formatTime,
  groupByDay,
  isInWeek,
  shortDay,
  startOfWeek,
  startsIn,
  timeAgo,
  timeRange,
  upcomingWeeks,
  weekRange,
} from './event-time';

// Lunedì 7 dicembre 2026, 12:30, nell'ora del telefono.
const now = new Date(2026, 11, 7, 12, 30);
const at = (day: number, hours: number, minutes = 0) => new Date(2026, 11, day, hours, minutes);
const iso = (date: Date) => date.toISOString();

describe('formatTime and timeRange', () => {
  it('writes the time on 24 hours with two digits', () => {
    expect(formatTime(at(7, 9, 5))).toBe('09:05');
    expect(formatTime(at(7, 18, 0))).toBe('18:00');
  });

  it('shows the end only when there is one', () => {
    expect(timeRange(at(7, 14, 30), at(7, 16))).toBe('14:30 – 16:00');
    expect(timeRange(at(7, 14, 30), null)).toBe('14:30');
  });
});

describe('shortDay and dayTitle', () => {
  it('says today and tomorrow', () => {
    expect(shortDay(at(7, 20), now)).toBe('Today');
    expect(shortDay(at(8, 9), now)).toBe('Tomorrow');
    expect(dayTitle(at(8, 9), now)).toBe('Tomorrow');
  });

  it('uses the weekday within the week, the full date later on', () => {
    expect(shortDay(at(9, 10), now)).toBe('Wed 9');
    expect(dayTitle(at(9, 10), now)).toBe('Wednesday');
    expect(shortDay(at(16, 10), now)).toBe('Wed 16 Dec');
    expect(dayTitle(at(16, 10), now)).toBe('Wed 16 Dec');
  });
});

describe('eventWhen', () => {
  it('puts the day and the times in the yellow label', () => {
    expect(eventWhen({ startsAt: iso(at(7, 14, 30)), endsAt: iso(at(7, 16)) }, now)).toBe(
      'Today · 14:30 – 16:00',
    );
    expect(eventWhen({ startsAt: iso(at(9, 18)), endsAt: null }, now)).toBe('Wed 9 · 18:00');
  });
});

describe('startsIn', () => {
  it('counts the minutes in the last hour', () => {
    expect(startsIn({ startsAt: iso(at(7, 12, 55)), endsAt: null }, now)).toBe('Starts in 25 min');
  });

  it('counts the hours within a day', () => {
    expect(startsIn({ startsAt: iso(at(7, 14, 30)), endsAt: iso(at(7, 16)) }, now)).toBe(
      'Starts in 2 h',
    );
  });

  it('says when an event is happening', () => {
    expect(startsIn({ startsAt: iso(at(7, 12)), endsAt: iso(at(7, 13)) }, now)).toBe(
      'Happening now',
    );
    // Senza fine conta come in corso per un'ora.
    expect(startsIn({ startsAt: iso(at(7, 12)), endsAt: null }, now)).toBe('Happening now');
  });

  it('says nothing for events far away or already over', () => {
    expect(startsIn({ startsAt: iso(at(9, 10)), endsAt: null }, now)).toBeNull();
    expect(startsIn({ startsAt: iso(at(7, 9)), endsAt: iso(at(7, 10)) }, now)).toBeNull();
  });
});

describe('groupByDay', () => {
  it('keeps the order and puts events of the same day together', () => {
    const events = [
      { id: 'a', startsAt: iso(at(7, 14)), endsAt: null },
      { id: 'b', startsAt: iso(at(7, 17)), endsAt: null },
      { id: 'c', startsAt: iso(at(9, 10)), endsAt: null },
    ];
    const days = groupByDay(events, now);
    expect(days.map((day) => [day.title, day.date, day.events.map((event) => event.id)])).toEqual([
      ['Today', 'Mon 7 Dec', ['a', 'b']],
      ['Wednesday', 'Wed 9 Dec', ['c']],
    ]);
  });

  it('returns nothing for no events', () => {
    expect(groupByDay([], now)).toEqual([]);
  });
});

describe('weeks', () => {
  it('starts every week on Monday', () => {
    // Domenica 13 dicembre appartiene ancora alla settimana di lunedì 7.
    expect(startOfWeek(at(13, 22))).toEqual(new Date(2026, 11, 7));
    expect(startOfWeek(at(14, 0, 1))).toEqual(new Date(2026, 11, 14));
  });

  it('writes the range of a week, also across two months', () => {
    expect(weekRange(new Date(2026, 11, 21))).toBe('21 – 27 Dec');
    expect(weekRange(new Date(2026, 11, 28))).toBe('28 Dec – 3 Jan');
  });

  it('labels the weeks of the slider from this one on', () => {
    const weeks = upcomingWeeks(new Date(2026, 11, 9, 9, 48), 4);
    expect(weeks.map((week) => week.label)).toEqual([
      'This week',
      'Next week',
      '21 – 27 Dec',
      '28 Dec – 3 Jan',
    ]);
    expect(weeks[0].start).toEqual(new Date(2026, 11, 7));
    expect(weeks[0].end).toEqual(new Date(2026, 11, 14));
  });

  it('puts an event in the week it starts in', () => {
    const [thisWeek, nextWeek] = upcomingWeeks(now, 2);
    const wednesday = { startsAt: iso(at(9, 18)), endsAt: null };
    const monday = { startsAt: iso(at(14, 10)), endsAt: null };
    expect(isInWeek(wednesday, thisWeek, now)).toBe(true);
    expect(isInWeek(monday, thisWeek, now)).toBe(false);
    expect(isInWeek(monday, nextWeek, now)).toBe(true);
  });

  it('keeps an event that started last week and is still on in this week', () => {
    const [thisWeek] = upcomingWeeks(now, 1);
    const long = { startsAt: iso(at(5, 10)), endsAt: iso(at(8, 18)) };
    expect(isInWeek(long, thisWeek, now)).toBe(true);
  });
});

describe('timeAgo', () => {
  it('counts minutes and hours on the same day', () => {
    expect(timeAgo(at(7, 12, 29), now)).toBe('1 min ago');
    expect(timeAgo(new Date(now.getTime() - 20 * 1000), now)).toBe('just now');
    expect(timeAgo(at(7, 10, 15), now)).toBe('2 h ago');
  });

  it('uses days after midnight, then the date', () => {
    expect(timeAgo(at(6, 23), now)).toBe('yesterday');
    expect(timeAgo(at(4, 9), now)).toBe('3 days ago');
    expect(timeAgo(at(1, 9), now)).toBe('6 days ago');
    expect(timeAgo(new Date(2026, 10, 30, 9), now)).toBe('Mon 30 Nov');
  });
});
