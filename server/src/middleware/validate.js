import { validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';

export function validate(rules) {
  return async (req, res, next) => {
    try {
      await Promise.all(rules.map((rule) => rule.run(req)));
      const result = validationResult(req);
      if (!result.isEmpty()) {
        const errors = result.array({ onlyFirstError: true }).map((err) => ({
          field: err.path || err.param || 'body',
          message: err.msg,
        }));
        return next(new ApiError(400, 'Validation failed', errors));
      }
      return next();
    } catch (err) {
      return next(err);
    }
  };
}
