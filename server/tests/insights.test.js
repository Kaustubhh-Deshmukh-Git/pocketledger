import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { buildInsights } from '../src/services/insights.service.js';
import { authHeader, createEntry, registerUser } from './helpers.js';

describe('buildInsights pure rules', () => {
  it('returns prompt info message when there are no entries', () => {
    const result = buildInsights({
      totals: { income: 0, expense: 0, savings: 0 },
      byCategory: [],
      recent: [],
      budget: { monthlyLimit: 0, usedPercent: 0, remaining: 0, overspent: false, categories: [] },
    });

    expect(result).toEqual([{ type: 'info', message: 'Add entries to see insights.' }]);
  });

  it('flags overspent monthly budget and overspent categories', () => {
    const result = buildInsights({
      totals: { income: 10000, expense: 12000, savings: -2000 },
      byCategory: [{ category: 'Rent', total: 8000, percent: 66.7 }],
      recent: [{ _id: '1' }],
      budget: {
        monthlyLimit: 10000,
        usedPercent: 120,
        remaining: -2000,
        overspent: true,
        categories: [{ category: 'Food', limit: 2000, spent: 2500, usedPercent: 125, overspent: true }],
      },
    });

    expect(result.some((i) => i.type === 'warning' && i.message.includes('monthly budget'))).toBe(true);
    expect(result.some((i) => i.type === 'warning' && i.message.includes('Food'))).toBe(true);
    expect(result.some((i) => i.type === 'info' && i.message.includes('66.7%'))).toBe(true);
    expect(result.some((i) => i.type === 'warning' && i.message.includes('exceed your income'))).toBe(true);
  });

  it('warns at >= 80% monthly usage without overspending', () => {
    const result = buildInsights({
      totals: { income: 10000, expense: 8500, savings: 1500 },
      byCategory: [{ category: 'Bills', total: 3000, percent: 35.3 }],
      recent: [{ _id: '1' }],
      budget: {
        monthlyLimit: 10000,
        usedPercent: 85,
        remaining: 1500,
        overspent: false,
        categories: [],
      },
    });

    expect(result.some((i) => i.type === 'warning' && i.message.includes('85%'))).toBe(true);
  });

  it('returns good insight when savings are at least 20% of income', () => {
    const result = buildInsights({
      totals: { income: 50000, expense: 20000, savings: 30000 },
      byCategory: [{ category: 'Food', total: 6000, percent: 30 }],
      recent: [{ _id: '1' }],
      budget: {
        monthlyLimit: 0,
        usedPercent: 0,
        remaining: -20000,
        overspent: false,
        categories: [],
      },
    });

    expect(result).toEqual([
      { type: 'good', message: 'Great job saving 60% of your income this month.' },
    ]);
  });

  it('returns steady info message when no warning or good rule triggers', () => {
    const result = buildInsights({
      totals: { income: 10000, expense: 9000, savings: 1000 },
      byCategory: [{ category: 'Food', total: 3000, percent: 33.3 }],
      recent: [{ _id: '1' }],
      budget: {
        monthlyLimit: 0,
        usedPercent: 0,
        remaining: -9000,
        overspent: false,
        categories: [],
      },
    });

    expect(result).toEqual([{ type: 'info', message: 'Your spending looks steady this month.' }]);
  });
});

describe('GET /api/summary/insights', () => {
  it('requires auth, validates month, and returns rule-based insights', async () => {
    const unauth = await request(app).get('/api/summary/insights');
    expect(unauth.status).toBe(401);

    const { token } = await registerUser();
    const badMonth = await request(app)
      .get('/api/summary/insights?month=2026-99')
      .set(authHeader(token));
    expect(badMonth.status).toBe(400);

    await createEntry(token, {
      title: 'Salary',
      amount: 50000,
      kind: 'income',
      category: 'Salary',
      date: '2026-12-01',
    });
    await createEntry(token, {
      title: 'Rent',
      amount: 10000,
      kind: 'expense',
      category: 'Rent',
      date: '2026-12-02',
    });

    const res = await request(app)
      .get('/api/summary/insights?month=2026-12')
      .set(authHeader(token));

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data.insights)).toBe(true);
    expect(res.body.data.insights.some((i) => i.type === 'good')).toBe(true);
    expect(res.body.data.insights.some((i) => i.type === 'info' && i.message.includes('Rent'))).toBe(
      true
    );
  });
});
