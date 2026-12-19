import crypto from 'crypto';
import config from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

export function errorHandler(err, req, res, _next) {
  let statusCode = 500;
  let message = 'Internal server error';
  let errors;

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  } else if (err?.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.entries(err.errors).map(([field, detail]) => ({
      field,
      message: detail.message,
    }));
  } else if (err?.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path || 'identifier'}`;
  } else if (err?.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0];
    message = field ? `Duplicate value for ${field}` : 'Duplicate value';
  } else if (err?.name === 'JsonWebTokenError' || err?.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Not authorized';
  } else if (config.nodeEnv !== 'production' && err?.message) {
    message = err.message;
  }

  if (statusCode === 500 && config.nodeEnv !== 'test') {
    const errorId = crypto.randomUUID().slice(0, 8);
    if (config.nodeEnv === 'production') {
      // Avoid logging raw err.message in production in case it contains request data.
      console.error(`[error ${errorId}] ${req.method} ${req.path}: ${err?.name || 'Error'}`);
      message = `Internal server error (ref: ${errorId})`;
    } else {
      console.error(`[error ${errorId}] ${req.method} ${req.path}:`, err?.message || err);
    }
  }

  const body = { success: false, message };
  if (errors && errors.length > 0) {
    body.errors = errors;
  }

  res.status(statusCode).json(body);
}
