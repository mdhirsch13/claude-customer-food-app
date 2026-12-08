import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { pizza } from '../../test/fixtures';
import { DishGrid } from '../catalog/DishCard';
import type { Cart } from './cart';

function renderGrid(...dishes: (typeof pizza)[]) {
  if (dishes.length === 0) dishes = [pizza];
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      {/* A data router, as in the app: dish cards open their page with a view transition. */}
      <RouterProvider
        router={createMemoryRouter([
          { path: '/', element: <DishGrid dishes={dishes} /> },
          { path: '/dishes/:id', element: <h1>Dish details</h1> },
        ])}
      />
    </QueryClientProvider>,
  );
}

const storedCart = () => JSON.parse(localStorage.getItem('food.cart') ?? 'null') as Cart | null;

describe('quick add', () => {
  afterEach(() => vi.restoreAllMocks());

  it('adds the dish with its default size and options (D4)', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ dish: pizza }));
    const user = userEvent.setup();
    renderGrid();
    await user.click(screen.getByRole('button', { name: 'Add Pizza to cart' }));
    await vi.waitFor(() => expect(storedCart()?.lines).toHaveLength(1));
    expect(storedCart()?.lines[0]).toMatchObject({
      dishId: 'p',
      sizeId: 2,
      optionIds: [100],
      quantity: 1,
    });
  });

  it('opens the details when a choice is needed first', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const user = userEvent.setup();
    renderGrid({ ...pizza, canQuickAdd: false });
    await user.click(screen.getByRole('button', { name: 'Choose options for Pizza' }));
    expect(screen.getByRole('heading', { name: 'Dish details' })).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(storedCart()).toBeNull();
  });

  it('asks before a second restaurant even when both adds are loading (D1)', async () => {
    const burger = {
      ...pizza,
      id: 'b',
      name: 'Burger',
      restaurant: { ...pizza.restaurant, id: 's', name: 'S' },
    };
    // Both dishes load slowly, so both taps happen before either add lands.
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      await new Promise((resolve) => setTimeout(resolve, 20));
      return Response.json({ dish: String(input).includes('/b') ? burger : pizza });
    });
    const user = userEvent.setup();
    renderGrid(pizza, burger);
    await user.click(screen.getByRole('button', { name: 'Add Pizza to cart' }));
    await user.click(screen.getByRole('button', { name: 'Add Burger to cart' }));
    expect(await screen.findByRole('alertdialog', { name: 'Start a new order?' })).toBeVisible();
    expect(storedCart()?.lines.map((line) => line.dishId)).toEqual(['p']);
  });
});
