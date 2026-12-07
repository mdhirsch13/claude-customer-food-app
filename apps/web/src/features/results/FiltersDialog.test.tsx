import { EMPTY_FILTERS } from '@food/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FiltersDialog } from './FiltersDialog';

function setup(initial = EMPTY_FILTERS) {
  const onApply = vi.fn();
  const onClose = vi.fn();
  render(<FiltersDialog open initial={initial} onApply={onApply} onClose={onClose} />);
  return { onApply, onClose, user: userEvent.setup() };
}

describe('FiltersDialog', () => {
  it('applies the chosen filters only when Filter is pressed', async () => {
    const { onApply, user } = setup();
    await user.click(screen.getByRole('button', { name: 'Delivery' }));
    await user.click(screen.getByRole('radio', { name: '20 min' }));
    await user.click(screen.getByRole('button', { name: '$$, moderate' }));
    await user.click(screen.getByRole('radio', { name: '4 stars and up' }));
    expect(onApply).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Filter' }));
    expect(onApply).toHaveBeenCalledWith({
      offers: ['delivery'],
      maxDeliveryMinutes: 20,
      price: [2],
      minRating: 4,
    });
  });

  it('clears a single-choice filter when its option is tapped again', async () => {
    const { onApply, user } = setup({ ...EMPTY_FILTERS, maxDeliveryMinutes: 15 });
    const option = screen.getByRole('radio', { name: '10-15 min' });
    expect(option).toHaveAttribute('aria-checked', 'true');
    await user.click(option);
    await user.click(screen.getByRole('button', { name: 'Filter' }));
    expect(onApply).toHaveBeenCalledWith(EMPTY_FILTERS);
  });

  it('closes without applying from the close button', async () => {
    const { onApply, onClose, user } = setup();
    await user.click(screen.getByRole('button', { name: 'Delivery' }));
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalled();
    expect(onApply).not.toHaveBeenCalled();
  });
});
