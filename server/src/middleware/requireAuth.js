import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AUTH_COOKIE_NAME, parseCookies } from '../utils/cookies.js';
import { verifyToken } from '../utils/token.js';

function extractToken(req) {
  const cookies = parseCookies(req.headers.cookie);
  if (cookies[AUTH_COOKIE_NAME]) {
    return cookies[AUTH_COOKIE_NAME];
  }

  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }

  return '';
}

export const requireAuth = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    throw new ApiError(401, 'Not authorized');
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw new ApiError(401, 'Not authorized');
  }

  if (!payload?.sub || !mongoose.isValidObjectId(payload.sub)) {
    throw new ApiError(401, 'Not authorized');
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    throw new ApiError(401, 'Not authorized');
  }

  req.user = user;
  next();
});
