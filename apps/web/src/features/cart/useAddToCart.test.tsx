import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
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
  const { add, confirmDialog } = useAddToCart(() => {});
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
      {confirmDialog}
    </>
  );
}

const storedCart = () => JSON.parse(localStorage.getItem('food.cart') ?? 'null') as Cart;

describe('useAddToCart', () => {
  beforeEach(() => localStorage.setItem('food.cart', JSON.stringify(bistroCart)));

  it('asks before replacing another restaurant’s cart, with Keep focused', async () => {
    const user = userEvent.setup();
    render(<AddPizza />);
    await user.click(screen.getByRole('button', { name: 'Add pizza' }));
    expect(screen.getByRole('dialog', { name: 'Start a new order?' })).toHaveTextContent(
      'Burger Bistro',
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
