import {
  validateEmail,
  validatePhone,
  validateName,
  validatePassword,
  validateRequiredField,
  validateFormStep
} from '../utils/validation';

describe('Form Validation Unit Tests', () => {
  describe('Empty field detection', () => {
    test('Empty field detection — Full Name: empty string returns false', () => {
      expect(validateName('')).toBe(false);
    });

    test('Empty field detection — Full Name: null/undefined returns false', () => {
      expect(validateName(null)).toBe(false);
      expect(validateName(undefined)).toBe(false);
    });

    test('Empty field detection — Full Name: whitespace only returns false', () => {
      expect(validateName('   ')).toBe(false);
    });

    test('Empty field detection — Full Name: valid name returns true', () => {
      expect(validateName('John Doe')).toBe(true);
    });
  });

  describe('Email format validation', () => {
    test('Valid email format: user@domain.com returns true', () => {
      expect(validateEmail('user@domain.com')).toBe(true);
    });

    test('Valid email format: test.user@example.org returns true', () => {
      expect(validateEmail('test.user@example.org')).toBe(true);
    });

    test('Invalid email — missing @: userdomain.com returns false', () => {
      expect(validateEmail('userdomain.com')).toBe(false);
    });

    test('Invalid email — incomplete: user@ returns false', () => {
      expect(validateEmail('user@')).toBe(false);
    });

    test('Invalid email — empty string returns false', () => {
      expect(validateEmail('')).toBe(false);
    });

    test('Invalid email — missing domain: user@ returns false', () => {
      expect(validateEmail('user@')).toBe(false);
    });
  });

  describe('Phone number validation', () => {
    test('Non-numeric phone number: abc123xyz returns false', () => {
      expect(validatePhone('abc123xyz')).toBe(false);
    });

    test('Phone too short (<7 digits): 12345 returns false', () => {
      expect(validatePhone('12345')).toBe(false);
    });

    test('Valid phone (10 digits): 7712345678 returns true', () => {
      expect(validatePhone('7712345678')).toBe(true);
    });

    test('Valid phone with formatting: (555) 123-4567 returns true', () => {
      expect(validatePhone('(555) 123-4567')).toBe(true);
    });

    test('Valid phone (7 digits): 1234567 returns true', () => {
      expect(validatePhone('1234567')).toBe(true);
    });

    test('Valid phone (15 digits): 123456789012345 returns true', () => {
      expect(validatePhone('123456789012345')).toBe(true);
    });

    test('Phone too long (>15 digits): 1234567890123456 returns false', () => {
      expect(validatePhone('1234567890123456')).toBe(false);
    });
  });
});