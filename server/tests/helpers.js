import request from 'supertest';
import app from '../src/app.js';

let userCounter = 0;

export function authHeader(token) {
  return { Authorization: `Bearer ${token}` };
}

export async function registerUser(overrides = {}) {
  userCounter += 1;
  const payload = {
    name: overrides.name ?? `Test User ${userCounter}`,
    email: overrides.email ?? `user${userCounter}_${Date.now()}@test.com`,
    password: overrides.password ?? 'Pass1234',
  };

  const res = await request(app).post('/api/auth/register').send(payload);
  return {
    res,
    payload,
    user: res.body?.data?.user,
    token: res.body?.data?.token,
  };
}
