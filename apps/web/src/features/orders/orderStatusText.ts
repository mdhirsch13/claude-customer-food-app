import type { Order, OrderStatus } from '@food/shared';
import { formatAt, formatTime } from '../../lib/time';

/** Tracker step names (SPEC §1). */
export const STEP_LABELS: Record<OrderStatus, string> = {
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  on_the_way: 'On the way',
  ready_for_pickup: 'Ready for pickup',
  delivered: 'Delivered',
  picked_up: 'Picked up',
  cancelled: 'Cancelled',
};

/** The headline for where the order is now. */
export const STATUS_HEADLINES: Record<OrderStatus, string> = {
  confirmed: 'Order placed',
  preparing: 'Preparing your order',
  on_the_way: 'On the way',
  ready_for_pickup: 'Ready for pickup',
  delivered: 'Delivered',
  picked_up: 'Picked up',
  cancelled: 'Order cancelled',
};

/** One line under the headline: when it arrives, or what happened. */
export function statusDetail(order: Order): string {
  const eta = formatTime(order.estimatedReadyAt);
  switch (order.status) {
    case 'cancelled':
      return `${order.restaurant.name} cancelled your order. You haven't been charged.`;
    case 'delivered':
      return `Delivered ${formatAt(order.estimatedReadyAt)}. Enjoy your meal!`;
    case 'picked_up':
      return `Picked up ${formatAt(order.estimatedReadyAt)}. Enjoy your meal!`;
    case 'ready_for_pickup':
      return `Ready at ${order.restaurant.name}. Pay when you pick it up.`;
    default:
      return order.fulfillment === 'delivery' ? `Arriving around ${eta}` : `Ready around ${eta}`;
  }
}
