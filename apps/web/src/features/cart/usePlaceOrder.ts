import type { Order, PlaceOrderRequest } from '@food/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { ApiRequestError } from '../../api/client';
import { orderKeys, placeOrder } from '../../api/orders';
import { randomUuid } from '../../lib/uuid';
import { useCart } from './useCart';

/** What went wrong, in words for the customer, and whether trying again can help. */
export interface PlaceOrderFailure {
  message: string;
  /** The order may or may not exist: retry with the same key to find out, never a new one. */
  canRetry: boolean;
}

function describeFailure(error: unknown): PlaceOrderFailure {
  if (error instanceof ApiRequestError) {
    if (error.code === 'NETWORK') {
      return { message: "You're offline. Your cart is saved.", canRetry: true };
    }
    if (error.code === 'PRICE_CHANGED') {
      return {
        message:
          'Prices changed since you opened your cart. Check the new total, then place your order.',
        canRetry: false,
      };
    }
    // 409 and 422 explain the cart's problem; the quote shows it on the lines.
    if (error.status === 409 || error.status === 422) {
      return { message: error.message, canRetry: false };
    }
  }
  return { message: "We couldn't place your order. Nothing was charged.", canRetry: true };
}

/** The last attempt's body and key, per tab, so a reload can't lose the key. */
const ATTEMPT_KEY = 'food.orderAttempt.v1';
interface Attempt {
  body: string;
  key: string;
}

function readAttempt(): Attempt | null {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(ATTEMPT_KEY) ?? 'null');
    const attempt = saved as Partial<Attempt> | null;
    return typeof attempt?.body === 'string' && typeof attempt.key === 'string'
      ? { body: attempt.body, key: attempt.key }
      : null;
  } catch {
    return null;
  }
}

function writeAttempt(attempt: Attempt | null) {
  try {
    if (attempt) sessionStorage.setItem(ATTEMPT_KEY, JSON.stringify(attempt));
    else sessionStorage.removeItem(ATTEMPT_KEY);
  } catch {
    // Storage blocked: the key then lasts only for this request.
  }
}

/**
 * Places the order (SPEC §1, §6). One idempotency key per checkout attempt:
 * the same order sent again (a retry after a timeout or a 503) reuses it, so
 * the server returns the first order instead of making a second. A changed
 * cart, fulfillment or total is a new attempt with a new key.
 */
export function usePlaceOrder({ onRefused }: { onRefused: () => void }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { dispatch } = useCart();

  const mutation = useMutation<Order, unknown, { body: PlaceOrderRequest; key: string }>({
    mutationFn: ({ body, key }) => placeOrder(body, key),
    onSuccess: (order) => {
      queryClient.setQueryData(orderKeys.detail(order.id), order);
      void queryClient.invalidateQueries({ queryKey: orderKeys.all, exact: true });
      writeAttempt(null);
      // Replace the cart in history, so Back from the status page doesn't open an empty cart.
      navigate(`/orders/${order.id}`, { replace: true });
      dispatch({ type: 'clear' });
    },
    onError: (error) => {
      // The server refused the cart as it is: fetch a fresh quote so the lines show why.
      if (error instanceof ApiRequestError && (error.status === 409 || error.status === 422)) {
        onRefused();
      }
    },
  });

  function submit(body: PlaceOrderRequest) {
    if (mutation.isPending) return; // a second tap while the first is on its way
    const json = JSON.stringify(body);
    // Kept in sessionStorage, not in memory: if the response was lost, a retry after a
    // reload or a trip away from the cart still finds the order instead of placing another.
    let attempt = readAttempt();
    if (attempt?.body !== json) {
      attempt = { body: json, key: randomUuid() };
      writeAttempt(attempt);
    }
    mutation.mutate({ body, key: attempt.key });
  }

  return {
    submit,
    isPending: mutation.isPending,
    failure: mutation.isError ? describeFailure(mutation.error) : null,
    reset: mutation.reset,
  };
}
