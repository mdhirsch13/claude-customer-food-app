import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatWhen } from '../../lib/time';
import { fakeOrder } from '../../test/fakeOrder';
import { OrdersScreen } from './OrdersScreen';

function renderOrders(respond: () => Response) {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async () => respond());
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <OrdersScreen />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

afterEach(() => vi.restoreAllMocks());

describe('OrdersScreen', () => {
  it('lists orders in progress first, then past ones, each opening its status', async () => {
    const active = fakeOrder('on_the_way', {
      id: '00000000-0000-4000-8000-000000000001',
      shortCode: '#A1',
    });
    const delivered = fakeOrder('delivered', {
      id: '00000000-0000-4000-8000-000000000002',
      shortCode: '#D1',
    });
    const cancelled = fakeOrder('cancelled', {
      id: '00000000-0000-4000-8000-000000000003',
      shortCode: '#C1',
    });
    renderOrders(() => Response.json({ orders: [delivered, active, cancelled] }));

    const inProgress = await screen.findByRole('region', { name: 'In progress' });
    const past = screen.getByRole('region', { name: 'Past orders' });
    expect(within(inProgress).getAllByRole('link')).toHaveLength(1);
    expect(within(inProgress).getByRole('link')).toHaveAttribute(
      'href',
      '/orders/00000000-0000-4000-8000-000000000001',
    );
    expect(within(inProgress).getByText('On the way')).toBeInTheDocument();
    expect(
      within(past)
        .getAllByRole('link')
        .map((l) => l.getAttribute('href')),
    ).toEqual([
      '/orders/00000000-0000-4000-8000-000000000002',
      '/orders/00000000-0000-4000-8000-000000000003',
    ]);
    expect(within(past).getByText('Cancelled')).toBeInTheDocument();
    expect(within(inProgress).getByText('2× Margherita')).toBeInTheDocument();
    expect(within(inProgress).getByText('$48.97')).toBeInTheDocument();
  });

  it('shows an empty state with a way to start ordering', async () => {
    renderOrders(() => Response.json({ orders: [] }));
    expect(await screen.findByRole('heading', { name: 'No orders yet' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Browse restaurants' })).toHaveAttribute('href', '/');
    expect(screen.queryByRole('region', { name: 'Past orders' })).not.toBeInTheDocument();
  });

  it('offers a retry when the orders cannot be loaded', async () => {
    renderOrders(() =>
      Response.json({ error: { code: 'INTERNAL', message: 'x' } }, { status: 500 }),
    );
    expect(
      await screen.findByRole('heading', { name: "We couldn't load your orders" }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Try again/ })).toBeInTheDocument();
  });
});

describe('formatWhen', () => {
  const now = new Date(2026, 11, 8, 18, 30);
  it('says Today, Yesterday, or the date', () => {
    expect(formatWhen(new Date(2026, 11, 8, 9, 5).toISOString(), now)).toBe('Today, 9:05 AM');
    expect(formatWhen(new Date(2026, 11, 7, 21, 0).toISOString(), now)).toBe('Yesterday, 9:00 PM');
    expect(formatWhen(new Date(2026, 11, 1, 12, 30).toISOString(), now)).toBe('Dec 1, 12:30 PM');
  });
});
