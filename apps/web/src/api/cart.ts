/** The cart quote (SPEC §6, §7): server state, refetched as the cart changes. */
import { QuoteResponse, type Fulfillment, type QuoteRequest } from '@food/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useDebouncedValue } from '../lib/hooks';
import { apiPost } from './client';

export const cartKeys = {
  quote: (request: QuoteRequest | null) => ['cart-quote', request] as const,
};

/**
 * A quote, with the fulfillment it was priced for. The quote on screen can be
 * an older one while the next loads, so the fee row follows this, not the toggle.
 */
export type CartQuote = QuoteResponse & { fulfillment: Fulfillment };

/**
 * Prices the cart on the server. Quick changes (tapping + three times) are
 * debounced into one request, and the last quote stays on screen meanwhile.
 * Pass a stable (memoized) request, or null when the cart is empty.
 * `settling` is true while a change waits out the debounce, so the totals
 * on screen can show they're about to change before the request starts.
 */
export function useCartQuote(request: QuoteRequest | null) {
  const debounced = useDebouncedValue(request, 300);
  const query = useQuery({
    queryKey: cartKeys.quote(debounced),
    queryFn: async ({ signal }): Promise<CartQuote> => ({
      ...(await apiPost('/cart/quote', debounced, QuoteResponse, signal)),
      fulfillment: debounced!.fulfillment,
    }),
    enabled: debounced !== null,
    placeholderData: keepPreviousData,
    // Prices and availability can change while the cart is open (SPEC §7).
    staleTime: 0,
  });
  return { query, settling: debounced !== request };
}
