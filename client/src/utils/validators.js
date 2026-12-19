const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateName(value) {
  const trimmed = String(value ?? '').trim();
  if (trimmed.length < 2 || trimmed.length > 50) {
    return 'Name must be 2 to 50 characters';
  }
  return '';
}

export function validateEmail(value) {
  const trimmed = String(value ?? '').trim();
  if (!trimmed || !EMAIL_REGEX.test(trimmed)) {
    return 'Enter a valid email address';
  }
  return '';
}

export function validatePassword(value) {
  const str = String(value ?? '');
  if (str.length < 8) {
    return 'Password must be at least 8 characters';
  }
  if (!/[A-Za-z]/.test(str)) {
    return 'Password must include at least one letter';
  }
  if (!/\d/.test(str)) {
    return 'Password must include at least one number';
  }
  return '';
}
