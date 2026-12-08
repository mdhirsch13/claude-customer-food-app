/**
 * Order status, derived from the time since the order was placed (SPEC §1).
 * There is no kitchen and no background job: each read works out where the
 * order is now, so the same inputs always give the same answer.
 */
import type { Fulfillment, OrderStatus, TimelineStep } from '@food/shared';

/** A compressed demo timeline: a step every 30s, finished in 90s. */
export const STEP_MS = 30_000;

const STEPS: Record<Fulfillment, OrderStatus[]> = {
  delivery: ['confirmed', 'preparing', 'on_the_way', 'delivered'],
  pickup: ['confirmed', 'preparing', 'ready_for_pickup', 'picked_up'],
};

export interface OrderProgress {
  status: OrderStatus;
  timeline: TimelineStep[];
  estimatedReadyAt: string;
  isActive: boolean;
}

export function orderProgress(
  order: {
    placedAt: string;
    fulfillment: Fulfillment;
    /**
     * The step at which the restaurant cancels instead (Demo Mode), or null.
     * Only a later step can cancel: `confirmed`, or a step this fulfillment
     * doesn't have, never does, since the order was already accepted.
     */
    cancelAtStep: OrderStatus | null;
  },
  now: Date,
): OrderProgress {
  const placed = Date.parse(order.placedAt);
  const steps = STEPS[order.fulfillment];
  const stepAt = (index: number) => new Date(placed + index * STEP_MS).toISOString();
  const reached = (index: number) => now.getTime() >= placed + index * STEP_MS;
  const estimatedReadyAt = stepAt(steps.length - 1);

  const cancelIndex = order.cancelAtStep ? steps.indexOf(order.cancelAtStep) : -1;
  if (cancelIndex > 0 && reached(cancelIndex)) {
    const timeline: TimelineStep[] = steps
      .slice(0, cancelIndex)
      .map((status, index) => ({ status, at: stepAt(index), done: true }));
    const cancelledAt = stepAt(cancelIndex);
    timeline.push({ status: 'cancelled', at: cancelledAt, done: true });
    // Nothing is coming, so the ETA is when it was cancelled, never a time still ahead.
    return { status: 'cancelled', timeline, estimatedReadyAt: cancelledAt, isActive: false };
  }

  const timeline = steps.map((status, index) =>
    reached(index) ? { status, at: stepAt(index), done: true } : { status, at: null, done: false },
  );
  const current = timeline.filter((step) => step.done).length - 1;
  return {
    // An order is always at least confirmed, even if the clock reads earlier.
    status: steps[Math.max(current, 0)]!,
    timeline,
    estimatedReadyAt,
    isActive: current < steps.length - 1,
  };
}
