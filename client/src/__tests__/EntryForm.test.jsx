import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import EntryForm from '../components/EntryForm.jsx';

describe('EntryForm', () => {
  it('blocks an invalid amount and shows an error message', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    render(<EntryForm onSubmit={onSubmit} onClose={() => {}} />);

    await user.type(screen.getByLabelText(/title/i), 'Coffee');
    await user.type(screen.getByLabelText(/amount/i), '0');
    await user.click(screen.getByRole('button', { name: /add entry/i }));

    expect(screen.getByText(/amount must be between 0\.01 and 1000000000/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits valid entry data', async () => {
    const onSubmit = vi.fn().mockResolvedValueOnce(undefined);
    const user = userEvent.setup();
    render(<EntryForm onSubmit={onSubmit} onClose={() => {}} />);

    await user.type(screen.getByLabelText(/title/i), 'Lunch');
    await user.type(screen.getByLabelText(/amount/i), '250');
    await user.click(screen.getByRole('button', { name: /add entry/i }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      title: 'Lunch',
      amount: 250,
      kind: 'expense',
      category: 'Food',
      method: 'upi',
    });
  });
});
