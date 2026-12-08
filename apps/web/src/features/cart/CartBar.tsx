import { formatCents } from '@food/shared';
import { useState } from 'react';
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
 * Whether the bar is appearing as part of a page change (a view transition),
 * decided once when it mounts. A CSS rule keyed on the transition would stop
 * matching when it ends, and the animation it held back would then restart.
 */
function mountedDuringViewTransition(): boolean {
  try {
    return document.documentElement.matches(':active-view-transition');
  } catch {
    // Browsers that don't know the selector throw; they don't play transitions either.
    return false;
  }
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
  if (!showOnRoute || count === 0 || sheetOpen) return null;

  const summary = `${count} ${count === 1 ? 'item' : 'items'} · ${formatCents(estimatedSubtotalCents(cart))}`;
  return <CartDock summary={summary} />;
}

/** Its own component, so it mounts (and checks for a page change) each time the bar appears. */
function CartDock({ summary }: { summary: string }) {
  const [steady] = useState(mountedDuringViewTransition);
  const overlayLink = useOverlayLink();
  return (
    <div className={steady ? `${styles.dock} ${styles.steady}` : styles.dock}>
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
