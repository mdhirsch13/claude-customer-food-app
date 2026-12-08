/**
 * Desktop overlays (SPEC §10). From 1024px, a dish opened from the app shows
 * as a large modal over the screen it was opened from, and the cart as a
 * drawer from the right, each still with its own URL. The link records the
 * screen underneath in its history state; the app shell keeps that screen
 * on display and shows the new one over it. A deep link, a reload or a
 * phone opens the same URL as an ordinary page.
 */
import { createContext, useContext, type MouseEvent } from 'react';
import { useLocation, useNavigate, type Location } from 'react-router';
import { useMediaQuery } from '../lib/hooks';

export const DESKTOP_QUERY = '(min-width: 1024px)';

interface OverlayState {
  overlay?: { background: Location };
}

/** The screen an overlay was opened over, if this location is one. */
export function overlayBackground(location: Location): Location | null {
  return (location.state as OverlayState | null)?.overlay?.background ?? null;
}

/** Link or navigate() options that open a screen over `location` on desktop, or as a page on phones. */
function overlayOptions(location: Location, desktop: boolean, extraState?: object) {
  if (!desktop) return { state: extraState };
  const background = overlayBackground(location) ?? location;
  return {
    state: { ...extraState, overlay: { background } },
    // The page underneath keeps its scroll position.
    preventScrollReset: true,
    // The modal has its own entrance; the card-to-page View Transition is for pages.
    viewTransition: false,
  };
}

/**
 * Props for a Link whose screen opens over this one on desktop. Inside an
 * overlay the screen underneath stays the same, so a dish's "View cart"
 * opens the drawer over the page, not over the dish. On phones it adds only
 * `extraState`, and the link opens a page as before.
 */
export function useOverlayLink(extraState?: object) {
  return overlayOptions(useLocation(), useMediaQuery(DESKTOP_QUERY), extraState);
}

/** navigate() for a screen that opens over this one on desktop, like `useOverlayLink` (quick add's details, Order again's cart). */
export function useOverlayNavigate() {
  const navigate = useNavigate();
  const location = useLocation();
  const desktop = useMediaQuery(DESKTOP_QUERY);
  return (to: string, extraState?: object) =>
    navigate(to, overlayOptions(location, desktop, extraState));
}

/** Closes the overlay this screen is shown in (with its exit animation); null on a page. */
export const OverlayCloseContext = createContext<(() => void) | null>(null);

export const useCloseOverlay = () => useContext(OverlayCloseContext);

/**
 * onClick for a link inside an overlay (the dish's restaurant, the cart's
 * restaurant). When it points at the screen already underneath, it closes
 * the overlay instead of opening that screen a second time. A modified click
 * (new tab) still follows the link.
 */
export function useCloseIfUnderneath(to: string) {
  const close = useCloseOverlay();
  const background = overlayBackground(useLocation());
  if (!close || background?.pathname !== to) return undefined;
  return (event: MouseEvent) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    close();
  };
}
