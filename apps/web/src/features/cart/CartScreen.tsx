import type { Fulfillment, QuoteLine, QuoteRequest, QuoteResponse } from '@food/shared';
import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useCartQuote } from '../../api/cart';
import { useCloseIfUnderneath } from '../../app/overlay';
import { useDocumentTitle } from '../../lib/hooks';
import { ButtonLink } from '../../ui/ButtonLink';
import { BagIcon, ChevronRightIcon } from '../../ui/icons';
import { StatusPanel } from '../../ui/StatusPanel';
import { ScreenHeader } from '../catalog/ScreenHeader';
import { cartReducer, itemCount, lineKey, type Cart } from './cart';
import { CartProblems } from './CartProblems';
import { CartTotals } from './CartTotals';
import { CheckoutOptions } from './CheckoutOptions';
import { PlaceOrder } from './PlaceOrder';
import { useFulfillment } from './useFulfillment';
import { CartLineItem } from './CartLineItem';
import { useCart } from './useCart';
import styles from './CartScreen.module.css';

/** What the server needs to price the cart: dishes and choices, never prices. */
function quoteRequest(cart: Cart, fulfillment: Fulfillment): QuoteRequest | null {
  if (!cart.restaurant || cart.lines.length === 0) return null;
  return {
    restaurantId: cart.restaurant.id,
    fulfillment,
    items: cart.lines.map(({ dishId, sizeId, optionIds, quantity }) => ({
      dishId,
      sizeId,
      optionIds,
      quantity,
    })),
  };
}

/** The saved choice, unless the restaurant doesn't offer it and offers the other. */
function availableFulfillment(
  saved: Fulfillment,
  offers: QuoteResponse['restaurant'] | null,
): Fulfillment {
  if (!offers) return saved;
  const offered = { delivery: offers.offersDelivery, pickup: offers.offersPickup };
  const other: Fulfillment = saved === 'delivery' ? 'pickup' : 'delivery';
  return !offered[saved] && offered[other] ? other : saved;
}

/**
 * The cart and checkout. Lines render at once from the snapshot saved when
 * each dish was added; the totals come from the server's quote (SPEC §1, §8).
 */
export function CartScreen() {
  useDocumentTitle('Cart');
  const { cart, dispatch } = useCart();
  // In the desktop drawer over this restaurant's menu, its link just closes the drawer.
  const closeIfUnderneath = useCloseIfUnderneath(`/restaurants/${cart.restaurant?.id}`);
  const [announcement, setAnnouncement] = useState('');
  const titleRef = useRef<HTMLHeadingElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const count = itemCount(cart);
  const [savedFulfillment, setFulfillment] = useFulfillment();
  // What the restaurant offers, from the last quote. A choice saved at another
  // restaurant may not be offered here: use the one that is, and say so
  // (SPEC §8.1). The saved choice is kept for restaurants that do offer it.
  const [offers, setOffers] = useState<QuoteResponse['restaurant'] | null>(null);
  const offersHere = offers && offers.id === cart.restaurant?.id ? offers : null;
  const fulfillment = availableFulfillment(savedFulfillment, offersHere);
  const switchedNotice =
    offersHere && fulfillment !== savedFulfillment
      ? fulfillment === 'delivery'
        ? `${offersHere.name} doesn't offer pickup, so we switched to Delivery.`
        : `${offersHere.name} doesn't deliver, so we switched to Pick up.`
      : null;
  const request = useMemo(() => quoteRequest(cart, fulfillment), [cart, fulfillment]);
  const { query: quote, settling } = useCartQuote(request);
  const quotedOffers = quote.data?.restaurant;
  if (quotedOffers && quotedOffers !== offers) setOffers(quotedOffers);

  // Matched by dish and choices, so a quote for an older version of the cart
  // (still on screen while the next one loads) lands on the right lines.
  const quotedLines = useMemo(
    () =>
      new Map<string, QuoteLine>(
        (quote.data?.lines ?? []).map((l) => [lineKey(l.dishId, l.sizeId, l.optionIds), l]),
      ),
    [quote.data],
  );

  function setQuantity(key: string, name: string, quantity: number) {
    const action = { type: 'setQuantity', key, quantity } as const;
    const next = cartReducer(cart, action);
    dispatch(action);
    // One message with context, rather than a bare number from each stepper.
    const items = itemCount(next);
    setAnnouncement(
      `${name}, ${quantity}. ${items} ${items === 1 ? 'item' : 'items'} in your cart`,
    );
  }

  function remove(key: string, name: string) {
    const last = cart.lines.length === 1;
    dispatch({ type: 'remove', key });
    setAnnouncement(last ? `Removed ${name}. Your cart is empty.` : `Removed ${name}`);
    // The removed button's focus would fall back to the page; keep it nearby.
    (last ? titleRef : headingRef).current?.focus();
  }

  return (
    <div className={styles.screen}>
      <ScreenHeader
        title={
          <h1 ref={titleRef} tabIndex={-1} className={styles.title}>
            Your cart
          </h1>
        }
      />
      {cart.restaurant === null ? (
        <StatusPanel
          icon={<BagIcon size={28} />}
          title="Your cart is empty"
          actions={<ButtonLink to="/">Browse restaurants</ButtonLink>}
        >
          Add something tasty and it will show up here.
        </StatusPanel>
      ) : (
        <div className={styles.content}>
          <CartProblems quote={quote.data} />
          <section aria-labelledby="cart-order-heading">
            <div className={styles.orderHeader}>
              <h2
                id="cart-order-heading"
                ref={headingRef}
                tabIndex={-1}
                className={styles.orderTitle}
              >
                Your order<span className={styles.separator}> · </span>
                <span className={styles.count}>
                  {count} {count === 1 ? 'item' : 'items'}
                </span>
              </h2>
              <Link
                to={`/restaurants/${cart.restaurant.id}`}
                className={styles.restaurant}
                onClick={closeIfUnderneath}
              >
                {cart.restaurant.name}
                <ChevronRightIcon size={16} />
              </Link>
            </div>
            <ul className={styles.lines}>
              {cart.lines.map((line) => (
                <CartLineItem
                  key={line.key}
                  line={line}
                  quoted={quotedLines.get(line.key)}
                  onQuantityChange={(quantity) =>
                    setQuantity(line.key, line.snapshot.name, quantity)
                  }
                  onRemove={() => remove(line.key, line.snapshot.name)}
                />
              ))}
            </ul>
          </section>
          <CheckoutOptions
            fulfillment={fulfillment}
            onFulfillmentChange={setFulfillment}
            notice={switchedNotice}
            restaurant={quote.data?.restaurant}
            restaurantName={cart.restaurant.name}
          />
          <CartTotals
            quote={quote.data}
            updating={settling || quote.isFetching}
            failed={quote.isError}
            onRetry={() => void quote.refetch()}
          />
          <PlaceOrder
            request={request}
            fulfillment={fulfillment}
            quote={quote.data}
            updating={settling || quote.isFetching}
            onRefused={() => void quote.refetch()}
          />
        </div>
      )}
      <p className="visually-hidden" role="status">
        {announcement}
      </p>
    </div>
  );
}
