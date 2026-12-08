import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { pizza } from '../../test/fixtures';
import { DishGrid } from '../catalog/DishCard';
import type { Cart } from './cart';

function renderGrid(dish = pizza) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <Routes>
          <Route path="/" element={<DishGrid dishes={[dish]} />} />
          <Route path="/dishes/:id" element={<h1>Dish details</h1>} />
        </Routes>
      </MemoryRouter>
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
});
