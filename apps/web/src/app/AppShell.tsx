import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ScrollRestoration,
  UNSAFE_LocationContext as LocationContext,
  useLocation,
  useNavigationType,
  useOutlet,
  type Location,
} from 'react-router';
import { CartBar } from '../features/cart/CartBar';
import { CartResetNotice } from '../features/cart/CartResetNotice';
import { CartSheet } from '../features/cart/CartSheet';
import { DemoModeSheet } from '../features/demo/DemoModeSheet';
import { DemoPill } from '../features/demo/DemoPill';
import { useMediaQuery } from '../lib/hooks';
import { OfflineBanner } from './OfflineBanner';
import { DESKTOP_QUERY, overlayBackground } from './overlay';
import { RouteOverlay } from './RouteOverlay';
import { TopBar } from './TopBar';
import styles from './AppShell.module.css';

/** True when focus already sits inside the screen, e.g. Search autofocusing its input. */
function screenHasFocus(main: HTMLElement): boolean {
  const focused = document.activeElement;
  return !!focused && focused !== document.body && main.contains(focused);
}

function focusHeading(main: HTMLElement): boolean {
  const heading = main.querySelector<HTMLElement>('h1');
  if (!heading) return false;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  return true;
}

/**
 * Publishes the height of the sticky top (any banner, plus the desktop top
 * bar) as --sticky-top, so things that stick inside a screen sit just below
 * it, and focus scrolled into view isn't hidden behind it (WCAG 2.4.11).
 */
function useStickyTop() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const root = document.documentElement;
    const observer = new ResizeObserver(() => {
      root.style.setProperty('--sticky-top', `${element.offsetHeight}px`);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--sticky-top');
    };
  }, []);
  return ref;
}

/**
 * Renders a screen as if the app were at `location`. The page under an
 * overlay is the screen rendered for its own URL, so its search params
 * (Results' filters, a restaurant's ?menu=) must keep reading that URL, not
 * the overlay's. React Router's own <Routes location> works the same way;
 * it can't be used here because the screens are lazy data routes.
 */
function AtLocation({ location, children }: { location: Location; children: ReactNode }) {
  const navigationType = useNavigationType();
  return (
    <LocationContext.Provider value={{ location, navigationType }}>
      {children}
    </LocationContext.Provider>
  );
}

/**
 * Which screen is the page, and which (if any) is shown over it (SPEC §10).
 * The page is remembered while an overlay is open, so it stays on screen,
 * scrolled where it was, underneath.
 */
function usePageAndOverlay() {
  const location = useLocation();
  const outlet = useOutlet();
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const [page, setPage] = useState({ location, outlet });
  const background = overlayBackground(location);
  // Only over the page it was opened from: after a reload or on a phone, the URL opens as a page.
  const isOverlay = desktop && background !== null && background.key === page.location.key;
  if (!isOverlay && page.location !== location) setPage({ location, outlet });
  return isOverlay
    ? { page, overlay: outlet, overlayPath: location.pathname }
    : { page: { location, outlet }, overlay: null, overlayPath: null };
}

/**
 * Wraps every screen. On client-side navigation it moves focus to the new
 * screen's <h1>, so screen-reader and keyboard users land at the top of the
 * new content instead of on a link that no longer exists (SPEC §9). Screens
 * still loading show a skeleton without an h1, so we wait for it to appear.
 */
export function AppShell() {
  const { page, overlay, overlayPath } = usePageAndOverlay();
  // Opening or closing an overlay leaves the page where it was: no focus move here.
  const { pathname } = page.location;
  // Compare paths rather than counting renders: StrictMode runs this effect
  // twice on mount, and that second run is still the initial load.
  const previousPath = useRef(pathname);
  const mainRef = useRef<HTMLElement>(null);
  const topRef = useStickyTop();

  useEffect(() => {
    const main = mainRef.current;
    if (previousPath.current === pathname || !main) return;
    previousPath.current = pathname;
    // A screen that already chose where focus goes wins.
    if (screenHasFocus(main) || focusHeading(main)) return;

    const observer = new MutationObserver(() => {
      if (screenHasFocus(main) || focusHeading(main)) observer.disconnect();
    });
    observer.observe(main, { childList: true, subtree: true });
    const timer = setTimeout(() => observer.disconnect(), 10_000);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [pathname]);

  return (
    <>
      <a className={styles.skipLink} href="#main">
        Skip to content
      </a>
      {/* On desktop these stick together at the top, so the banners never cover the bar. */}
      <div ref={topRef} className={styles.top}>
        <OfflineBanner />
        <CartResetNotice />
        <TopBar />
      </div>
      <DemoPill />
      <main id="main" ref={mainRef} className={styles.main}>
        <AtLocation location={page.location}>{page.outlet}</AtLocation>
      </main>
      {overlay ? (
        <RouteOverlay
          key={overlayPath}
          backgroundKey={page.location.key}
          variant={overlayPath === '/cart' ? 'drawer' : 'modal'}
          label={overlayPath === '/cart' ? 'Your cart' : 'Dish details'}
        >
          {overlay}
        </RouteOverlay>
      ) : null}
      {/* The bar and sheet read the page's URL, so closing a dish modal after an add keeps the sheet.
          The bar's route check (useMatches) still follows the overlay's route, so it hides under one. */}
      <AtLocation location={page.location}>
        <CartBar />
        <CartSheet hidden={overlayPath === '/cart'} />
      </AtLocation>
      <DemoModeSheet />
      <ScrollRestoration />
    </>
  );
}
