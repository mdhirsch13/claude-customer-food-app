import { useCallback } from 'react';
import { useLocalStorage } from '../../lib/useLocalStorage';
import { cartReducer, EMPTY_CART, isCart, type CartAction } from './cart';

export const CART_STORAGE_KEY = 'food.cart';

/**
 * The cart, saved on the device and shared by every screen and tab: the
 * reducer runs over localStorage instead of a context, so there is one copy.
 * `dispatch` returns false when the change couldn't be saved.
 */
export function useCart() {
  const [cart, setCart] = useLocalStorage(CART_STORAGE_KEY, EMPTY_CART, isCart);
  const dispatch = useCallback(
    (action: CartAction) => setCart((prev) => cartReducer(prev, action)),
    [setCart],
  );
  return { cart, dispatch };
}
