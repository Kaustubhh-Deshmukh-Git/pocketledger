import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { clearAuthCookie, setAuthCookie } from '../utils/cookies.js';
import { signToken } from '../utils/token.js';

export async function register(req, res) {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email }).lean();
  if (existing) {
    throw new ApiError(409, 'Email already registered');
  }

  const user = await User.create({ name, email, password });
  const token = signToken(user._id);
  setAuthCookie(res, token);

  res.status(201).json({
    success: true,
    data: { user, token },
  });
}

export async function login(req, res) {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchesPassword(password))) {
    // Identical message prevents callers from probing which emails exist.
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = signToken(user._id);
  setAuthCookie(res, token);

  res.status(200).json({
    success: true,
    data: { user, token },
  });
}

export async function logout(_req, res) {
  clearAuthCookie(res);
  res.status(200).json({
    success: true,
    data: { ok: true },
  });
}

export async function getMe(req, res) {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
}
