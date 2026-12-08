import * as RadixDialog from '@radix-ui/react-dialog';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { OverlayCloseContext } from './overlay';
import styles from './RouteOverlay.module.css';

/** --duration-exit, so history goes back once the closing animation has played. */
const EXIT_MS = 200;

/**
 * What focus returns to on close. An opener inside `[data-overlay-return-to]`
 * (the top bar's suggestion popover, which closes once focus leaves it) is
 * remembered with the id of the control to fall back to.
 */
interface Opener {
  element: HTMLElement;
  fallbackId: string | null;
}

function openerOf(focused: Element | null): Opener | null {
  if (!(focused instanceof HTMLElement) || focused === document.body) return null;
  const fallbackId =
    focused.closest('[data-overlay-return-to]')?.getAttribute('data-overlay-return-to') ?? null;
  return { element: focused, fallbackId };
}

/** The opener if it's still there, else its fallback, else the page's heading. */
function returnTarget(opener: Opener | null): HTMLElement | null {
  if (opener?.element.isConnected) return opener.element;
  const fallback = opener?.fallbackId ? document.getElementById(opener.fallbackId) : null;
  if (fallback) return fallback;
  const heading = document.querySelector<HTMLElement>('#main h1');
  if (heading) heading.tabIndex = -1;
  return heading;
}

interface RouteOverlayProps {
  /** 'modal': a large centered card (dish). 'drawer': from the right, 400px (cart). */
  variant: 'modal' | 'drawer';
  /** The dialog's name for screen readers, e.g. "Dish details". */
  label: string;
  /** History key of the screen underneath: focus goes back to the opener only on returning there. */
  backgroundKey: string;
  children: ReactNode;
}

/**
 * Shows a routed screen in a dialog over the page it was opened from (SPEC
 * §10). Radix gives it the focus trap, Escape, scroll lock and hides the
 * page from screen readers; focus goes to the screen's heading, and back to
 * the link that opened it on close. Escape, a click outside and the screen's
 * own Back button all close it the same way: the exit plays, then history
 * goes back, so browser Back and Forward keep working.
 */
export function RouteOverlay({ variant, label, backgroundKey, children }: RouteOverlayProps) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(true);
  const close = useCallback(() => setOpen(false), []);
  // Radix returns focus only to a Radix trigger; these open from plain links.
  const openerRef = useRef<Opener | null>(null);

  useEffect(() => {
    if (open) return;
    const timer = setTimeout(() => void navigate(-1), EXIT_MS);
    return () => clearTimeout(timer);
  }, [open, navigate]);

  return (
    <OverlayCloseContext.Provider value={close}>
      <RadixDialog.Root open={open} onOpenChange={(next) => (next ? undefined : close())}>
        <RadixDialog.Portal>
          <RadixDialog.Overlay className={styles.backdrop} />
          <RadixDialog.Content
            className={`${styles.content} ${styles[variant]}`}
            aria-describedby={undefined}
            data-overlay={variant}
            onOpenAutoFocus={(event) => {
              openerRef.current = openerOf(document.activeElement);
              // Like a page (SPEC §9): start at the screen's heading, once it has rendered.
              const heading = (event.currentTarget as HTMLElement).querySelector('h1');
              if (!heading) return;
              event.preventDefault();
              heading.tabIndex = -1;
              heading.focus({ preventScroll: true });
            }}
            onCloseAutoFocus={(event) => {
              // Left for another screen (Place order, a restaurant link) rather than closed or
              // gone Back from: AppShell moves focus to that screen's heading.
              const historyKey = (window.history.state as { key?: string } | null)?.key;
              if (open && historyKey !== backgroundKey) {
                event.preventDefault();
                return;
              }
              const target = returnTarget(openerRef.current);
              if (!target) return;
              event.preventDefault();
              target.focus({ preventScroll: true });
            }}
          >
            <RadixDialog.Title className="visually-hidden">{label}</RadixDialog.Title>
            {children}
          </RadixDialog.Content>
        </RadixDialog.Portal>
      </RadixDialog.Root>
    </OverlayCloseContext.Provider>
  );
}
