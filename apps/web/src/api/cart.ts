/** The cart quote (SPEC §6, §7): server state, refetched as the cart changes. */
import { QuoteResponse, type QuoteRequest } from '@food/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useDebouncedValue } from '../lib/hooks';
import { apiPost } from './client';

export const cartKeys = {
  quote: (request: QuoteRequest | null) => ['cart-quote', request] as const,
};

/**
 * Prices the cart on the server. Quick changes (tapping + three times) are
 * debounced into one request, and the last quote stays on screen meanwhile.
 * Pass a stable (memoized) request, or null when the cart is empty.
 */
export function useCartQuote(request: QuoteRequest | null) {
  const debounced = useDebouncedValue(request, 300);
  return useQuery({
    queryKey: cartKeys.quote(debounced),
    queryFn: ({ signal }) => apiPost('/cart/quote', debounced, QuoteResponse, signal),
    enabled: debounced !== null,
    placeholderData: keepPreviousData,
    // Prices and availability can change while the cart is open (SPEC §7).
    staleTime: 0,
  });
}
