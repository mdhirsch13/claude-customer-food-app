import type { Query } from '@tanstack/react-query';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ORDER_POLL_MS, orderQuery } from '../../api/orders';
import { fakeOrder } from '../../test/fakeOrder';
import { OrderStatusScreen } from './OrderStatusScreen';

function renderStatus(respond: () => Response) {
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => respond());
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/orders/4f2a9c1e-0000-4000-8000-000000000001']}>
        <Routes>
          <Route path="/orders/:orderId" element={<OrderStatusScreen />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return fetchMock;
}

afterEach(() => vi.restoreAllMocks());

describe('OrderStatusScreen', () => {
  it('shows where the order is, what was ordered and the total', async () => {
    const fetchMock = renderStatus(() => Response.json({ order: fakeOrder('preparing') }));
    expect(
      await screen.findByRole('heading', { name: 'Preparing your order' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Order #4F2A' })).toBeInTheDocument();
    expect(screen.getByText(/^Arriving around/)).toBeInTheDocument();

    const steps = within(screen.getByRole('list', { name: 'Order progress' })).getAllByRole(
      'listitem',
    );
    expect(steps.map((s) => s.textContent)).toEqual([
      expect.stringContaining('Confirmed'),
      expect.stringContaining('Preparing'),
      'On the wayNot yet',
      'DeliveredNot yet',
    ]);
    expect(steps[1]).toHaveAttribute('aria-current', 'step');

    expect(screen.getByText('16″, Classic')).toBeInTheDocument();
    expect(screen.getAllByText('$45.98')).toHaveLength(2); // the line, and the subtotal
    expect(screen.getByText('$48.97')).toBeInTheDocument();
    expect(screen.getByText(/Delivery to Home/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'See all orders' })).toHaveAttribute('href', '/orders');

    // Orders are scoped to this browser's id.
    const headers = new Headers(fetchMock.mock.calls[0]![1]!.headers);
    expect(headers.get('X-Client-Id')).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('says the restaurant cancelled, and that nothing was charged', async () => {
    renderStatus(() => Response.json({ order: fakeOrder('cancelled') }));
    expect(await screen.findByRole('heading', { name: 'Order cancelled' })).toBeInTheDocument();
    expect(
      screen.getByText("Pansi Restaurant cancelled your order. You haven't been charged."),
    ).toBeInTheDocument();
  });

  it("says when the order can't be found, with a way home", async () => {
    renderStatus(() =>
      Response.json({ error: { code: 'NOT_FOUND', message: 'Order not found.' } }, { status: 404 }),
    );
    expect(
      await screen.findByRole('heading', { name: "We couldn't find this order" }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'See your orders' })).toHaveAttribute(
      'href',
      '/orders',
    );
  });
});

describe('orderQuery', () => {
  it('polls while the order is active, and stops once it is done', () => {
    const interval = orderQuery('x').refetchInterval as unknown as (query: Query) => number | false;
    const withData = (data: unknown) => ({ state: { data } }) as unknown as Query;
    expect(interval(withData(fakeOrder('on_the_way')))).toBe(ORDER_POLL_MS);
    expect(interval(withData(fakeOrder('delivered')))).toBe(false);
    expect(interval(withData(undefined))).toBe(false);
  });
});
