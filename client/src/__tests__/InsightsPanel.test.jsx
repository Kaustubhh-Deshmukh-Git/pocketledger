import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import InsightsPanel from '../components/InsightsPanel.jsx';

describe('InsightsPanel', () => {
  it('renders nothing when insights list is empty', () => {
    const { container } = render(<InsightsPanel insights={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders warning, info, and good insights with accessible labels', () => {
    render(
      <InsightsPanel
        insights={[
          { type: 'warning', message: 'You exceeded your monthly budget by ₹500.' },
          { type: 'info', message: 'Rent accounts for 60% of your monthly spending.' },
          { type: 'good', message: 'Great job saving 30% of your income this month.' },
        ]}
      />
    );

    expect(screen.getByText('You exceeded your monthly budget by ₹500.')).toBeInTheDocument();
    expect(screen.getByText('Rent accounts for 60% of your monthly spending.')).toBeInTheDocument();
    expect(screen.getByText('Great job saving 30% of your income this month.')).toBeInTheDocument();
    expect(screen.getByLabelText('Warning')).toBeInTheDocument();
    expect(screen.getByLabelText('Info')).toBeInTheDocument();
    expect(screen.getByLabelText('Good')).toBeInTheDocument();
  });
});
