import {
  hasErrors,
  MIN_PASSWORD_LENGTH,
  normalizeEmail,
  normalizeName,
  validateEmail,
  validateName,
  validatePassword,
  validateSignIn,
  validateSignUp,
} from './auth-validation';

describe('normalize', () => {
  it('trims and lowercases the email', () => {
    expect(normalizeEmail('  Mario.Rossi@Stud.Unive.IT ')).toBe('mario.rossi@stud.unive.it');
  });

  it('collapses spaces in the name', () => {
    expect(normalizeName('  Mario   Rossi ')).toBe('Mario Rossi');
  });
});

describe('validateEmail', () => {
  it('accepts a normal address, even with spaces around it', () => {
    expect(validateEmail(' mario@stud.unive.it ')).toBeUndefined();
  });

  it('asks for an email when empty', () => {
    expect(validateEmail('   ')).toBe('Enter your email.');
  });

  it.each(['mario', 'mario@unive', 'mario @unive.it', '@unive.it'])('rejects %s', (email) => {
    expect(validateEmail(email)).toBeDefined();
  });
});

describe('validatePassword', () => {
  it('requires the minimum length', () => {
    expect(validatePassword('a'.repeat(MIN_PASSWORD_LENGTH - 1))).toBeDefined();
    expect(validatePassword('a'.repeat(MIN_PASSWORD_LENGTH))).toBeUndefined();
  });

  it('asks for a password when empty', () => {
    expect(validatePassword('')).toBe('Enter a password.');
  });
});

describe('validateName', () => {
  it('rejects a blank name', () => {
    expect(validateName('   ')).toBeDefined();
  });

  it('rejects a very long name', () => {
    expect(validateName('a'.repeat(61))).toBeDefined();
  });

  it('accepts a normal name', () => {
    expect(validateName('Giulia')).toBeUndefined();
  });
});

describe('form validation', () => {
  it('does not check the password length when signing in', () => {
    expect(hasErrors(validateSignIn({ email: 'a@b.it', password: 'short' }))).toBe(false);
  });

  it('reports every wrong field when signing up', () => {
    expect(validateSignUp({ name: '', email: 'nope', password: '123' })).toEqual({
      name: expect.any(String),
      email: expect.any(String),
      password: expect.any(String),
    });
  });

  it('passes a complete sign-up', () => {
    expect(
      hasErrors(
        validateSignUp({ name: 'Giulia', email: 'giulia@stud.unive.it', password: 'campus2026' }),
      ),
    ).toBe(false);
  });
});
