import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCurrency } from '../utils/format.js';
import EmptyState from './EmptyState.jsx';

const PALETTE = ['#2563eb', '#dc2626', '#d97706', '#16a34a', '#7c3aed', '#0891b2', '#64748b'];

export default function CategoryChart({ byCategory = [] }) {
  return (
    <section className="card">
      <h2>Expenses by category</h2>
      {byCategory.length === 0 ? (
        <EmptyState
          title="No expenses this month"
          description="Expense categories will appear once you add expenses."
        />
      ) : (
        <>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCategory} layout="vertical" margin={{ left: 16, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis type="category" dataKey="category" width={90} tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value, _name, item) => [
                    `${formatCurrency(value)} (${item.payload.percent}%)`,
                    'Spent',
                  ]}
                />
                <Bar dataKey="total" radius={[0, 4, 4, 0]}>
                  {byCategory.map((item, idx) => (
                    <Cell key={item.category} fill={PALETTE[idx % PALETTE.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <ul style={{ listStyle: 'none', padding: 0, margin: '12px 0 0' }}>
            {byCategory.map((item) => (
              <li
                key={item.category}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.875rem',
                  padding: '4px 0',
                  borderBottom: '1px solid var(--color-border)',
                }}
              >
                <span>{item.category}</span>
                <span>
                  {formatCurrency(item.total)}{' '}
                  <span className="muted">({item.percent}%)</span>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
