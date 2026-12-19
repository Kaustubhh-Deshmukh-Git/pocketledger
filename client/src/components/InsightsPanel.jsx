const META = {
  warning: { icon: '⚠', label: 'Warning', className: 'alert-warning' },
  info: { icon: 'ℹ', label: 'Info', className: 'badge-primary' },
  good: { icon: '✓', label: 'Good', className: 'alert-success' },
};

export default function InsightsPanel({ insights = [] }) {
  if (!insights || insights.length === 0) return null;

  return (
    <section className="card" style={{ marginBottom: 16 }} aria-label="Spending insights">
      <h2 style={{ marginBottom: 12 }}>Insights</h2>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8 }}>
        {insights.map((item, idx) => {
          const meta = META[item.type] || META.info;
          return (
            <li
              key={`${item.type}-${idx}`}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 6,
                background:
                  item.type === 'warning'
                    ? 'var(--color-warning-soft)'
                    : item.type === 'good'
                    ? 'var(--color-income-soft)'
                    : 'var(--color-primary-soft)',
                color:
                  item.type === 'warning'
                    ? '#92400e'
                    : item.type === 'good'
                    ? '#166534'
                    : '#1e40af',
                fontSize: '0.9375rem',
              }}
            >
              <span aria-label={meta.label} role="img" style={{ fontWeight: 700, flexShrink: 0 }}>
                {meta.icon}
              </span>
              <span>{item.message}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
