import { useEffect, useRef } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router';
import { OfflineBanner } from './OfflineBanner';
import styles from './AppShell.module.css';

/**
 * Wraps every screen. On client-side navigation it moves focus to the new
 * screen's <h1>, so screen-reader and keyboard users land at the top of the
 * new content instead of on a link that no longer exists (SPEC §9).
 */
export function AppShell() {
  const { pathname } = useLocation();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    // A screen that already chose where focus goes (e.g. Search autofocuses its input) wins.
    const focused = document.activeElement;
    if (
      focused &&
      focused !== document.body &&
      document.getElementById('main')?.contains(focused)
    ) {
      return;
    }
    const heading = document.querySelector<HTMLElement>('main h1');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }, [pathname]);

  return (
    <>
      <a className={styles.skipLink} href="#main">
        Skip to content
      </a>
      <OfflineBanner />
      <main id="main" className={styles.main}>
        <Outlet />
      </main>
      <ScrollRestoration />
    </>
  );
}
