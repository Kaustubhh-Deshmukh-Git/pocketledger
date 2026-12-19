import { rateLimit } from 'express-rate-limit';
import config from '../config/env.js';

const WINDOW_MS = 15 * 60 * 1000;

function createLimiter(max, message) {
  return rateLimit({
    windowMs: WINDOW_MS,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => config.nodeEnv === 'test',
    handler(_req, res) {
      res.status(429).json({
        success: false,
        message,
      });
    },
  });
}

export const authLimiter = createLimiter(
  20,
  'Too many authentication attempts, please try again later'
);

export const apiLimiter = createLimiter(300, 'Too many requests, please try again later');
