import { useEffect, useState } from 'react';
import { CloseIcon } from '../../ui/icons';
import { isCart } from './cart';
import { CART_STORAGE_KEY } from './useCart';
import styles from './CartResetNotice.module.css';

/** True when a cart is saved but this version can't read it. */
function hasUnreadableCart(): boolean {
  let raw: string | null;
  try {
    raw = localStorage.getItem(CART_STORAGE_KEY);
  } catch {
    return false; // storage blocked: no saved cart to lose
  }
  if (raw === null) return false;
  try {
    return !isCart(JSON.parse(raw));
  } catch {
    return true; // corrupted JSON
  }
}

/**
 * A cart saved by another app version (or edited by hand) is discarded on
 * load. Say so once instead of letting it vanish (SPEC §8.1).
 */
export function CartResetNotice() {
  const [shown, setShown] = useState(hasUnreadableCart);
  useEffect(() => {
    if (!hasUnreadableCart()) return;
    try {
      localStorage.removeItem(CART_STORAGE_KEY);
    } catch {
      // storage blocked: nothing to remove
    }
  }, []);

  // The live region stays mounted, so screen readers announce the text when it appears.
  return (
    <div className={shown ? styles.notice : undefined} role="status">
      {shown ? (
        <>
          <p>Your cart was reset after an app update.</p>
          <button
            type="button"
            className={styles.dismiss}
            aria-label="Dismiss"
            onClick={() => setShown(false)}
          >
            <CloseIcon size={16} />
          </button>
        </>
      ) : null}
    </div>
  );
}
