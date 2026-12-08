/** Orders (SPEC §6, §7): server state, scoped to this browser's client id. */
import {
  CLIENT_ID_HEADER,
  IDEMPOTENCY_KEY_HEADER,
  OrderResponse,
  OrdersResponse,
  type Order,
  type PlaceOrderRequest,
} from '@food/shared';
import { queryOptions } from '@tanstack/react-query';
import { getClientId } from '../lib/clientId';
import { readDemoSettings } from '../lib/demoMode';
import { apiGet, apiPost } from './client';

/** How often an active order's status page asks for news (SPEC §7). */
export const ORDER_POLL_MS = 5000;

/**
 * How long Place order waits before saying it isn't sure (SPEC §8.1). Longer
 * than the slowest Demo Mode delay, so "Slow network" alone never times out.
 */
export const PLACE_ORDER_TIMEOUT_MS = 8000;

export const orderKeys = {
  all: ['orders'] as const,
  detail: (id: string) => ['orders', id] as const,
};

const clientHeaders = () => ({ [CLIENT_ID_HEADER]: getClientId() });

/** Keys whose first response Demo Mode's `timeout` already dropped. */
const droppedKeys = new Set<string>();

/**
 * Demo Mode's `timeout` (SPEC §8.1) drops the response to the first send of
 * each attempt only, so Check again, which sends the same key, gets its answer
 * and finds the order that was placed.
 */
function dropsResponse(idempotencyKey: string): boolean {
  if (readDemoSettings().scenario !== 'timeout' || droppedKeys.has(idempotencyKey)) return false;
  droppedKeys.add(idempotencyKey);
  return true;
}

/**
 * Sends the order. Pass the same key to retry an attempt: the server then
 * returns the order it already placed instead of placing a second one.
 */
export async function placeOrder(body: PlaceOrderRequest, idempotencyKey: string): Promise<Order> {
  const { order } = await apiPost(
    '/orders',
    body,
    OrderResponse,
    undefined,
    { ...clientHeaders(), [IDEMPOTENCY_KEY_HEADER]: idempotencyKey },
    { ms: PLACE_ORDER_TIMEOUT_MS, dropResponse: dropsResponse(idempotencyKey) },
  );
  return order;
}

/**
 * One order. While it is active the query polls, and stops once it is
 * delivered, picked up or cancelled. TanStack Query pauses polling while the
 * tab is hidden.
 */
export const orderQuery = (id: string) =>
  queryOptions({
    queryKey: orderKeys.detail(id),
    queryFn: async ({ signal }) =>
      (await apiGet(`/orders/${encodeURIComponent(id)}`, OrderResponse, signal, clientHeaders()))
        .order,
    staleTime: 0,
    refetchInterval: (query) => (query.state.data?.isActive ? ORDER_POLL_MS : false),
  });

/**
 * This browser's orders, newest first. Polls while any of them is active, so
 * status pills move along without a reload.
 */
export const ordersQuery = () =>
  queryOptions({
    queryKey: orderKeys.all,
    queryFn: async ({ signal }) =>
      (await apiGet('/orders', OrdersResponse, signal, clientHeaders())).orders,
    staleTime: 0,
    refetchInterval: (query) =>
      query.state.data?.some((order) => order.isActive) ? ORDER_POLL_MS : false,
  });
