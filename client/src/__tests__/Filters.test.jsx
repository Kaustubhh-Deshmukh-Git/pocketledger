import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Filters from '../components/Filters.jsx';

const DEFAULT_FILTERS = {
  kind: '',
  category: '',
  q: '',
  from: '',
  to: '',
  sort: 'newest',
};

describe('Filters', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('calls onChange when Kind and Category selections change', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<Filters filters={DEFAULT_FILTERS} onChange={onChange} onReset={vi.fn()} />);

    await user.selectOptions(screen.getByRole('combobox', { name: /kind/i }), 'income');
    expect(onChange).toHaveBeenCalledWith({ kind: 'income' });

    await user.selectOptions(screen.getByRole('combobox', { name: /category/i }), 'Rent');
    expect(onChange).toHaveBeenCalledWith({ category: 'Rent' });
  });

  it('debounces search typing by 400ms before calling onChange', () => {
    vi.useFakeTimers();
    const onChange = vi.fn();

    render(<Filters filters={DEFAULT_FILTERS} onChange={onChange} onReset={vi.fn()} />);

    fireEvent.change(screen.getByRole('searchbox', { name: /search/i }), {
      target: { value: 'coffee' },
    });
    expect(onChange).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(399);
    });
    expect(onChange).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(onChange).toHaveBeenCalledWith({ q: 'coffee' });
  });

  it('calls onReset when the Reset button is clicked', async () => {
    const user = userEvent.setup();
    const onReset = vi.fn();

    render(<Filters filters={DEFAULT_FILTERS} onChange={vi.fn()} onReset={onReset} />);

    await user.click(screen.getByRole('button', { name: /reset/i }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });
});
