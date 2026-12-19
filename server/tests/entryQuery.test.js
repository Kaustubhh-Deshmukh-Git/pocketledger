import { describe, expect, it } from 'vitest';
import { buildEntryQuery, escapeRegex } from '../src/services/entryQuery.service.js';

describe('buildEntryQuery', () => {
  const userId = 'user123';

  it('always scopes filter by user and applies default pagination and sort', () => {
    const result = buildEntryQuery({}, userId);

    expect(result.filter).toEqual({ user: userId });
    expect(result.sort).toEqual({ date: -1, createdAt: -1 });
    expect(result.page).toBe(1);
    expect(result.limit).toBe(10);
    expect(result.skip).toBe(0);
  });

  it('applies kind, category, and regex-escaped search query', () => {
    const result = buildEntryQuery(
      { kind: 'expense', category: 'Food', q: 'lunch (office)+?' },
      userId
    );

    expect(result.filter.kind).toBe('expense');
    expect(result.filter.category).toBe('Food');
    expect(result.filter.$or).toHaveLength(2);
    expect(result.filter.$or[0].title.test('Lunch (office)+?')).toBe(true);
    expect(result.filter.$or[0].title.test('Lunch office')).toBe(false);
    expect(escapeRegex('a.b*c(d)')).toBe('a\\.b\\*c\\(d\\)');
  });

  it('builds inclusive UTC date range bounds', () => {
    const result = buildEntryQuery({ from: '2026-12-01', to: '2026-12-19' }, userId);

    expect(result.filter.date.$gte.toISOString()).toBe('2026-12-01T00:00:00.000Z');
    expect(result.filter.date.$lte.toISOString()).toBe('2026-12-19T23:59:59.999Z');
  });

  it('maps sort aliases and computes skip accurately', () => {
    expect(buildEntryQuery({ sort: 'oldest' }, userId).sort).toEqual({ date: 1, createdAt: 1 });
    expect(buildEntryQuery({ sort: 'high' }, userId).sort).toEqual({ amount: -1, date: -1 });
    expect(buildEntryQuery({ sort: 'low' }, userId).sort).toEqual({ amount: 1, date: -1 });

    const paged = buildEntryQuery({ page: '3', limit: '5' }, userId);
    expect(paged.page).toBe(3);
    expect(paged.limit).toBe(5);
    expect(paged.skip).toBe(10);
  });
});
