import { describe, expect, it } from '@jest/globals';

import { validateNewsForm } from './news-form';

const monday = new Date(2026, 11, 14, 9, 30);
const friday = new Date(2026, 11, 18);

const values = {
  title: '  Library open until midnight ',
  description: ' Open until 24:00. ',
  buildingId: 'beta',
  spot: ' Library ',
  dateMode: 'several' as const,
  from: monday,
  to: friday,
};

describe('validateNewsForm', () => {
  it('cleans up the text and keeps the days without the time', () => {
    expect(validateNewsForm(values)).toEqual({
      ok: true,
      title: 'Library open until midnight',
      description: 'Open until 24:00.',
      buildingId: 'beta',
      spot: 'Library',
      startsOn: new Date(2026, 11, 14),
      endsOn: new Date(2026, 11, 18),
    });
  });

  it('needs a title and a description', () => {
    const result = validateNewsForm({ ...values, title: ' ', description: '' });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.title).toBeDefined();
      expect(result.errors.description).toBeDefined();
    }
  });

  it('rejects text longer than the database allows', () => {
    const result = validateNewsForm({ ...values, title: 'x'.repeat(81) });
    expect(result.ok).toBe(false);
  });

  it('wants the last day after the first', () => {
    const result = validateNewsForm({ ...values, to: new Date(2026, 11, 14, 18, 0) });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.to).toBeDefined();
  });

  it('keeps only the first day for a one-day news, and none without a date', () => {
    const one = validateNewsForm({ ...values, dateMode: 'one', to: monday });
    expect(one.ok && [one.startsOn, one.endsOn]).toEqual([new Date(2026, 11, 14), null]);
    const none = validateNewsForm({ ...values, dateMode: 'none' });
    expect(none.ok && [none.startsOn, none.endsOn]).toEqual([null, null]);
  });

  it('drops the spot when there is no building', () => {
    const result = validateNewsForm({ ...values, buildingId: null });
    expect(result.ok && result.spot).toBeNull();
  });
});
