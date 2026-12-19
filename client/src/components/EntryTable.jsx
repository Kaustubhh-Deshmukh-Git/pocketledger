import { formatCurrency, formatDate } from '../utils/format.js';

export default function EntryTable({ items }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Title</th>
            <th>Category</th>
            <th>Kind</th>
            <th>Method</th>
            <th className="amount-cell">Amount</th>
            <th className="amount-cell">Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((entry) => (
            <tr key={entry._id}>
              <td>{formatDate(entry.date)}</td>
              <td>
                <div>{entry.title}</div>
                {entry.note && <small className="muted">{entry.note}</small>}
              </td>
              <td>{entry.category}</td>
              <td>
                <span className={`badge badge-${entry.kind}`}>{entry.kind}</span>
              </td>
              <td style={{ textTransform: 'uppercase', fontSize: '0.8125rem' }}>{entry.method}</td>
              <td
                className={`amount-cell ${entry.kind === 'income' ? 'text-income' : 'text-expense'}`}
                style={{ fontWeight: 600 }}
              >
                {entry.kind === 'income' ? '+' : '-'}
                {formatCurrency(entry.amount)}
              </td>
              <td className="amount-cell" />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
