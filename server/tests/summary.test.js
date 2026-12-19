import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { authHeader, createEntry, registerUser } from './helpers.js';

describe('summary endpoint', () => {
  it('returns zeros and 6 trend items for an empty month', async () => {
    const { token } = await registerUser();

    const res = await request(app).get('/api/summary?month=2025-01').set(authHeader(token));

    expect(res.status).toBe(200);
    expect(res.body.data.totals).toEqual({ income: 0, expense: 0, savings: 0 });
    expect(res.body.data.byCategory).toEqual([]);
    expect(res.body.data.trend).toHaveLength(6);
    expect(res.body.data.trend[0].month).toBe('2024-08');
    expect(res.body.data.trend[5].month).toBe('2025-01');
  });

  it('computes totals, category breakdown, and budget overspend from fixed fixtures', async () => {
    const userA = await registerUser();
    const userB = await registerUser();

    // Hand-calculated for 2026-12:
    // Income: 50000
    // Expenses: Rent 12000 + Food (3000 + 500) = 15500
    // Savings: 50000 - 15500 = 34500
    // Rent share: 12000 / 15500 = 77.419... -> 77.4%
    // Food share: 3500 / 15500 = 22.580... -> 22.6%
    // Monthly budget 15000 -> remaining -500, usedPercent round(15500/15000*100) = 103, overspent true
    // Food budget 3000 -> spent 3500, usedPercent round(3500/3000*100) = 117, overspent true
    await createEntry(userA.token, {
      title: 'Salary',
      amount: 50000,
      kind: 'income',
      category: 'Salary',
      date: '2026-12-01',
    });
    await createEntry(userA.token, {
      title: 'Groceries',
      amount: 3000,
      kind: 'expense',
      category: 'Food',
      date: '2026-12-05',
    });
    await createEntry(userA.token, {
      title: 'Rent',
      amount: 12000,
      kind: 'expense',
      category: 'Rent',
      date: '2026-12-06',
    });
    await createEntry(userA.token, {
      title: 'Snacks',
      amount: 500,
      kind: 'expense',
      category: 'Food',
      date: '2026-12-10',
    });
    // Another user's entry must be excluded
    await createEntry(userB.token, {
      title: 'Bob Expense',
      amount: 99999,
      kind: 'expense',
      category: 'Bills',
      date: '2026-12-10',
    });

    await request(app)
      .put('/api/budget')
      .set(authHeader(userA.token))
      .send({
        monthlyLimit: 15000,
        categoryLimits: [{ category: 'Food', limit: 3000 }],
      });

    const res = await request(app).get('/api/summary?month=2026-12').set(authHeader(userA.token));
    const { totals, byCategory, trend, budget } = res.body.data;
    const percentSum = byCategory.reduce((sum, item) => sum + item.percent, 0);

    expect(res.status).toBe(200);
    expect(totals).toEqual({ income: 50000, expense: 15500, savings: 34500 });
    expect(byCategory).toEqual([
      { category: 'Rent', total: 12000, percent: 77.4 },
      { category: 'Food', total: 3500, percent: 22.6 },
    ]);
    expect(Math.abs(percentSum - 100)).toBeLessThanOrEqual(0.2);
    expect(trend).toHaveLength(6);
    expect(budget).toEqual({
      hasBudget: true,
      monthlyLimit: 15000,
      spent: 15500,
      remaining: -500,
      usedPercent: 103,
      overspent: true,
      categories: [
        { category: 'Food', limit: 3000, spent: 3500, usedPercent: 117, overspent: true },
      ],
    });
  });

  it('rejects invalid month formats with 400', async () => {
    const { token } = await registerUser();

    const m13 = await request(app).get('/api/summary?month=2026-13').set(authHeader(token));
    const m00 = await request(app).get('/api/summary?month=2026-00').set(authHeader(token));
    const bad = await request(app).get('/api/summary?month=dec-2026').set(authHeader(token));

    expect(m13.status).toBe(400);
    expect(m00.status).toBe(400);
    expect(bad.status).toBe(400);
  });
});
