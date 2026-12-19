import { describe, expect, it } from 'vitest';
import {
  buildSummary,
  buildTrend,
  computeBudgetUsage,
  computeTotals,
  groupExpensesByCategory,
  monthRange,
  shiftMonth,
} from '../src/services/summary.service.js';

describe('summary.service pure functions', () => {
  it('computes UTC month ranges and shifts across year boundaries', () => {
    const feb2024 = monthRange('2024-02');
    expect(feb2024.start.toISOString()).toBe('2024-02-01T00:00:00.000Z');
    expect(feb2024.end.toISOString()).toBe('2024-02-29T23:59:59.999Z');
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
    expect(shiftMonth('2026-12', -5)).toBe('2026-07');
  });

  it('computes rounded totals and negative savings', () => {
    const totals = computeTotals([
      { kind: 'income', amount: 100.1 },
      { kind: 'expense', amount: 40.2 },
      { kind: 'expense', amount: 90.05 },
    ]);
    // 100.1 - 130.25 = -30.15
    expect(totals).toEqual({ income: 100.1, expense: 130.25, savings: -30.15 });
  });

  it('groups expenses only and returns [] when there are no expenses', () => {
    expect(groupExpensesByCategory([{ kind: 'income', category: 'Salary', amount: 5000 }])).toEqual(
      []
    );
    const grouped = groupExpensesByCategory([
      { kind: 'income', category: 'Salary', amount: 10000 },
      { kind: 'expense', category: 'Food', amount: 250 },
      { kind: 'expense', category: 'Rent', amount: 750 },
    ]);
    expect(grouped).toEqual([
      { category: 'Rent', total: 750, percent: 75 },
      { category: 'Food', total: 250, percent: 25 },
    ]);
  });

  it('builds a 6-month trend ending at the requested month', () => {
    const trend = buildTrend(
      [
        { kind: 'income', amount: 1000, date: '2026-07-15T00:00:00Z' },
        { kind: 'expense', amount: 200, date: '2026-12-01T00:00:00Z' },
        { kind: 'expense', amount: 999, date: '2025-01-01T00:00:00Z' },
      ],
      '2026-12'
    );
    expect(trend).toHaveLength(6);
    expect(trend[0]).toEqual({ month: '2026-07', income: 1000, expense: 0 });
    expect(trend[5]).toEqual({ month: '2026-12', income: 0, expense: 200 });
  });

  it('computes budget usage and handles no budget cleanly', () => {
    expect(computeBudgetUsage(null, [{ kind: 'expense', category: 'Food', amount: 100 }])).toEqual({
      hasBudget: false,
      monthlyLimit: 0,
      spent: 100,
      remaining: -100,
      usedPercent: 0,
      overspent: false,
      categories: [],
    });

    const summary = buildSummary({
      entries: [
        { kind: 'expense', category: 'Food', amount: 300, date: '2026-12-05T00:00:00Z' },
        { kind: 'expense', category: 'Bills', amount: 100, date: '2026-11-05T00:00:00Z' },
      ],
      budget: { monthlyLimit: 500, categoryLimits: [{ category: 'Food', limit: 300 }] },
      month: '2026-12',
    });

    expect(summary.recent).toHaveLength(1);
    expect(summary.budget.overspent).toBe(false);
    expect(summary.budget.usedPercent).toBe(60);
    expect(summary.budget.categories[0]).toEqual({
      category: 'Food',
      limit: 300,
      spent: 300,
      usedPercent: 100,
      overspent: false,
    });
  });
});
