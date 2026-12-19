import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

const nodeEnv = process.env.NODE_ENV || 'development';
const mongoUri = process.env.MONGODB_URI || '';
const jwtSecret = process.env.JWT_SECRET || '';

if (nodeEnv !== 'test') {
  const missing = [];
  if (!mongoUri) missing.push('MONGODB_URI');
  if (!jwtSecret) missing.push('JWT_SECRET');
  if (missing.length > 0) {
    throw new Error(`Missing required environment variable(s): ${missing.join(', ')}`);
  }
}

function parseTrustProxy(value) {
  if (!value || value === 'false') return false;
  if (value === 'true') return true;
  const num = Number(value);
  return Number.isInteger(num) && num >= 0 ? num : value;
}

const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').trim();

if (clientUrl === '*') {
  throw new Error('CLIENT_URL must not be a wildcard (*)');
}
if (nodeEnv === 'production' && !/^https?:\/\/[^/\s]+$/.test(clientUrl)) {
  throw new Error('CLIENT_URL must be an explicit http(s) origin in production');
}

const config = Object.freeze({
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  mongoUri,
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl,
  trustProxy: parseTrustProxy(process.env.TRUST_PROXY),
});

export default config;
