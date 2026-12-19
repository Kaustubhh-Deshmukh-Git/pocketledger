import { formatCurrency } from '../utils/format.js';

export default function SummaryCards({ totals }) {
  const income = totals?.income ?? 0;
  const expense = totals?.expense ?? 0;
  const savings = totals?.savings ?? 0;

  return (
    <section className="summary-grid" aria-label="Monthly totals">
      <div className="card">
        <p className="summary-label">Income</p>
        <p className="summary-value text-income">{formatCurrency(income)}</p>
      </div>
      <div className="card">
        <p className="summary-label">Expense</p>
        <p className="summary-value text-expense">{formatCurrency(expense)}</p>
      </div>
      <div className="card">
        <p className="summary-label">Savings</p>
        <p className={`summary-value ${savings < 0 ? 'text-expense' : 'text-income'}`}>
          {formatCurrency(savings)}
        </p>
      </div>
    </section>
  );
}
