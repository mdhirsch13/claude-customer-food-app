import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmDialog } from './ConfirmDialog';

function renderDialog() {
  const onOpenChange = vi.fn();
  const onConfirm = vi.fn();
  render(
    <ConfirmDialog
      open
      onOpenChange={onOpenChange}
      title="Replace your cart?"
      description="Your cart has items in it."
      keepLabel="Keep current cart"
      confirmLabel="Replace cart"
      onConfirm={onConfirm}
    />,
  );
  return { onOpenChange, onConfirm };
}

describe('ConfirmDialog', () => {
  it('makes Keep the focused primary, both buttons the same size (D12)', () => {
    renderDialog();
    const keep = screen.getByRole('button', { name: 'Keep current cart' });
    const confirm = screen.getByRole('button', { name: 'Replace cart' });

    expect(keep).toHaveFocus();
    expect(keep).toHaveClass('primary');
    expect(confirm).toHaveClass('secondary');
    // Neither is the 62px uppercase main-action size.
    expect(keep).not.toHaveClass('large');
    expect(confirm).not.toHaveClass('large');
  });

  it('only Confirm runs onConfirm; Keep and Escape just close', async () => {
    const user = userEvent.setup();
    const { onOpenChange, onConfirm } = renderDialog();

    await user.keyboard('{Enter}');
    await user.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onConfirm).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Replace cart' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
