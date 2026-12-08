import { formatCents } from '@food/shared';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { useOverlayLink } from '../../app/overlay';
import { ButtonLink } from '../../ui/ButtonLink';
import { FoodImage } from '../../ui/FoodImage';
import { CloseIcon } from '../../ui/icons';
import { estimatedSubtotalCents, itemCount } from './cart';
import {
  clearCartFeedback,
  dismissCartFeedback,
  useCartFeedback,
  type CartFeedback,
} from './cartFeedback';
import { useCart } from './useCart';
import styles from './CartSheet.module.css';

/** How long a successful add stays up before the sheet slides away. */
export const SHEET_MS = 4000;

const TITLES = { added: 'Added to cart', limited: 'Added up to the limit', failed: "Couldn't add" };

/**
 * The live-region text for an add. Every other add gets a trailing no-break
 * space, so the same message twice in a row (e.g. at the quantity limit) still
 * changes the region and is announced again.
 */
function announcement({ id, message }: CartFeedback): string {
  return id % 2 ? message : `${message}\u00a0`;
}

/**
 * Slides up from the bottom after an add (SPEC §1), so the customer sees it
 * worked without leaving the screen. It doesn't take focus. Successes slide
 * away after a few seconds, unless the pointer or focus is on the sheet;
 * a failure stays until it's dismissed.
 */
/** `hidden`: the cart itself is open over the page (the desktop drawer), so the sheet has done its job. */
export function CartSheet({ hidden = false }: { hidden?: boolean }) {
  const feedback = useCartFeedback();
  const { cart } = useCart();
  const { pathname } = useLocation();
  // Which sheet the pointer or focus is on; a new add starts unheld.
  const [heldId, setHeldId] = useState<number | null>(null);
  // Leaving the screen (e.g. View cart) unmounts the sheet before pointerleave
  // or blur can fire, so release the hold on unmount too.
  const releaseHoldOnUnmount = useCallback(() => () => setHeldId(null), []);
  const count = itemCount(cart);
  // On desktop, View cart opens the cart drawer over this screen (SPEC §10).
  const cartLink = useOverlayLink();

  const id = feedback?.id;
  // The sheet doesn't take focus, so whatever has it when the sheet opens
  // (the "+" or Add to cart button) is where focus goes back on close (SPEC §9).
  const returnFocusRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (id === undefined) return;
    const focused = document.activeElement;
    returnFocusRef.current = focused instanceof HTMLElement ? focused : null;
  }, [id]);
  const held = id !== undefined && heldId === id;
  const autoHide = feedback !== null && feedback.status !== 'failed' && !held;
  useEffect(() => {
    if (!autoHide || id === undefined) return;
    const timer = setTimeout(() => dismissCartFeedback(id), SHEET_MS);
    return () => clearTimeout(timer);
  }, [autoHide, id]);

  // The sheet is about the screen the add happened on; a failure shouldn't
  // follow the customer to the next one and hide its cart bar.
  useEffect(() => clearCartFeedback(), [pathname]);
  useEffect(() => {
    if (hidden) clearCartFeedback();
  }, [hidden]);

  const visible = feedback !== null && pathname !== '/cart' && !hidden;

  /** Closes from inside the sheet, so focus would otherwise fall to <body>. */
  function close(sheetId: number) {
    const target = returnFocusRef.current;
    dismissCartFeedback(sheetId);
    if (target?.isConnected && target !== document.body) {
      target.focus();
      return;
    }
    // The trigger is gone (e.g. the second-restaurant dialog): start at the screen's heading.
    const heading = document.querySelector<HTMLElement>('main h1');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus();
    }
  }

  return (
    <>
      {/* Mounted all the time, so screen readers announce each new message. */}
      <p className="visually-hidden" role="status">
        {feedback && feedback.status !== 'failed' ? announcement(feedback) : ''}
      </p>
      <p className="visually-hidden" role="alert">
        {feedback?.status === 'failed' ? announcement(feedback) : ''}
      </p>
      {visible ? (
        <section
          key={feedback.id}
          ref={releaseHoldOnUnmount}
          className={styles.sheet}
          aria-label="Cart"
          onPointerEnter={() => setHeldId(feedback.id)}
          onPointerLeave={() => setHeldId(null)}
          onFocus={() => setHeldId(feedback.id)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setHeldId(null);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') close(feedback.id);
          }}
        >
          <div className={styles.row}>
            {feedback.item ? (
              <FoodImage
                src={feedback.item.imageUrl}
                alt=""
                hint={feedback.item.name}
                className={styles.image}
                sizes="56px"
              />
            ) : null}
            <div className={styles.text}>
              <p className={styles.title}>
                {TITLES[feedback.status]}
                {feedback.item ? <span className={styles.name}>{feedback.item.name}</span> : null}
              </p>
              <p className={feedback.status === 'added' ? styles.summary : styles.problem}>
                {feedback.status === 'added'
                  ? `${count} ${count === 1 ? 'item' : 'items'} · ${formatCents(estimatedSubtotalCents(cart))}`
                  : feedback.message}
              </p>
            </div>
            <button
              type="button"
              className={styles.close}
              aria-label="Close"
              onClick={() => close(feedback.id)}
            >
              <CloseIcon size={18} />
            </button>
          </div>
          {count > 0 ? (
            <ButtonLink to="/cart" className={styles.viewCart} {...cartLink}>
              View cart
            </ButtonLink>
          ) : null}
        </section>
      ) : null}
    </>
  );
}
