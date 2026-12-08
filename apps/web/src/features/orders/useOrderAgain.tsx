import type { Order } from '@food/shared';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../../ui/Button';
import { Dialog } from '../../ui/Dialog';
import type { NewLine } from '../cart/cart';
import { useCart } from '../cart/useCart';
import { useFulfillment } from '../cart/useFulfillment';
import styles from './useOrderAgain.module.css';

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
  const navigate = useNavigate();
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState(false);
  const keepButtonRef = useRef<HTMLButtonElement>(null);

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
    <Dialog
      open={asking}
      onOpenChange={setAsking}
      title="Replace your cart?"
      description={
        <>
          Your cart has items from <strong>{cart.restaurant?.name}</strong>. Ordering again will
          replace them.
        </>
      }
      alert
      variant="center"
      onOpenAutoFocus={(event) => {
        // The safe choice gets focus, so Enter doesn't clear the cart (D1).
        event.preventDefault();
        keepButtonRef.current?.focus();
      }}
    >
      <div className={styles.actions}>
        <Button block onClick={refill}>
          Replace cart
        </Button>
        <Button ref={keepButtonRef} variant="secondary" block onClick={() => setAsking(false)}>
          Keep current cart
        </Button>
      </div>
    </Dialog>
  );

  return {
    orderAgain,
    confirmDialog,
    error: failed
      ? "Couldn't save your cart on this device. Check that site storage is allowed."
      : null,
  };
}
