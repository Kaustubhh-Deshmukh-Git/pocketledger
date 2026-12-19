import { useCallback, useEffect, useState } from 'react';
import { getSummary } from '../api/summary.api.js';
import CategoryChart from '../components/CategoryChart.jsx';
import ErrorState from '../components/ErrorState.jsx';
import Loader from '../components/Loader.jsx';
import RecentEntries from '../components/RecentEntries.jsx';
import SummaryCards from '../components/SummaryCards.jsx';
import TrendChart from '../components/TrendChart.jsx';
import { formatMonth, getCurrentMonthValue } from '../utils/format.js';
import { getErrorMessage } from '../utils/getErrorMessage.js';

export default function DashboardPage() {
  const [month, setMonth] = useState(getCurrentMonthValue);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Dashboard - PocketLedger';
  }, []);

  const fetchSummary = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getSummary(month);
      setSummary(data);
    } catch (err) {
      setError(getErrorMessage(err).message);
    } finally {
      setLoading(false);
    }
  }, [month]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="muted" style={{ margin: 0 }}>
            Overview for {formatMonth(month)}
          </p>
        </div>

        <div className="form-field" style={{ marginBottom: 0, minWidth: 180 }}>
          <label htmlFor="dashboard-month">Month</label>
          <input
            id="dashboard-month"
            type="month"
            className="input"
            value={month}
            onChange={(e) => {
              if (e.target.value) setMonth(e.target.value);
            }}
          />
        </div>
      </div>

      {loading && <Loader label="Loading dashboard..." />}

      {!loading && error && (
        <section className="card">
          <ErrorState title="Could not load dashboard" message={error} onRetry={fetchSummary} />
        </section>
      )}

      {!loading && !error && summary && (
        <>
          <SummaryCards totals={summary.totals} />

          <section className="card" style={{ marginBottom: 16 }}>
            <h2>Budget usage</h2>
            <p className="muted" style={{ marginBottom: 0 }}>
              Budget progress and overspend alerts are configured on the Budget page.
            </p>
          </section>

          <div className="charts-grid">
            <CategoryChart byCategory={summary.byCategory} />
            <TrendChart trend={summary.trend} />
          </div>

          <RecentEntries entries={summary.recent} />
        </>
      )}
    </div>
  );
}
