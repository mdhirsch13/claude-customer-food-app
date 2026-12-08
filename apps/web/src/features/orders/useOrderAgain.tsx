import type { Order } from '@food/shared';
import { useState } from 'react';
import { useOverlayNavigate } from '../../app/overlay';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import type { NewLine } from '../cart/cart';
import { useCart } from '../cart/useCart';
import { useFulfillment } from '../cart/useFulfillment';

/**
 * The order's items as cart lines. The prices are the ones paid then: the
 * cart's quote shows today's, and flags anything no longer on the menu.
 */
export function orderLines(order: Order): NewLine[] {
  return order.items.map((item) => ({
    dishId: item.dishId,
    sizeId: item.sizeId,
    optionIds: item.optionIds,
    quantity: item.quantity,
    snapshot: {
      name: item.name,
      imageUrl: null,
      sizeLabel: item.sizeLabel,
      optionNames: item.optionNames,
      unitPriceCents: item.unitPriceCents,
    },
  }));
}

/**
 * Order again (SPEC §8.1): fills the cart with a past order's items and opens
 * it. A cart that already has items is replaced only after the customer agrees,
 * as with D1. Render `confirmDialog` next to the button that calls `orderAgain`.
 */
export function useOrderAgain(order: Order) {
  const { cart, dispatch } = useCart();
  const [, setFulfillment] = useFulfillment();
  // On desktop the cart opens as a drawer over Orders (SPEC §10).
  const navigate = useOverlayNavigate();
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState(false);

  function refill() {
    setAsking(false);
    const saved = dispatch({
      type: 'refill',
      restaurant: { id: order.restaurant.id, name: order.restaurant.name },
      lines: orderLines(order),
    });
    setFailed(!saved);
    if (!saved) return;
    // Received the same way too; the cart switches to Delivery if pickup is no longer offered.
    setFulfillment(order.fulfillment);
    navigate('/cart');
  }

  function orderAgain() {
    if (cart.lines.length > 0) setAsking(true);
    else refill();
  }

  const confirmDialog = (
    <ConfirmDialog
      open={asking}
      onOpenChange={setAsking}
      title="Replace your cart?"
      description={
        <>
          Your cart has items from <strong>{cart.restaurant?.name}</strong>. Ordering again will
          replace them.
        </>
      }
      keepLabel="Keep current cart"
      confirmLabel="Replace cart"
      onConfirm={refill}
    />
  );

  return {
    orderAgain,
    confirmDialog,
    error: failed
      ? "Couldn't save your cart on this device. Check that site storage is allowed."
      : null,
  };
}
