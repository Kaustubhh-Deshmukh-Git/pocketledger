import { Link } from 'react-router-dom';
import { formatCurrency } from '../utils/format.js';

function barClass(usedPercent, overspent) {
  if (overspent) return 'progress-fill overspent';
  if (usedPercent >= 80) return 'progress-fill warning';
  return 'progress-fill';
}

export default function BudgetUsage({ budget }) {
  if (!budget || !budget.hasBudget) {
    return (
      <section className="card" style={{ marginBottom: 16 }}>
        <div className="page-header" style={{ marginBottom: 0 }}>
          <div>
            <h2 style={{ marginBottom: 4 }}>Budget usage</h2>
            <p className="muted" style={{ margin: 0 }}>
              No budget configured yet.
            </p>
          </div>
          <Link to="/budget" className="btn btn-secondary btn-sm">
            Set a budget
          </Link>
        </div>
      </section>
    );
  }

  const overAmount = Math.abs(budget.remaining);

  return (
    <section className="card" style={{ marginBottom: 16 }}>
      <div className="page-header" style={{ marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>Budget usage</h2>
        <Link to="/budget" className="btn btn-secondary btn-sm">
          Manage budget
        </Link>
      </div>

      {budget.overspent && (
        <div className="alert alert-error" role="alert">
          You are over your monthly budget by {formatCurrency(overAmount)}
        </div>
      )}

      {budget.monthlyLimit > 0 && (
        <div className="progress-item">
          <div className="progress-header">
            <strong>Overall monthly limit</strong>
            <span>
              {formatCurrency(budget.spent)} / {formatCurrency(budget.monthlyLimit)}{' '}
              <span className={budget.overspent ? 'text-expense' : budget.usedPercent >= 80 ? 'text-warning' : 'muted'}>
                ({budget.usedPercent}%)
              </span>
            </span>
          </div>
          <div className="progress-track">
            <div
              className={barClass(budget.usedPercent, budget.overspent)}
              style={{ width: `${Math.min(100, budget.usedPercent)}%` }}
            />
          </div>
        </div>
      )}

      {budget.categories?.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <h3 style={{ fontSize: '0.9375rem', marginBottom: 8 }}>Category limits</h3>
          {budget.categories.map((cat) => (
            <div key={cat.category} className="progress-item">
              <div className="progress-header">
                <span>
                  {cat.category}{' '}
                  {cat.overspent && <span className="badge badge-expense">Over limit</span>}
                  {!cat.overspent && cat.usedPercent >= 80 && (
                    <span className="badge badge-warning">Near limit</span>
                  )}
                </span>
                <span>
                  {formatCurrency(cat.spent)} / {formatCurrency(cat.limit)}{' '}
                  <span className={cat.overspent ? 'text-expense' : cat.usedPercent >= 80 ? 'text-warning' : 'muted'}>
                    ({cat.usedPercent}%)
                  </span>
                </span>
              </div>
              <div className="progress-track">
                <div
                  className={barClass(cat.usedPercent, cat.overspent)}
                  style={{ width: `${Math.min(100, cat.usedPercent)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
