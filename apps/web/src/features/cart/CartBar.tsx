import { formatCents } from '@food/shared';
import { Link, useMatches } from 'react-router';
import { useOverlayLink } from '../../app/overlay';
import { BagIcon, ChevronRightIcon } from '../../ui/icons';
import { estimatedSubtotalCents, itemCount } from './cart';
import { useCartFeedback } from './cartFeedback';
import { useCart } from './useCart';
import styles from './CartBar.module.css';

/** Routes opt in with `handle: { cartBar: true }`: the browse screens (SPEC §4). */
function useRouteShowsCartBar(): boolean {
  return useMatches().some((match) => (match.handle as { cartBar?: boolean } | undefined)?.cartBar);
}

/**
 * A slim bar pinned to the bottom of browse screens while the cart has items
 * (SPEC §1), so checkout is always one tap away. It makes way for the cart
 * sheet after an add, which then settles back into it.
 */
export function CartBar() {
  const { cart } = useCart();
  const sheetOpen = useCartFeedback() !== null;
  const showOnRoute = useRouteShowsCartBar();
  const count = itemCount(cart);
  const overlayLink = useOverlayLink();
  if (!showOnRoute || count === 0 || sheetOpen) return null;

  const summary = `${count} ${count === 1 ? 'item' : 'items'} · ${formatCents(estimatedSubtotalCents(cart))}`;
  return (
    <div className={styles.dock}>
      <Link to="/cart" className={styles.bar} {...overlayLink}>
        <BagIcon size={20} />
        <span className={styles.summary}>{summary}</span>
        <span className={styles.action}>
          View cart
          <ChevronRightIcon size={18} />
        </span>
      </Link>
    </div>
  );
}
