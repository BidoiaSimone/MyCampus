import { authErrorMessage, isSessionGone } from './auth-errors';

describe('authErrorMessage', () => {
  it('explains wrong credentials', () => {
    expect(authErrorMessage({ code: 'invalid_credentials', status: 400 })).toBe(
      'Wrong email or password.',
    );
  });

  it('flags a project that still requires email confirmation', () => {
    expect(authErrorMessage({ code: 'email_confirmation_enabled' })).toMatch(/account was created/);
  });

  it('recognises a network failure', () => {
    expect(authErrorMessage({ name: 'AuthRetryableFetchError', status: 0 })).toMatch(/connection/);
  });

  it('treats an unknown 429 as a rate limit', () => {
    expect(authErrorMessage({ code: 'something_new', status: 429 })).toMatch(/Too many attempts/);
  });

  it('falls back to a generic message', () => {
    expect(authErrorMessage(new Error('boom'))).toBe(
      'Something went wrong. Try again in a moment.',
    );
    expect(authErrorMessage(undefined)).toBe('Something went wrong. Try again in a moment.');
  });
});

describe('isSessionGone', () => {
  it('recognises a session whose user no longer exists', () => {
    expect(isSessionGone({ code: 'user_not_found', status: 403 })).toBe(true);
    expect(isSessionGone({ code: 'session_not_found' })).toBe(true);
  });

  it('ignores other errors', () => {
    expect(isSessionGone({ code: 'invalid_credentials' })).toBe(false);
    expect(isSessionGone({ name: 'AuthRetryableFetchError', status: 0 })).toBe(false);
    expect(isSessionGone(new Error('boom'))).toBe(false);
    expect(isSessionGone(undefined)).toBe(false);
  });
});
