import { describe, expect, it } from 'vitest';
import { entriesToCsv, escapeCsvCell } from '../utils/exportCsv.js';

describe('exportCsv', () => {
  it('escapes commas, quotes, and newlines properly', () => {
    expect(escapeCsvCell('Food, drinks')).toBe('"Food, drinks"');
    expect(escapeCsvCell('Say "hi"')).toBe('"Say ""hi"""');
    expect(escapeCsvCell('line1\nline2')).toBe('"line1\nline2"');
    expect(escapeCsvCell(null)).toBe('');
  });

  it('neutralizes CSV formula injection prefixes', () => {
    expect(escapeCsvCell('=CMD("calc")')).toBe('"\'=CMD(""calc"")"');
    expect(escapeCsvCell('+1+1')).toBe("'+1+1");
    expect(escapeCsvCell('-100')).toBe("'-100");
    expect(escapeCsvCell('@SUM(A1:A2)')).toBe("'@SUM(A1:A2)");
  });

  it('serializes header row for empty list and UTC rows for entries', () => {
    expect(entriesToCsv([])).toBe('Date,Title,Category,Kind,Method,Amount,Note');

    const csv = entriesToCsv([
      {
        date: '2026-12-19T12:00:00Z',
        title: 'Lunch, office',
        category: 'Food',
        kind: 'expense',
        method: 'upi',
        amount: 250,
        note: '=1+1',
      },
    ]);
    expect(csv).toBe(
      'Date,Title,Category,Kind,Method,Amount,Note\n2026-12-19,"Lunch, office",Food,expense,upi,250,\'=1+1'
    );
  });
});
