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
    // The old totals show as updating from the tap, not only once the request starts.
    expect(screen.getByText('$20.99').closest('dl')).toHaveAttribute('aria-busy', 'true');
    expect(await screen.findByText('$33.99')).toBeInTheDocument();
    expect(screen.getByText('$33.99').closest('dl')).toHaveAttribute('aria-busy', 'false');
  });

  it("says when prices can't be confirmed, and tries again", async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError('offline'));
    const user = userEvent.setup();
    renderCart({
      ...EMPTY_CART,
      restaurant: { id: 'pansi', name: 'Pansi' },
      lines: [line('pizza', 'Pizza', 1200)],
    });
    expect(await screen.findByText("Couldn't confirm prices")).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('$15.99')).toBeInTheDocument();
  });

  it('flags lines that changed or cannot be ordered, and restaurant-wide problems', async () => {
    vi.mocked(fetch).mockImplementation(
      quoteFetch({
        prices: { pizza: 1300, soda: 250 },
        problems: { soda: 'SOLD_OUT' },
        isOpen: false,
      }),
    );
    renderCart({
      ...EMPTY_CART,
      restaurant: { id: 'pansi', name: 'Pansi' },
      lines: [line('pizza', 'Pizza', 1200), line('soda', 'Soda', 250)],
    });
    const alert = await screen.findByText(/Pansi is closed/);
    expect(alert.closest('[role="alert"]')).toHaveTextContent(
      "1 item in your cart can't be ordered. Remove it to continue.",
    );
    const order = screen.getByRole('region', { name: /Your order/ });
    const [pizza, soda] = within(order).getAllByRole('listitem');
    expect(pizza).toHaveTextContent('Was $12.00 now $13.00 each');
    expect(pizza).toHaveTextContent('Price changed since you added it');
    expect(soda).toHaveTextContent('Sold out. Remove it to continue.');
    // Only what can be ordered is totalled: 13.00 + 2.99 delivery
    expect(screen.getByText('$15.99')).toBeInTheDocument();
  });

  it('switches to pickup, which drops the delivery fee, and shows what the restaurant offers', async () => {
    vi.mocked(fetch).mockImplementation(
      quoteFetch({ prices: { pizza: 1300 }, offersPickup: true }),
    );
    const user = userEvent.setup();
    renderCart({
      ...EMPTY_CART,
      restaurant: { id: 'pansi', name: 'Pansi' },
      lines: [line('pizza', 'Pizza', 1200)],
    });
    expect(await screen.findByText('$15.99')).toBeInTheDocument();
    expect(screen.getByText('Pay on delivery')).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: 'Pick up' }));
    // The delivery quote is still on screen, so its fee row stays with it.
    expect(screen.getByText('Delivery fee')).toBeInTheDocument();
    // Subtotal and total both $13.00 once the pickup quote is in.
    await vi.waitFor(() =>
      expect(screen.getAllByText('$13.00', { selector: 'dd' })).toHaveLength(2),
    );
    expect(screen.queryByText('Delivery fee')).not.toBeInTheDocument();
    expect(screen.getByText('Pick up from')).toBeInTheDocument();
    expect(localStorage.getItem('food.fulfillment.v1')).toBe('"pickup"');
  });

  it('switches a saved pickup choice to delivery where pickup is not offered, and says so', async () => {
    localStorage.setItem('food.fulfillment.v1', '"pickup"');
    vi.mocked(fetch).mockImplementation(
      quoteFetch({ prices: { pizza: 1300 }, offersPickup: false }),
    );
    renderCart({
      ...EMPTY_CART,
      restaurant: { id: 'pansi', name: 'Pansi' },
      lines: [line('pizza', 'Pizza', 1200)],
    });
    expect(
      await screen.findByText("Pansi doesn't offer pickup, so we switched to Delivery."),
    ).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Delivery' })).toHaveAttribute('aria-checked', 'true');
    expect(await screen.findByText('Pay on delivery')).toBeInTheDocument();
    // Kept for the next restaurant that does offer pickup.
    expect(localStorage.getItem('food.fulfillment.v1')).toBe('"pickup"');
  });

  it("can't switch to pickup where the restaurant doesn't offer it", async () => {
    vi.mocked(fetch).mockImplementation(
      quoteFetch({ prices: { pizza: 1300 }, offersPickup: false }),
    );
    renderCart({
      ...EMPTY_CART,
      restaurant: { id: 'pansi', name: 'Pansi' },
      lines: [line('pizza', 'Pizza', 1200)],
    });
    expect(await screen.findByRole('radio', { name: /Pick up\s*Not offered/ })).toBeDisabled();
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
    const order = screen.getByRole('region', { name: /Your order/ });
    expect(within(order).getAllByRole('listitem')).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Remove Soda' }));
    expect(screen.getByRole('heading', { name: 'Your cart is empty' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Your cart' })).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('Removed Soda. Your cart is empty.');
  });
});
