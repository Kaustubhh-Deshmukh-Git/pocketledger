export const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

function roundTo(value, decimals) {
  const num = Number(value) || 0;
  const factor = 10 ** decimals;
  return Math.sign(num) * (Math.round((Math.abs(num) + Number.EPSILON) * factor) / factor);
}

const round2 = (value) => roundTo(value, 2);
const round1 = (value) => roundTo(value, 1);

export function getCurrentMonthUTC(now = new Date()) {
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function shiftMonth(monthStr, offset) {
  const [year, month] = monthStr.split('-').map(Number);
  const shifted = new Date(Date.UTC(year, month - 1 + offset, 1));
  return getCurrentMonthUTC(shifted);
}

export function monthRange(monthStr) {
  const [year, month] = monthStr.split('-').map(Number);
  const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
  const end = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
  return { start, end };
}

function toMonthKey(dateValue) {
  const d = new Date(dateValue);
  return getCurrentMonthUTC(d);
}

export function computeTotals(entries) {
  let income = 0;
  let expense = 0;

  for (const entry of entries) {
    if (entry.kind === 'income') income += Number(entry.amount) || 0;
    else if (entry.kind === 'expense') expense += Number(entry.amount) || 0;
  }

  const roundedIncome = round2(income);
  const roundedExpense = round2(expense);
  return {
    income: roundedIncome,
    expense: roundedExpense,
    savings: round2(roundedIncome - roundedExpense),
  };
}

export function groupExpensesByCategory(entries) {
  const totalsByCategory = new Map();
  let totalExpense = 0;

  for (const entry of entries) {
    if (entry.kind !== 'expense') continue;
    const amount = Number(entry.amount) || 0;
    totalExpense += amount;
    totalsByCategory.set(entry.category, (totalsByCategory.get(entry.category) || 0) + amount);
  }

  if (totalExpense <= 0) return [];

  return Array.from(totalsByCategory.entries())
    .map(([category, total]) => ({
      category,
      total: round2(total),
      percent: round1((total / totalExpense) * 100),
    }))
    .sort((a, b) => b.total - a.total);
}

export function buildTrend(entries, monthStr) {
  const months = [];
  for (let offset = -5; offset <= 0; offset += 1) {
    months.push(shiftMonth(monthStr, offset));
  }

  const buckets = new Map(months.map((m) => [m, { month: m, income: 0, expense: 0 }]));

  for (const entry of entries) {
    const key = toMonthKey(entry.date);
    const bucket = buckets.get(key);
    if (!bucket) continue;
    if (entry.kind === 'income') bucket.income += Number(entry.amount) || 0;
    else if (entry.kind === 'expense') bucket.expense += Number(entry.amount) || 0;
  }

  return months.map((m) => {
    const bucket = buckets.get(m);
    return {
      month: m,
      income: round2(bucket.income),
      expense: round2(bucket.expense),
    };
  });
}

export function computeBudgetUsage(budget, entries) {
  const monthlyLimit = round2(budget?.monthlyLimit || 0);
  const categoryLimits = Array.isArray(budget?.categoryLimits) ? budget.categoryLimits : [];

  let spent = 0;
  const spentByCategory = new Map();

  for (const entry of entries) {
    if (entry.kind !== 'expense') continue;
    const amount = Number(entry.amount) || 0;
    spent += amount;
    spentByCategory.set(entry.category, (spentByCategory.get(entry.category) || 0) + amount);
  }

  const roundedSpent = round2(spent);
  const categories = categoryLimits.map((item) => {
    const limit = round2(item.limit);
    const catSpent = round2(spentByCategory.get(item.category) || 0);
    return {
      category: item.category,
      limit,
      spent: catSpent,
      usedPercent: limit > 0 ? Math.round((catSpent / limit) * 100) : 0,
      overspent: catSpent > limit,
    };
  });

  return {
    hasBudget: monthlyLimit > 0 || categoryLimits.length > 0,
    monthlyLimit,
    spent: roundedSpent,
    remaining: round2(monthlyLimit - roundedSpent),
    usedPercent: monthlyLimit > 0 ? Math.round((roundedSpent / monthlyLimit) * 100) : 0,
    overspent: monthlyLimit > 0 && roundedSpent > monthlyLimit,
    categories,
  };
}

export function buildSummary({ entries = [], budget = null, month }) {
  const { start, end } = monthRange(month);
  const startMs = start.getTime();
  const endMs = end.getTime();

  const monthEntries = entries.filter((entry) => {
    const time = new Date(entry.date).getTime();
    return time >= startMs && time <= endMs;
  });

  const recent = [...monthEntries]
    .sort((a, b) => {
      const dateDiff = new Date(b.date).getTime() - new Date(a.date).getTime();
      if (dateDiff !== 0) return dateDiff;
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    })
    .slice(0, 5);

  return {
    month,
    totals: computeTotals(monthEntries),
    byCategory: groupExpensesByCategory(monthEntries),
    trend: buildTrend(entries, month),
    recent,
    budget: computeBudgetUsage(budget, monthEntries),
  };
}
