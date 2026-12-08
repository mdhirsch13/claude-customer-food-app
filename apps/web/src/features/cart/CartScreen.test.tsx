import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { EMPTY_CART, type Cart, type CartLine } from './cart';
import { CartScreen } from './CartScreen';

function line(dishId: string, name: string, unitPriceCents: number, quantity = 1): CartLine {
  return {
    key: `${dishId}|-|`,
    dishId,
    sizeId: null,
    optionIds: [],
    quantity,
    snapshot: { name, imageUrl: null, sizeLabel: null, optionNames: [], unitPriceCents },
  };
}

function renderCart(cart: Cart) {
  localStorage.setItem('food.cart', JSON.stringify(cart));
  return render(
    <MemoryRouter>
      <CartScreen />
    </MemoryRouter>,
  );
}

describe('CartScreen', () => {
  it('changes quantities and keeps the estimated subtotal in step', async () => {
    const user = userEvent.setup();
    renderCart({
      ...EMPTY_CART,
      restaurant: { id: 'pansi', name: 'Pansi' },
      lines: [line('pizza', 'Pizza', 1200), line('soda', 'Soda', 250, 2)],
    });
    expect(screen.getByText('$17.00')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Pansi/ })).toHaveAttribute(
      'href',
      '/restaurants/pansi',
    );

    await user.click(screen.getByRole('button', { name: 'Increase Pizza' }));
    expect(screen.getByText('$29.00')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /4 items/ })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Pizza, 2. Subtotal $29.00');
  });

  it('removes a line, keeps focus in the cart, and shows the empty state after the last one', async () => {
    const user = userEvent.setup();
    renderCart({
      ...EMPTY_CART,
      restaurant: { id: 'pansi', name: 'Pansi' },
      lines: [line('pizza', 'Pizza', 1200), line('soda', 'Soda', 250)],
    });
    await user.click(screen.getByRole('button', { name: 'Remove Pizza' }));
    expect(screen.getByRole('heading', { name: /1 item$/ })).toHaveFocus();
    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Remove Soda' }));
    expect(screen.getByRole('heading', { name: 'Your cart is empty' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Your cart' })).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('Removed Soda. Your cart is empty.');
  });
});
