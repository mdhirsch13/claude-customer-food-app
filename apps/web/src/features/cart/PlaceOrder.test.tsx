import type { PlaceOrderRequest, QuoteRequest } from '@food/shared';
import { onlineManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fakeOrder } from '../../test/fakeOrder';
import { fakeQuote } from '../../test/fakeQuote';
import { EMPTY_CART, type Cart } from './cart';
import { CartScreen } from './CartScreen';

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
        unitPriceCents: 1300,
      },
    },
  ],
};

interface OrderCall {
  body: PlaceOrderRequest;
  key: string | null;
  clientId: string | null;
}

/**
 * Answers quotes from fakeQuote at `price()` cents a pizza, and each order
 * request with the next of `orderReplies`.
 */
function serve(orderReplies: (() => Response)[], price = () => 1300) {
  const orders: OrderCall[] = [];
  let quotes = 0;
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const body: unknown = JSON.parse(String(init?.body));
    if (String(input).endsWith('/cart/quote')) {
      quotes += 1;
      return Response.json(fakeQuote(body as QuoteRequest, { prices: { pizza: price() } }));
    }
    const headers = new Headers(init?.headers);
    orders.push({
      body: body as PlaceOrderRequest,
      key: headers.get('Idempotency-Key'),
      clientId: headers.get('X-Client-Id'),
    });
    return orderReplies[orders.length - 1]!();
  });
  return { orders, quoteCount: () => quotes };
}

const placed = () => Response.json({ order: fakeOrder() }, { status: 201 });
const failure = (status: number, code: string, message: string) => () =>
  Response.json({ error: { code, message } }, { status });

function renderCheckout() {
  localStorage.setItem('food.cart', JSON.stringify(cart));
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/cart']}>
        <Routes>
          <Route path="/cart" element={<CartScreen />} />
          <Route path="/orders/:orderId" element={<p>Status page</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const placeButton = () => screen.findByRole('button', { name: /^Place order · / });

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  sessionStorage.clear();
  localStorage.removeItem('food.demo.v1');
});

describe('Place order', () => {
  it('sends the quoted total, then empties the cart and opens the status page', async () => {
    const user = userEvent.setup();
    const { orders } = serve([placed]);
    renderCheckout();
    // 2 × 13.00 + 2.99 delivery
    await user.click(await placeButton());

    expect(await screen.findByText('Status page')).toBeInTheDocument();
    expect(orders).toHaveLength(1);
    expect(orders[0]!.body).toMatchObject({
      restaurantId: 'pansi',
      fulfillment: 'delivery',
      items: [{ dishId: 'pizza', sizeId: null, optionIds: [], quantity: 2 }],
      addressLabel: 'Viome Lab office',
      expectedTotalCents: 2899,
    });
    expect(orders[0]!.key).toMatch(/^[0-9a-f-]{36}$/);
    expect(orders[0]!.clientId).toMatch(/^[0-9a-f-]{36}$/);
    expect(JSON.parse(localStorage.getItem('food.cart')!)).toMatchObject({ lines: [] });
  });

  it('empties the cart even when the customer left it while the order was on its way', async () => {
    const user = userEvent.setup();
    let answer!: () => void;
    const answered = new Promise<void>((resolve) => (answer = resolve));
    serve([placed]);
    const fetchPlaced = vi.mocked(globalThis.fetch).getMockImplementation()!;
    vi.mocked(globalThis.fetch).mockImplementation(async (input, init) => {
      if (String(input).endsWith('/orders')) await answered;
      return fetchPlaced(input, init);
    });
    renderCheckout();
    await user.click(await placeButton());

    cleanup(); // the customer goes Back before the answer comes
    answer();
    await waitFor(() =>
      expect(JSON.parse(localStorage.getItem('food.cart')!)).toMatchObject({ lines: [] }),
    );
  });

  it('shows the total on the button and stays disabled until the quote allows it', async () => {
    serve([]);
    renderCheckout();
    expect(screen.getByRole('button', { name: 'Place order' })).toBeDisabled();
    expect(await placeButton()).toHaveAccessibleName('Place order · $28.99');
    expect(await placeButton()).toBeEnabled();
  });

  it('retries a failed attempt with the same key, so it cannot order twice', async () => {
    const user = userEvent.setup();
    const { orders } = serve([failure(503, 'SIMULATED_FAILURE', 'Unavailable'), placed]);
    renderCheckout();
    await user.click(await placeButton());

    expect(
      await screen.findByText("We couldn't place your order. Nothing was charged."),
    ).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('food.cart')!)).toMatchObject({ lines: [{}] });
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('Status page')).toBeInTheDocument();
    expect(orders.map((o) => o.key)).toEqual([orders[0]!.key, orders[0]!.key]);
  });

  it('asks the customer to check a changed total, with a fresh quote and a new key', async () => {
    const user = userEvent.setup();
    let price = 1300;
    const { orders, quoteCount } = serve(
      [failure(409, 'PRICE_CHANGED', 'Prices have changed.'), placed],
      () => price,
    );
    renderCheckout();
    const before = await placeButton();
    price = 1400;
    await user.click(before);

    expect(
      await screen.findByText(/^Prices changed since you opened your cart/),
    ).toBeInTheDocument();
    await waitFor(() => expect(quoteCount()).toBeGreaterThan(1));
    // 2 × 14.00 + 2.99: the button now shows the total the customer would pay.
    const after = await screen.findByRole('button', { name: 'Place order · $30.99' });
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
    await user.click(after);

    expect(await screen.findByText('Status page')).toBeInTheDocument();
    expect(orders[1]!.body.expectedTotalCents).toBe(3099);
    expect(orders[1]!.key).not.toBe(orders[0]!.key);
  });

  it('makes a new key after the server says the key was used for a different order', async () => {
    const user = userEvent.setup();
    const { orders } = serve([
      failure(
        422,
        'IDEMPOTENCY_KEY_REUSED',
        'This checkout was already used for a different order.',
      ),
      placed,
    ]);
    renderCheckout();
    await user.click(await placeButton());
    expect(
      await screen.findByText('This checkout was already used for a different order.'),
    ).toBeInTheDocument();

    await user.click(await placeButton());
    expect(await screen.findByText('Status page')).toBeInTheDocument();
    expect(orders[1]!.key).not.toBe(orders[0]!.key);
  });

  it('clears a failure once the customer changes the cart', async () => {
    const user = userEvent.setup();
    serve([failure(503, 'SIMULATED_FAILURE', 'Unavailable')]);
    renderCheckout();
    await user.click(await placeButton());
    const message = "We couldn't place your order. Nothing was charged.";
    expect(await screen.findByText(message)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Increase Pizza' }));
    await waitFor(() => expect(screen.queryByText(message)).not.toBeInTheDocument());
  });

  it('keeps the key for a lost response after the cart is opened again', async () => {
    const user = userEvent.setup();
    const offline = () => {
      throw new TypeError('Failed to fetch');
    };
    const { orders } = serve([offline, placed]);
    renderCheckout();
    await user.click(await placeButton());
    expect(await screen.findByText("You're offline. Your cart is saved.")).toBeInTheDocument();

    cleanup(); // the customer reloads, or leaves the cart and comes back
    renderCheckout();
    await user.click(await placeButton());

    expect(await screen.findByText('Status page')).toBeInTheDocument();
    expect(orders.map((o) => o.key)).toEqual([orders[0]!.key, orders[0]!.key]);
    expect(sessionStorage.getItem('food.orderAttempt.v1')).toBeNull();
  });

  it('says the device is offline instead of waiting for the connection to return', async () => {
    const user = userEvent.setup();
    serve([
      () => {
        throw new TypeError('Failed to fetch');
      },
    ]);
    renderCheckout();
    const button = await placeButton();
    act(() => onlineManager.setOnline(false));
    try {
      await user.click(button);
      expect(await screen.findByText("You're offline. Your cart is saved.")).toBeInTheDocument();
    } finally {
      act(() => onlineManager.setOnline(true));
    }
  });

  it('Demo timeout: the order is placed, and Check again finds it without a second order', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    localStorage.setItem('food.demo.v1', JSON.stringify({ scenario: 'timeout', latencyMs: 0 }));
    // The server answers 201 both times; the client never reads the first answer.
    const { orders } = serve([placed, placed]);
    renderCheckout();
    await user.click(await placeButton());
    await act(() => vi.advanceTimersByTimeAsync(8000));

    expect(await screen.findByText("We're not sure your order went through.")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('food.cart')!)).toMatchObject({ lines: [{}] });
    // One button, which checks: nothing on screen offers to place the order a second time.
    expect(screen.queryByRole('button', { name: /^Place order/ })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Check again' }));

    expect(await screen.findByText('Status page')).toBeInTheDocument();
    expect(orders.map((o) => o.key)).toEqual([orders[0]!.key, orders[0]!.key]);
  });
});
