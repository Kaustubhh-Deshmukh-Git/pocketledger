import { useCallback, useEffect, useState } from 'react';
import { getBudget, saveBudget } from '../api/budget.api.js';
import ErrorState from '../components/ErrorState.jsx';
import Loader from '../components/Loader.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { EXPENSE_CATEGORIES } from '../utils/constants.js';
import { getErrorMessage } from '../utils/getErrorMessage.js';

export default function BudgetPage() {
  const { showToast } = useToast();
  const [monthlyLimit, setMonthlyLimit] = useState('0');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    document.title = 'Budget - PocketLedger';
  }, []);

  const fetchBudget = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const { budget } = await getBudget();
      setMonthlyLimit(String(budget.monthlyLimit ?? 0));
      setRows(
        (budget.categoryLimits || []).map((item) => ({
          category: item.category,
          limit: String(item.limit ?? ''),
        }))
      );
    } catch (err) {
      setLoadError(getErrorMessage(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBudget();
  }, [fetchBudget]);

  const usedCategories = new Set(rows.map((r) => r.category));
  const availableCategories = EXPENSE_CATEGORIES.filter((c) => !usedCategories.has(c));

  function handleAddRow() {
    if (availableCategories.length === 0) return;
    setRows((prev) => [...prev, { category: availableCategories[0], limit: '' }]);
    setFormError('');
  }

  function handleRowChange(index, field, value) {
    setRows((prev) => prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row)));
    if (formError) setFormError('');
  }

  function handleRemoveRow(index) {
    setRows((prev) => prev.filter((_, idx) => idx !== index));
    if (formError) setFormError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const numericMonthly = monthlyLimit === '' ? 0 : Number(monthlyLimit);
    if (Number.isNaN(numericMonthly) || numericMonthly < 0) {
      setFormError('Monthly limit must be 0 or greater.');
      return;
    }

    const seen = new Set();
    const normalizedRows = [];
    for (const row of rows) {
      if (!EXPENSE_CATEGORIES.includes(row.category)) {
        setFormError('Select a valid expense category for every row.');
        return;
      }
      if (seen.has(row.category)) {
        setFormError(`Duplicate category limit: ${row.category}`);
        return;
      }
      seen.add(row.category);

      const numericLimit = Number(row.limit);
      if (row.limit === '' || Number.isNaN(numericLimit) || numericLimit <= 0) {
        setFormError(`Limit for ${row.category} must be greater than 0.`);
        return;
      }
      normalizedRows.push({ category: row.category, limit: numericLimit });
    }

    setSaving(true);
    setFormError('');
    try {
      const { budget } = await saveBudget({
        monthlyLimit: numericMonthly,
        categoryLimits: normalizedRows,
      });
      setMonthlyLimit(String(budget.monthlyLimit ?? 0));
      setRows(
        (budget.categoryLimits || []).map((item) => ({
          category: item.category,
          limit: String(item.limit ?? ''),
        }))
      );
      showToast('Budget saved', 'success');
    } catch (err) {
      setFormError(getErrorMessage(err).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Budget</h1>
          <p className="muted" style={{ margin: 0 }}>
            Set an overall monthly limit and optional per-category limits.
          </p>
        </div>
      </div>

      <section className="card" style={{ maxWidth: 640 }}>
        {loading && <Loader label="Loading budget..." />}

        {!loading && loadError && (
          <ErrorState title="Could not load budget" message={loadError} onRetry={fetchBudget} />
        )}

        {!loading && !loadError && (
          <form onSubmit={handleSubmit} noValidate>
            {formError && (
              <div className="alert alert-error" role="alert">
                {formError}
              </div>
            )}

            <div className="form-field">
              <label htmlFor="budget-monthly">Overall monthly limit (₹, 0 = no limit)</label>
              <input
                id="budget-monthly"
                type="number"
                min="0"
                step="0.01"
                className="input"
                value={monthlyLimit}
                onChange={(e) => {
                  setMonthlyLimit(e.target.value);
                  if (formError) setFormError('');
                }}
              />
            </div>

            <div style={{ marginTop: 20, marginBottom: 12 }}>
              <div className="page-header" style={{ marginBottom: 8 }}>
                <h2 style={{ fontSize: '1.05rem', margin: 0 }}>Category limits</h2>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleAddRow}
                  disabled={availableCategories.length === 0}
                >
                  Add category limit
                </button>
              </div>

              {rows.length === 0 && (
                <p className="muted" style={{ marginTop: 0 }}>
                  No category limits set yet.
                </p>
              )}

              {rows.map((row, idx) => (
                <div key={`${row.category}-${idx}`} className="budget-row">
                  <select
                    aria-label={`Category for limit row ${idx + 1}`}
                    className="select"
                    value={row.category}
                    onChange={(e) => handleRowChange(idx, 'category', e.target.value)}
                  >
                    {EXPENSE_CATEGORIES.filter(
                      (c) => c === row.category || !usedCategories.has(c)
                    ).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>

                  <input
                    aria-label={`Limit amount for ${row.category}`}
                    type="number"
                    min="0.01"
                    step="0.01"
                    className="input"
                    placeholder="Limit (₹)"
                    value={row.limit}
                    onChange={(e) => handleRowChange(idx, 'limit', e.target.value)}
                  />

                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    aria-label={`Remove ${row.category} limit`}
                    onClick={() => handleRemoveRow(idx)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 20 }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save budget'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
