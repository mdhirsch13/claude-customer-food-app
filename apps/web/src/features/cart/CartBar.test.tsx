import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { EMPTY_CART, type Cart } from './cart';
import { CartBar } from './CartBar';

const cart: Cart = {
  ...EMPTY_CART,
  restaurant: { id: 'pansi', name: 'Pansi' },
  lines: [
    {
      key: 'pizza|-|',
      dishId: 'pizza',
      sizeId: null,
      optionIds: [],
      quantity: 2,
      snapshot: {
        name: 'Pizza',
        imageUrl: null,
        sizeLabel: null,
        optionNames: [],
        unitPriceCents: 1200,
      },
    },
  ],
};

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      { path: '/', handle: { cartBar: true }, element: <CartBar /> },
      { path: '/dishes/:id', element: <CartBar /> },
    ],
    { initialEntries: [path] },
  );
  return render(<RouterProvider router={router} />);
}

describe('CartBar', () => {
  it('shows the item count and estimated subtotal on browse screens', () => {
    localStorage.setItem('food.cart', JSON.stringify(cart));
    renderAt('/');
    expect(screen.getByRole('link', { name: /2 items · \$24\.00\s*View cart/ })).toHaveAttribute(
      'href',
      '/cart',
    );
  });

  it('stays away when the cart is empty or the screen has its own bottom panel', () => {
    renderAt('/');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    localStorage.setItem('food.cart', JSON.stringify(cart));
    renderAt('/dishes/pizza');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
