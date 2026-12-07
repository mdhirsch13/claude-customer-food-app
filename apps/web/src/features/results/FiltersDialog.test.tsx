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

  it('names each rating option', () => {
    setup();
    const names = screen
      .getAllByRole('radio', { name: /star/ })
      .map((r) => r.getAttribute('aria-label'));
    expect(names).toEqual([
      '1 star and up',
      '2 stars and up',
      '3 stars and up',
      '4 stars and up',
      '5 stars',
    ]);
  });

  it('moves through the rating options with the arrow keys', async () => {
    const { onApply, user } = setup({ ...EMPTY_FILTERS, minRating: 3 });
    screen.getByRole('radio', { name: '3 stars and up' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: '4 stars and up' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Filter' }));
    expect(onApply).toHaveBeenCalledWith({ ...EMPTY_FILTERS, minRating: 4 });
  });

  it('closes without applying from the close button', async () => {
    const { onApply, onClose, user } = setup();
    await user.click(screen.getByRole('button', { name: 'Delivery' }));
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalled();
    expect(onApply).not.toHaveBeenCalled();
  });
});
