import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EMPTY_CART, type Cart } from './cart';
import { useAddToCart } from './useAddToCart';

const bistroCart: Cart = {
  ...EMPTY_CART,
  restaurant: { id: 'burger-bistro', name: 'Burger Bistro' },
  lines: [
    {
      key: 'fries|-|',
      dishId: 'fries',
      sizeId: null,
      optionIds: [],
      quantity: 1,
      snapshot: {
        name: 'Fries',
        imageUrl: null,
        sizeLabel: null,
        optionNames: [],
        unitPriceCents: 399,
      },
    },
  ],
};

function AddPizza() {
  const [result, setResult] = useState('');
  const { add, confirmDialog } = useAddToCart(({ added, message }) =>
    setResult(`${added ? 'added' : 'failed'}: ${message}`),
  );
  return (
    <>
      <button
        type="button"
        onClick={() =>
          add({
            type: 'add',
            restaurant: { id: 'pansi', name: 'Pansi' },
            line: {
              dishId: 'pizza',
              sizeId: null,
              optionIds: [],
              quantity: 1,
              snapshot: {
                name: 'Pizza',
                imageUrl: null,
                sizeLabel: null,
                optionNames: [],
                unitPriceCents: 1200,
              },
            },
          })
        }
      >
        Add pizza
      </button>
      <p data-testid="result">{result}</p>
      {confirmDialog}
    </>
  );
}

const storedCart = () => JSON.parse(localStorage.getItem('food.cart') ?? 'null') as Cart;

describe('useAddToCart', () => {
  beforeEach(() => localStorage.setItem('food.cart', JSON.stringify(bistroCart)));
  afterEach(() => vi.restoreAllMocks());

  it('says so when the cart cannot be saved, instead of claiming it was added', async () => {
    localStorage.clear();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Full', 'QuotaExceededError');
    });
    const user = userEvent.setup();
    render(<AddPizza />);
    await user.click(screen.getByRole('button', { name: 'Add pizza' }));
    expect(screen.getByTestId('result')).toHaveTextContent(/^failed: Couldn't save your cart/);
    expect(localStorage.getItem('food.cart')).toBeNull();
  });

  it('asks before replacing another restaurant’s cart, with Keep focused', async () => {
    const user = userEvent.setup();
    render(<AddPizza />);
    await user.click(screen.getByRole('button', { name: 'Add pizza' }));
    expect(
      screen.getByRole('alertdialog', { name: 'Start a new order?' }),
    ).toHaveAccessibleDescription(
      'Your cart has items from Burger Bistro. Adding this will clear them.',
    );
    expect(screen.getByRole('button', { name: 'Keep current cart' })).toHaveFocus();

    await user.click(screen.getByRole('button', { name: 'Keep current cart' }));
    expect(storedCart().restaurant?.id).toBe('burger-bistro');
  });

  it('starts a new order when the customer agrees', async () => {
    const user = userEvent.setup();
    render(<AddPizza />);
    await user.click(screen.getByRole('button', { name: 'Add pizza' }));
    await user.click(screen.getByRole('button', { name: 'Start new order' }));
    expect(storedCart().restaurant?.id).toBe('pansi');
    expect(storedCart().lines.map((l) => l.dishId)).toEqual(['pizza']);
  });
});
