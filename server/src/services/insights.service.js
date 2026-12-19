function formatInr(value) {
  const num = Number(value) || 0;
  const hasDecimals = Math.round(Math.abs(num) * 100) % 100 !== 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(num);
}

export function buildInsights(summary) {
  const totals = summary?.totals || { income: 0, expense: 0, savings: 0 };
  const byCategory = Array.isArray(summary?.byCategory) ? summary.byCategory : [];
  const recent = Array.isArray(summary?.recent) ? summary.recent : [];
  const budget = summary?.budget || {
    monthlyLimit: 0,
    usedPercent: 0,
    remaining: 0,
    overspent: false,
    categories: [],
  };

  if (totals.income === 0 && totals.expense === 0 && recent.length === 0) {
    return [{ type: 'info', message: 'Add entries to see insights.' }];
  }

  const insights = [];

  if (budget.monthlyLimit > 0 && budget.overspent) {
    const overAmount = Math.abs(budget.remaining);
    insights.push({
      type: 'warning',
      message: `You exceeded your monthly budget by ${formatInr(overAmount)}.`,
    });
  } else if (budget.monthlyLimit > 0 && budget.usedPercent >= 80) {
    insights.push({
      type: 'warning',
      message: `You have used ${budget.usedPercent}% of your monthly budget.`,
    });
  }

  for (const cat of budget.categories || []) {
    if (cat.overspent) {
      const overAmount = Math.abs(cat.limit - cat.spent);
      insights.push({
        type: 'warning',
        message: `${cat.category} spending is over its limit by ${formatInr(overAmount)}.`,
      });
    }
  }

  if (byCategory.length > 0 && byCategory[0].percent > 40) {
    insights.push({
      type: 'info',
      message: `${byCategory[0].category} accounts for ${byCategory[0].percent}% of your monthly spending.`,
    });
  }

  if (totals.savings < 0) {
    insights.push({
      type: 'warning',
      message: `Your expenses exceed your income by ${formatInr(Math.abs(totals.savings))} this month.`,
    });
  } else if (totals.income > 0 && totals.savings >= totals.income * 0.2) {
    const rate = Math.round((totals.savings / totals.income) * 100);
    insights.push({
      type: 'good',
      message: `Great job saving ${rate}% of your income this month.`,
    });
  }

  if (insights.length === 0) {
    insights.push({
      type: 'info',
      message: 'Your spending looks steady this month.',
    });
  }

  return insights;
}
