import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { EMPTY_CART } from './cart';
import { CartResetNotice } from './CartResetNotice';

describe('CartResetNotice', () => {
  it('discards a cart from another version and says so once', async () => {
    localStorage.setItem('food.cart', JSON.stringify({ ...EMPTY_CART, version: 0 }));
    const user = userEvent.setup();
    render(<CartResetNotice />);
    expect(screen.getByRole('status')).toHaveTextContent('Your cart was reset');
    expect(localStorage.getItem('food.cart')).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('stays quiet for a cart this version can read', () => {
    localStorage.setItem('food.cart', JSON.stringify(EMPTY_CART));
    render(<CartResetNotice />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(localStorage.getItem('food.cart')).not.toBeNull();
  });
});
