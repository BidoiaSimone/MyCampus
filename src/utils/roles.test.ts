import { describe, expect, it } from '@jest/globals';

import { canReview } from './roles';

describe('canReview', () => {
  it('lets moderators and admins review', () => {
    expect(canReview('moderator')).toBe(true);
    expect(canReview('admin')).toBe(true);
  });

  it('keeps students and unknown profiles out', () => {
    expect(canReview('student')).toBe(false);
    expect(canReview(undefined)).toBe(false);
  });
});
