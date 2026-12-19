import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { verifyToken } from '../utils/token.js';

export const requireAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    throw new ApiError(401, 'Not authorized');
  }

  const token = header.slice(7).trim();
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
