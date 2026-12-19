import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { Budget } from '../src/models/Budget.js';
import { authHeader, registerUser } from './helpers.js';

describe('budget endpoints', () => {
  it('returns default budget without creating a document when none exists', async () => {
    const { token, user } = await registerUser();

    const res = await request(app).get('/api/budget').set(authHeader(token));
    const count = await Budget.countDocuments({ user: user._id });

    expect(res.status).toBe(200);
    expect(res.body.data.budget).toEqual({ monthlyLimit: 0, categoryLimits: [] });
    expect(count).toBe(0);
  });

  it('creates a budget with PUT and updates the same document on repeat PUT', async () => {
    const { token, user } = await registerUser();

    const first = await request(app)
      .put('/api/budget')
      .set(authHeader(token))
      .send({
        monthlyLimit: 20000,
        categoryLimits: [{ category: 'Food', limit: 5000 }],
      });

    const second = await request(app)
      .put('/api/budget')
      .set(authHeader(token))
      .send({
        monthlyLimit: 25000,
        categoryLimits: [{ category: 'Food', limit: 6000 }],
      });

    const count = await Budget.countDocuments({ user: user._id });

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(second.body.data.budget._id).toBe(first.body.data.budget._id);
    expect(second.body.data.budget.monthlyLimit).toBe(25000);
    expect(count).toBe(1);
  });

  it('rejects duplicate categories, income categories, and negative limits with 400', async () => {
    const { token } = await registerUser();

    const dup = await request(app)
      .put('/api/budget')
      .set(authHeader(token))
      .send({
        monthlyLimit: 1000,
        categoryLimits: [
          { category: 'Food', limit: 200 },
          { category: 'Food', limit: 300 },
        ],
      });

    const salary = await request(app)
      .put('/api/budget')
      .set(authHeader(token))
      .send({
        monthlyLimit: 1000,
        categoryLimits: [{ category: 'Salary', limit: 500 }],
      });

    const negative = await request(app)
      .put('/api/budget')
      .set(authHeader(token))
      .send({
        monthlyLimit: -10,
        categoryLimits: [],
      });

    expect(dup.status).toBe(400);
    expect(salary.status).toBe(400);
    expect(negative.status).toBe(400);
  });

  it('isolates budgets between users', async () => {
    const userA = await registerUser();
    const userB = await registerUser();

    await request(app)
      .put('/api/budget')
      .set(authHeader(userA.token))
      .send({
        monthlyLimit: 15000,
        categoryLimits: [{ category: 'Food', limit: 4000 }],
      });

    const resB = await request(app).get('/api/budget').set(authHeader(userB.token));

    expect(resB.status).toBe(200);
    expect(resB.body.data.budget).toEqual({ monthlyLimit: 0, categoryLimits: [] });
  });
});
