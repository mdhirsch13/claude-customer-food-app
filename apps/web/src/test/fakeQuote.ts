/**
 * A stand-in for POST /api/cart/quote in component tests: prices each line
 * from `prices` (cents by dish id), the way the server would.
 */
import type { LineProblem, QuoteRequest, QuoteResponse } from '@food/shared';

interface FakeQuoteOptions {
  prices: Record<string, number>;
  deliveryFeeCents?: number;
  /** Lines (by dish id) the server says can't be ordered. */
  problems?: Record<string, LineProblem>;
  isOpen?: boolean;
  offersPickup?: boolean;
}

export function fakeQuote(request: QuoteRequest, options: FakeQuoteOptions): QuoteResponse {
  const { prices, deliveryFeeCents = 299, problems = {}, isOpen = true } = options;
  const lines = request.items.map((item) => {
    const problem = problems[item.dishId] ?? null;
    const unitPriceCents = prices[item.dishId] ?? 0;
    return {
      ...item,
      name: item.dishId,
      sizeLabel: null,
      optionNames: [],
      imageUrl: null,
      unitPriceCents,
      lineTotalCents: problem ? 0 : unitPriceCents * item.quantity,
      problem,
    };
  });
  const subtotalCents = lines.reduce((sum, l) => sum + l.lineTotalCents, 0);
  const fee = request.fulfillment === 'delivery' && subtotalCents > 0 ? deliveryFeeCents : 0;
  const quoteProblems: QuoteResponse['problems'] = lines.flatMap((line, lineIndex) =>
    line.problem
      ? [{ code: 'ITEM_SOLD_OUT' as const, message: `${line.name} is sold out.`, lineIndex }]
      : [],
  );
  if (!isOpen) {
    quoteProblems.unshift({
      code: 'RESTAURANT_CLOSED',
      message: 'Pansi is closed. It opens again at 5:00 PM.',
      lineIndex: null,
    });
  }
  return {
    lines,
    subtotalCents,
    deliveryFeeCents: fee,
    totalCents: subtotalCents + fee,
    restaurant: {
      id: request.restaurantId,
      name: 'Pansi',
      isOpen,
      opensAt: isOpen ? null : '5:00 PM',
      offersDelivery: true,
      offersPickup: options.offersPickup ?? true,
    },
    canPlaceOrder: quoteProblems.length === 0,
    problems: quoteProblems,
  };
}

/** Mocks fetch so every quote request is answered by fakeQuote. */
export function quoteFetch(options: FakeQuoteOptions) {
  return async (_input: RequestInfo | URL, init?: RequestInit) =>
    Response.json(fakeQuote(JSON.parse(String(init?.body)) as QuoteRequest, options));
}
