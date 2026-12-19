import { Link } from 'react-router-dom';
import { formatCurrency, formatDate } from '../utils/format.js';
import EmptyState from './EmptyState.jsx';

export default function RecentEntries({ entries = [] }) {
  return (
    <section className="card">
      <div className="page-header" style={{ marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>Recent entries</h2>
        <Link to="/entries" className="btn btn-secondary btn-sm">
          View all
        </Link>
      </div>

      {entries.length === 0 ? (
        <EmptyState
          title="No entries for this month"
          description="Add your first income or expense to see activity here."
          action={
            <Link to="/entries" className="btn btn-primary btn-sm">
              Go to Entries
            </Link>
          }
        />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Title</th>
                <th>Category</th>
                <th>Kind</th>
                <th className="amount-cell">Amount</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry._id}>
                  <td>{formatDate(entry.date)}</td>
                  <td>{entry.title}</td>
                  <td>{entry.category}</td>
                  <td>
                    <span className={`badge badge-${entry.kind}`}>{entry.kind}</span>
                  </td>
                  <td
                    className={`amount-cell ${
                      entry.kind === 'income' ? 'text-income' : 'text-expense'
                    }`}
                    style={{ fontWeight: 600 }}
                  >
                    {entry.kind === 'income' ? '+' : '-'}
                    {formatCurrency(entry.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
