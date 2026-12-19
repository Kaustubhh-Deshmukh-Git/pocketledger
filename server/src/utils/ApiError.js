export class ApiError extends Error {
  constructor(statusCode, message, errors) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    if (Array.isArray(errors) && errors.length > 0) {
      this.errors = errors;
    }
    Error.captureStackTrace(this, this.constructor);
  }
}
