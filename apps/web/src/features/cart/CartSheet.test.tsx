import { act, fireEvent, render, screen } from '@testing-library/react';
import { Link, MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EMPTY_CART, type Cart } from './cart';
import { showCartFeedback } from './cartFeedback';
import { CartSheet, SHEET_MS } from './CartSheet';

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

function renderSheet(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <CartSheet />
    </MemoryRouter>,
  );
}

describe('CartSheet', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.setItem('food.cart', JSON.stringify(cart));
  });
  afterEach(() => vi.useRealTimers());

  it('slides up after an add, announces it, and goes away by itself', () => {
    renderSheet();
    act(() =>
      showCartFeedback({
        status: 'added',
        message: 'Added Pizza to cart. 2 items, $24.00',
        item: { name: 'Pizza', imageUrl: null },
      }),
    );
    const sheet = screen.getByRole('region', { name: 'Cart' });
    expect(sheet).toHaveTextContent('2 items · $24.00');
    expect(screen.getByRole('link', { name: 'View cart' })).toHaveAttribute('href', '/cart');
    expect(screen.getByRole('status')).toHaveTextContent('Added Pizza to cart. 2 items, $24.00');

    act(() => vi.advanceTimersByTime(SHEET_MS));
    expect(screen.queryByRole('region', { name: 'Cart' })).not.toBeInTheDocument();
  });

  it('slides back down when it closes, as a hidden copy that is then removed', () => {
    const { container } = renderSheet();
    act(() =>
      showCartFeedback({
        status: 'added',
        message: 'Added',
        item: { name: 'Pizza', imageUrl: null },
      }),
    );
    act(() => vi.advanceTimersByTime(SHEET_MS));
    // Gone for assistive tech and the keyboard at once, still on screen while it slides.
    expect(screen.queryByRole('region', { name: 'Cart' })).not.toBeInTheDocument();
    const leaving = container.querySelector('section[aria-hidden="true"]');
    expect(leaving).toHaveAttribute('inert');
    expect(leaving?.className).toMatch(/leaving/);
    // jsdom plays no animations, so the fallback timer removes it.
    act(() => vi.advanceTimersByTime(400));
    expect(container.querySelector('section')).toBeNull();
  });

  it.each(['Close', 'Escape'])('slides back down after %s too', (how) => {
    const { container } = renderSheet();
    act(() =>
      showCartFeedback({
        status: 'added',
        message: 'Added',
        item: { name: 'Pizza', imageUrl: null },
      }),
    );
    const sheet = screen.getByRole('region', { name: 'Cart' });
    act(() =>
      how === 'Close'
        ? screen.getByRole('button', { name: 'Close' }).click()
        : fireEvent.keyDown(sheet, { key: 'Escape' }),
    );
    expect(screen.queryByRole('region', { name: 'Cart' })).not.toBeInTheDocument();
    expect(container.querySelector('section[aria-hidden="true"]')).toHaveAttribute('inert');
  });

  it('drops the sliding copy when the customer leaves the screen', () => {
    const { container } = render(
      <MemoryRouter>
        <Link to="/restaurants/pansi">Pansi</Link>
        <CartSheet />
      </MemoryRouter>,
    );
    act(() =>
      showCartFeedback({
        status: 'added',
        message: 'Added',
        item: { name: 'Pizza', imageUrl: null },
      }),
    );
    act(() => screen.getByRole('button', { name: 'Close' }).click());
    expect(container.querySelector('section[aria-hidden="true"]')).toBeInTheDocument();
    act(() => screen.getByRole('link', { name: 'Pansi' }).click());
    expect(container.querySelector('section')).toBeNull();
  });

  it('replaces the sliding copy with the sheet for a newer add', () => {
    const { container } = renderSheet();
    act(() =>
      showCartFeedback({
        status: 'added',
        message: 'Added',
        item: { name: 'Pizza', imageUrl: null },
      }),
    );
    act(() => screen.getByRole('button', { name: 'Close' }).click());
    act(() =>
      showCartFeedback({
        status: 'added',
        message: 'Added',
        item: { name: 'Soda', imageUrl: null },
      }),
    );
    expect(container.querySelectorAll('section')).toHaveLength(1);
    expect(screen.getByRole('region', { name: 'Cart' })).toHaveTextContent('Soda');
  });

  it('stays while focus is on it, and a failure stays until closed', () => {
    renderSheet();
    act(() =>
      showCartFeedback({
        status: 'added',
        message: 'Added',
        item: { name: 'Pizza', imageUrl: null },
      }),
    );
    act(() => screen.getByRole('link', { name: 'View cart' }).focus());
    act(() => vi.advanceTimersByTime(SHEET_MS * 2));
    expect(screen.getByRole('region', { name: 'Cart' })).toBeInTheDocument();

    act(() =>
      showCartFeedback({
        status: 'failed',
        message: "Couldn't save your cart on this device.",
        item: { name: 'Soda', imageUrl: null },
      }),
    );
    act(() => vi.advanceTimersByTime(SHEET_MS * 2));
    expect(screen.getByRole('alert')).toHaveTextContent("Couldn't save your cart");
    act(() => screen.getByRole('button', { name: 'Close' }).click());
    expect(screen.queryByRole('region', { name: 'Cart' })).not.toBeInTheDocument();
  });

  it('still goes away after View cart, once the cart screen is open', () => {
    render(
      <MemoryRouter>
        <Routes>
          <Route path="*" element={null} />
        </Routes>
        <CartSheet />
      </MemoryRouter>,
    );
    act(() =>
      showCartFeedback({
        status: 'added',
        message: 'Added Pizza to cart. 2 items, $24.00',
        item: { name: 'Pizza', imageUrl: null },
      }),
    );
    const viewCart = screen.getByRole('link', { name: 'View cart' });
    act(() => viewCart.focus());
    act(() => viewCart.click());
    expect(screen.queryByRole('region', { name: 'Cart' })).not.toBeInTheDocument();

    act(() => vi.advanceTimersByTime(SHEET_MS));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('closes when the customer moves to another screen, even after a failure', () => {
    render(
      <MemoryRouter>
        <Link to="/restaurants/pansi">Pansi</Link>
        <CartSheet />
      </MemoryRouter>,
    );
    act(() =>
      showCartFeedback({
        status: 'failed',
        message: "Couldn't add Soda.",
        item: { name: 'Soda', imageUrl: null },
      }),
    );
    expect(screen.getByRole('region', { name: 'Cart' })).toBeInTheDocument();
    act(() => screen.getByRole('link', { name: 'Pansi' }).click());
    expect(screen.queryByRole('region', { name: 'Cart' })).not.toBeInTheDocument();
  });

  it('gives focus back to the button that added when it closes', () => {
    render(
      <MemoryRouter>
        <button type="button">Add Pizza to cart</button>
        <CartSheet />
      </MemoryRouter>,
    );
    const trigger = screen.getByRole('button', { name: 'Add Pizza to cart' });
    act(() => trigger.focus());
    act(() =>
      showCartFeedback({
        status: 'failed',
        message: "Couldn't add Pizza.",
        item: { name: 'Pizza', imageUrl: null },
      }),
    );
    const close = screen.getByRole('button', { name: 'Close' });
    act(() => close.focus());
    act(() => close.click());
    expect(trigger).toHaveFocus();
  });

  it('announces the same message again when it repeats', () => {
    renderSheet();
    const limited = {
      status: 'limited' as const,
      message: 'You can have up to 20 of one item.',
      item: { name: 'Pizza', imageUrl: null },
    };
    act(() => showCartFeedback(limited));
    const first = screen.getByRole('status').textContent;
    act(() => showCartFeedback(limited));
    expect(screen.getByRole('status').textContent).not.toBe(first);
    expect(screen.getByRole('status')).toHaveTextContent('You can have up to 20 of one item.');
  });
});
