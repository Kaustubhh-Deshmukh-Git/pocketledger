import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { authHeader, registerUser } from './helpers.js';

describe('auth endpoints', () => {
  it('registers a new user and hides password', async () => {
    const { res, payload } = await registerUser({ email: 'Asha@Test.COM' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTypeOf('string');
    expect(res.body.data.user.email).toBe(payload.email.toLowerCase());
    expect(res.body.data.user).not.toHaveProperty('password');
  });

  it('rejects duplicate email with 409', async () => {
    await registerUser({ email: 'dup@test.com' });
    const { res } = await registerUser({ email: 'dup@test.com' });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Email already registered');
  });

  it('rejects weak password with 400', async () => {
    const { res } = await registerUser({ password: 'short' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors.some((e) => e.field === 'password')).toBe(true);
  });

  it('rejects invalid email with 400', async () => {
    const { res } = await registerUser({ email: 'not-an-email' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors.some((e) => e.field === 'email')).toBe(true);
  });

  it('logs in with valid credentials', async () => {
    const { payload } = await registerUser({ email: 'login@test.com' });

    const res = await request(app).post('/api/auth/login').send({
      email: payload.email,
      password: payload.password,
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTypeOf('string');
    expect(res.body.data.user).not.toHaveProperty('password');
  });

  it('returns identical 401 message for wrong password and unknown email', async () => {
    const { payload } = await registerUser({ email: 'known@test.com' });

    const wrongPw = await request(app).post('/api/auth/login').send({
      email: payload.email,
      password: 'WrongPassword1',
    });
    const unknownEmail = await request(app).post('/api/auth/login').send({
      email: 'nobody@test.com',
      password: payload.password,
    });

    expect(wrongPw.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPw.body.message).toBe('Invalid email or password');
    expect(unknownEmail.body.message).toBe(wrongPw.body.message);
  });

  it('rejects GET /api/auth/me without a token', async () => {
    const res = await request(app).get('/api/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('returns the current user for GET /api/auth/me with valid token', async () => {
    const { token, user } = await registerUser();

    const res = await request(app).get('/api/auth/me').set(authHeader(token));

    expect(res.status).toBe(200);
    expect(res.body.data.user._id).toBe(user._id);
    expect(res.body.data.user).not.toHaveProperty('password');
  });

  it('rejects GET /api/auth/me with a tampered token', async () => {
    const { token } = await registerUser();
    const tampered = token.slice(0, -1) + (token.endsWith('a') ? 'b' : 'a');

    const res = await request(app).get('/api/auth/me').set(authHeader(tampered));

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('sets an HttpOnly cookie on register/login, authenticates /me via cookie, and clears on logout', async () => {
    const { res: regRes, user } = await registerUser({ email: 'cookie@test.com' });
    const cookies = regRes.headers['set-cookie'];
    expect(cookies).toBeDefined();
    expect(cookies[0]).toMatch(/pl_token=/);
    expect(cookies[0]).toMatch(/HttpOnly/i);

    const cookiePair = cookies[0].split(';')[0];
    const meRes = await request(app).get('/api/auth/me').set('Cookie', cookiePair);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user._id).toBe(user._id);

    const logoutRes = await request(app).post('/api/auth/logout').set('Cookie', cookiePair);
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.headers['set-cookie'][0]).toMatch(/pl_token=;/);
  });
});
