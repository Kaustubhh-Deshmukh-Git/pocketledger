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

export async function createEntry(token, overrides = {}) {
  const payload = {
    title: overrides.title ?? 'Sample Entry',
    amount: overrides.amount ?? 100,
    kind: overrides.kind ?? 'expense',
    category: overrides.category ?? 'Food',
    method: overrides.method ?? 'upi',
    note: overrides.note ?? '',
    date: overrides.date ?? '2026-12-19',
  };

  const res = await request(app)
    .post('/api/entries')
    .set(authHeader(token))
    .send(payload);

  return {
    res,
    payload,
    entry: res.body?.data?.entry,
  };
}
