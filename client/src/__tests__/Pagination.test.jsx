import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import Pagination from '../components/Pagination.jsx';

describe('Pagination', () => {
  it('hides the page jump input when there is only 1 page', () => {
    render(<Pagination page={1} pages={1} total={5} onPageChange={vi.fn()} />);

    expect(screen.getByText('Page 1 of 1')).toBeInTheDocument();
    expect(screen.queryByRole('spinbutton', { name: /page number/i })).not.toBeInTheDocument();
  });

  it('jumps to a valid page number on submit and ignores out-of-range input', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    render(<Pagination page={1} pages={5} total={45} onPageChange={onPageChange} />);

    const input = screen.getByRole('spinbutton', { name: /page number/i });
    await user.clear(input);
    await user.type(input, '3');
    await user.click(screen.getByRole('button', { name: /^go$/i }));
    expect(onPageChange).toHaveBeenCalledWith(3);

    await user.clear(input);
    await user.type(input, '99');
    await user.click(screen.getByRole('button', { name: /^go$/i }));
    expect(onPageChange).toHaveBeenCalledTimes(1);
    expect(input).toHaveValue(1);
  });
});
