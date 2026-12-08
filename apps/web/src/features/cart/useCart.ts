import { useCallback } from 'react';
import { useLocalStorage } from '../../lib/useLocalStorage';
import { cartReducer, EMPTY_CART, isCart, type CartAction } from './cart';

const KEY = 'food.cart';

/**
 * The cart, saved on the device and shared by every screen and tab: the
 * reducer runs over localStorage instead of a context, so there is one copy.
 * `dispatch` returns false when the change couldn't be saved.
 */
export function useCart() {
  const [cart, setCart] = useLocalStorage(KEY, EMPTY_CART, isCart);
  const dispatch = useCallback(
    (action: CartAction) => setCart((prev) => cartReducer(prev, action)),
    [setCart],
  );
  return { cart, dispatch };
}
