import { useEffect, useRef } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router';
import { CartBar } from '../features/cart/CartBar';
import { CartResetNotice } from '../features/cart/CartResetNotice';
import { CartSheet } from '../features/cart/CartSheet';
import { DemoModeSheet } from '../features/demo/DemoModeSheet';
import { DemoPill } from '../features/demo/DemoPill';
import { OfflineBanner } from './OfflineBanner';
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
 * Publishes the height of the sticky top (desktop top bar plus any banner) as
 * --sticky-top, so things that stick inside a screen sit just below it. On a
 * phone the wrapper has no box of its own, so the height is 0.
 */
function useStickyTop() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const root = document.documentElement;
    const observer = new ResizeObserver(() => {
      const sticky = getComputedStyle(element).position === 'sticky';
      root.style.setProperty('--sticky-top', `${sticky ? element.offsetHeight : 0}px`);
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
 * Wraps every screen. On client-side navigation it moves focus to the new
 * screen's <h1>, so screen-reader and keyboard users land at the top of the
 * new content instead of on a link that no longer exists (SPEC §9). Screens
 * still loading show a skeleton without an h1, so we wait for it to appear.
 */
export function AppShell() {
  const { pathname } = useLocation();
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
        <Outlet />
      </main>
      <CartBar />
      <CartSheet />
      <DemoModeSheet />
      <ScrollRestoration />
    </>
  );
}
