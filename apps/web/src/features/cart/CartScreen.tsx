import { formatCents } from '@food/shared';
import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { useDocumentTitle } from '../../lib/hooks';
import { ButtonLink } from '../../ui/ButtonLink';
import { BagIcon, ChevronRightIcon } from '../../ui/icons';
import { StatusPanel } from '../../ui/StatusPanel';
import { ScreenHeader } from '../catalog/ScreenHeader';
import { cartReducer, estimatedSubtotalCents, itemCount } from './cart';
import { CartLineItem } from './CartLineItem';
import { useCart } from './useCart';
import styles from './CartScreen.module.css';

/**
 * The cart's lines, from the snapshot saved when each dish was added, so the
 * screen renders instantly. The subtotal is an estimate: the server prices
 * the order (SPEC §1).
 */
export function CartScreen() {
  useDocumentTitle('Cart');
  const { cart, dispatch } = useCart();
  const [announcement, setAnnouncement] = useState('');
  const titleRef = useRef<HTMLHeadingElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const count = itemCount(cart);

  function setQuantity(key: string, name: string, quantity: number) {
    const action = { type: 'setQuantity', key, quantity } as const;
    const next = cartReducer(cart, action);
    dispatch(action);
    // One message with context, rather than a bare number from each stepper.
    setAnnouncement(`${name}, ${quantity}. Subtotal ${formatCents(estimatedSubtotalCents(next))}`);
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
          <section aria-labelledby="cart-order-heading">
            <div className={styles.orderHeader}>
              <h2
                id="cart-order-heading"
                ref={headingRef}
                tabIndex={-1}
                className={styles.orderTitle}
              >
                Your order · {count} {count === 1 ? 'item' : 'items'}
              </h2>
              <Link to={`/restaurants/${cart.restaurant.id}`} className={styles.restaurant}>
                {cart.restaurant.name}
                <ChevronRightIcon size={16} />
              </Link>
            </div>
            <ul className={styles.lines}>
              {cart.lines.map((line) => (
                <CartLineItem
                  key={line.key}
                  line={line}
                  onQuantityChange={(quantity) =>
                    setQuantity(line.key, line.snapshot.name, quantity)
                  }
                  onRemove={() => remove(line.key, line.snapshot.name)}
                />
              ))}
            </ul>
          </section>
          <div className={styles.subtotal}>
            <p className={styles.subtotalRow}>
              <span>Subtotal (estimated)</span>
              <span>{formatCents(estimatedSubtotalCents(cart))}</span>
            </p>
            <p className={styles.note}>Prices and delivery fee are confirmed at checkout.</p>
          </div>
        </div>
      )}
      <p className="visually-hidden" role="status">
        {announcement}
      </p>
    </div>
  );
}
