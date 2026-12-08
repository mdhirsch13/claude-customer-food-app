import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { quoteFetch } from '../../test/fakeQuote';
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
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <CartScreen />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('CartScreen', () => {
  // The server's prices (13.00 and 2.50), not the ones saved in the cart.
  beforeEach(() => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      quoteFetch({ prices: { pizza: 1300, soda: 250 } }),
    );
  });
  afterEach(() => vi.restoreAllMocks());

  it('totals the cart from the server quote, and quotes again after a change', async () => {
    const user = userEvent.setup();
    renderCart({
      ...EMPTY_CART,
      restaurant: { id: 'pansi', name: 'Pansi' },
      lines: [line('pizza', 'Pizza', 1200), line('soda', 'Soda', 250, 2)],
    });
    expect(screen.getByRole('link', { name: /Pansi/ })).toHaveAttribute(
      'href',
      '/restaurants/pansi',
    );
    // 13.00 + 2 × 2.50 = 18.00, plus 2.99 delivery
    expect(await screen.findByText('$20.99')).toBeInTheDocument();
    expect(screen.getByText('$18.00')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Increase Pizza' }));
    expect(screen.getByRole('heading', { name: /4 items/ })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Pizza, 2. 4 items in your cart');
    expect(await screen.findByText('$33.99')).toBeInTheDocument();
  });

  it("says when prices can't be confirmed, and tries again", async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError('offline'));
    const user = userEvent.setup();
    renderCart({
      ...EMPTY_CART,
      restaurant: { id: 'pansi', name: 'Pansi' },
      lines: [line('pizza', 'Pizza', 1200)],
    });
    expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't confirm prices");
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('$15.99')).toBeInTheDocument();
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
