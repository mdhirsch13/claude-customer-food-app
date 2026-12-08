import type { Order, PlaceOrderRequest } from '@food/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { ApiRequestError } from '../../api/client';
import { orderKeys, placeOrder } from '../../api/orders';
import { randomUuid } from '../../lib/uuid';
import { useCart } from './useCart';

/** What went wrong, in words for the customer, and whether trying again can help. */
export interface PlaceOrderFailure {
  message: string;
  /**
   * The retry button's words, or null when retrying can't help. A retry sends
   * the same key: the order may exist, and the key finds it instead of placing another.
   */
  retry: string | null;
  /** The order may exist: the main button checks for it rather than offering to place it. */
  unsure?: boolean;
}

function describeFailure(error: unknown): PlaceOrderFailure {
  if (error instanceof ApiRequestError) {
    if (error.code === 'NETWORK') {
      return { message: "You're offline. Your cart is saved.", retry: 'Try again' };
    }
    // The order may have been placed: Check again sends the same key, which finds it if so.
    if (error.code === 'TIMEOUT') {
      return {
        message: "We're not sure your order went through.",
        retry: 'Check again',
        unsure: true,
      };
    }
    if (error.code === 'PRICE_CHANGED') {
      return {
        message:
          'Prices changed since you opened your cart. Check the new total, then place your order.',
        retry: null,
      };
    }
    // 409 and 422 explain the cart's problem; the quote shows it on the lines.
    if (error.status === 409 || error.status === 422) {
      return { message: error.message, retry: null };
    }
  }
  return {
    message: "We couldn't place your order. Nothing was charged.",
    retry: 'Try again',
  };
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
  // Empty the cart once the cart screen has gone, not on success: emptied before the status
  // page is up (its code may still be loading), the cart, or the desktop drawer, showed
  // "Your cart is empty" for a moment. Already gone (left while the order was on its way):
  // empty it at once.
  const mounted = useRef(false);
  const placed = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (placed.current) dispatch({ type: 'clear' });
    };
  }, [dispatch]);

  const mutation = useMutation<Order, unknown, { body: PlaceOrderRequest; key: string }>({
    mutationFn: ({ body, key }) => placeOrder(body, key),
    // Send even when the device looks offline: a paused order would spin with no answer,
    // then be placed unseen once the connection returns. A failed send says "You're offline".
    networkMode: 'always',
    onSuccess: (order) => {
      queryClient.setQueryData(orderKeys.detail(order.id), order);
      void queryClient.invalidateQueries({ queryKey: orderKeys.all, exact: true });
      writeAttempt(null);
      if (mounted.current) placed.current = true;
      else dispatch({ type: 'clear' });
      // Replace the cart in history, so Back from the status page doesn't open an empty cart.
      navigate(`/orders/${order.id}`, { replace: true });
    },
    onError: (error) => {
      // The key already placed a different order (a client bug): a new key lets the next tap work.
      if (error instanceof ApiRequestError && error.code === 'IDEMPOTENCY_KEY_REUSED') {
        writeAttempt(null);
      }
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
