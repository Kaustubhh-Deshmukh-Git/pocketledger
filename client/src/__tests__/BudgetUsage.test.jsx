import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import BudgetUsage from '../components/BudgetUsage.jsx';

function renderBudgetUsage(budget) {
  return render(
    <MemoryRouter>
      <BudgetUsage budget={budget} />
    </MemoryRouter>
  );
}

describe('BudgetUsage', () => {
  it('shows "Set a budget" link when no budget is configured', () => {
    renderBudgetUsage({ hasBudget: false });

    expect(screen.getByText(/no budget configured yet/i)).toBeInTheDocument();
    const link = screen.getByRole('link', { name: /set a budget/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', '/budget');
  });

  it('shows warning progress bar and no overspend alert when usage >= 80% and not overspent', () => {
    renderBudgetUsage({
      hasBudget: true,
      monthlyLimit: 1000,
      spent: 850,
      remaining: 150,
      usedPercent: 85,
      overspent: false,
      categories: [],
    });

    const overallItem = screen.getByText(/overall monthly limit/i).closest('.progress-item');
    const progressFill = overallItem?.querySelector('.progress-fill');
    expect(progressFill).not.toBeNull();
    expect(progressFill).toHaveClass('warning');
    expect(progressFill).not.toHaveClass('overspent');

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('renders overspend alert banner with positive amount and no minus sign when overspent', () => {
    renderBudgetUsage({
      hasBudget: true,
      monthlyLimit: 1000,
      spent: 1200,
      remaining: -200,
      usedPercent: 120,
      overspent: true,
      categories: [],
    });

    const alertBanner = screen.getByRole('alert');
    expect(alertBanner).toBeInTheDocument();
    expect(alertBanner).toHaveTextContent('You are over your monthly budget by ₹200');
    expect(alertBanner).not.toHaveTextContent('-');
  });

  it('shows "Over limit" badge for overspent category and "Near limit" badge for >= 80%', () => {
    renderBudgetUsage({
      hasBudget: true,
      monthlyLimit: 1000,
      spent: 850,
      remaining: 150,
      usedPercent: 85,
      overspent: false,
      categories: [
        { category: 'Food', limit: 500, spent: 600, usedPercent: 120, overspent: true },
        { category: 'Transport', limit: 300, spent: 255, usedPercent: 85, overspent: false },
      ],
    });

    expect(screen.getByText(/over limit/i)).toBeInTheDocument();
    expect(screen.getByText(/near limit/i)).toBeInTheDocument();
  });
});
