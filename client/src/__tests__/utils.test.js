import { describe, expect, it } from 'vitest';
import { formatCurrency, formatDate, formatMonth } from '../utils/format.js';
import { validateEmail, validateName, validatePassword } from '../utils/validators.js';

describe('format utils', () => {
  it('formats INR amounts with en-IN grouping and optional decimals', () => {
    expect(formatCurrency(150000)).toBe('₹1,50,000');
    expect(formatCurrency(250.5)).toBe('₹250.50');
    expect(formatCurrency(0)).toBe('₹0');
  });

  it('formats ISO dates and YYYY-MM months in UTC', () => {
    expect(formatDate('2026-12-19T00:00:00Z')).toBe('19 Dec 2026');
    expect(formatMonth('2026-12')).toBe('Dec 2026');
  });
});

describe('validator utils', () => {
  it('validates names, emails, and passwords mirroring server rules', () => {
    expect(validateName('A')).not.toBe('');
    expect(validateName('Asha')).toBe('');

    expect(validateEmail('bad')).not.toBe('');
    expect(validateEmail('asha@test.com')).toBe('');

    expect(validatePassword('short')).not.toBe('');
    expect(validatePassword('onlyletters')).not.toBe('');
    expect(validatePassword('12345678')).not.toBe('');
    expect(validatePassword('Pass1234')).toBe('');
  });
});
