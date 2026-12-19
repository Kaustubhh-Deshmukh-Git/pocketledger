import { ApiError } from '../utils/ApiError.js';

function hasOperatorKey(value, seen = new WeakSet()) {
  if (!value || typeof value !== 'object') return false;
  if (seen.has(value)) return false;
  seen.add(value);

  if (Array.isArray(value)) {
    return value.some((item) => hasOperatorKey(item, seen));
  }

  for (const key of Object.keys(value)) {
    if (key.startsWith('$') || key.includes('.')) {
      return true;
    }
    if (hasOperatorKey(value[key], seen)) {
      return true;
    }
  }

  return false;
}

export function rejectOperatorKeys(req, res, next) {
  if (hasOperatorKey(req.body) || hasOperatorKey(req.query)) {
    return next(new ApiError(400, 'Invalid input'));
  }
  return next();
}
