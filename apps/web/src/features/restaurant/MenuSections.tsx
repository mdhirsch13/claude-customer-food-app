import type { MenuSection } from '@food/shared';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { useLocation } from 'react-router';
import { chipClassName } from '../../ui/Chip';
import { DishGrid } from '../catalog/DishCard';
import styles from './MenuSections.module.css';

const sectionId = (categoryId: string) => `menu-${categoryId}`;

/** Space left between the sticky chips and a section's heading. */
const GAP = 12;

/** Keys that scroll the page, and so end a tapped chip's hold on the highlight. */
const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);

/**
 * A restaurant's whole menu, one section per category, under a sticky row of
 * category chips (D18). The chip of the section being read is highlighted as
 * the page scrolls (scroll-spy), and tapping a chip scrolls to its section.
 */
export function MenuSections({ menu }: { menu: MenuSection[] }) {
  const navRef = useRef<HTMLElement>(null);
  const sectionsRef = useRef(new Map<string, HTMLElement>());
  const [currentId, setCurrentId] = useState(menu[0]?.category.id ?? null);
  const { hash, search } = useLocation();
  // A link to a section (#menu-pizza, or ?menu=pizza from before D18) opens there.
  const [linkedId] = useState(() => {
    const id = hash.startsWith('#menu-')
      ? decodeURIComponent(hash.slice('#menu-'.length))
      : new URLSearchParams(search).get('menu');
    return menu.some(({ category }) => category.id === id) ? id : null;
  });
  // After a tap, the tapped chip stays highlighted until the person scrolls
  // again or moves focus to another section: a short last section may never
  // reach the top, and the highlight would otherwise jump back to the one above it.
  const pinnedRef = useRef<string | null>(null);

  // Scroll-spy: the current section is the first one still showing below the
  // sticky chips. (Once a section has scrolled under them, the next one is read
  // even while its heading is still in the gap below.)
  useEffect(() => {
    let frame = 0;
    function update() {
      frame = 0;
      const nav = navRef.current;
      if (!nav || pinnedRef.current !== null || menu.length === 0) return;
      const line = nav.getBoundingClientRect().bottom;
      let id = menu.at(-1)!.category.id;
      for (const { category } of menu) {
        const bottom = sectionsRef.current.get(category.id)?.getBoundingClientRect().bottom;
        // 1px of slack: scroll positions are whole pixels, a section's edge may not be.
        if (bottom !== undefined && bottom > line + 1) {
          id = category.id;
          break;
        }
      }
      // Scrolled to the end with the last section on screen: it's the one in view,
      // even if it's too short to reach the line.
      const root = document.documentElement;
      const lastTop = sectionsRef.current
        .get(menu.at(-1)!.category.id)
        ?.getBoundingClientRect().top;
      const atEnd = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
      if (window.scrollY > 0 && atEnd && lastTop !== undefined && lastTop < window.innerHeight) {
        id = menu.at(-1)!.category.id;
      }
      setCurrentId(id);
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // Only the person's own scrolling unpins a tapped chip, not the smooth scroll it
    // started: a wheel, a touch, a press (the scrollbar, middle-click autoscroll) or a
    // scrolling key. Tab doesn't count, so tabbing on from the chip keeps it.
    const unpin = () => {
      pinnedRef.current = null;
    };
    const unpinOnScrollKey = (event: KeyboardEvent) => {
      if (SCROLL_KEYS.has(event.key)) unpin();
    };
    // Tabbing past the tapped section scrolls the page along with focus: the
    // highlight follows from there.
    const unpinOnFocusElsewhere = (event: FocusEvent) => {
      const pinned = pinnedRef.current;
      const target = event.target as Node;
      if (pinned === null || navRef.current?.contains(target)) return;
      if (sectionsRef.current.get(pinned)?.contains(target)) return;
      unpin();
      schedule();
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('wheel', unpin, { passive: true });
    window.addEventListener('touchstart', unpin, { passive: true });
    window.addEventListener('pointerdown', unpin);
    window.addEventListener('keydown', unpinOnScrollKey);
    document.addEventListener('focusin', unpinOnFocusElsewhere);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('wheel', unpin);
      window.removeEventListener('touchstart', unpin);
      window.removeEventListener('pointerdown', unpin);
      window.removeEventListener('keydown', unpinOnScrollKey);
      document.removeEventListener('focusin', unpinOnFocusElsewhere);
    };
  }, [menu]);

  // The browser looked for the hash before the menu loaded, so jump there now.
  // Back has already restored where the person was, so it only applies at the top.
  useEffect(() => {
    const section = linkedId && sectionsRef.current.get(linkedId);
    const nav = navRef.current;
    if (!linkedId || !section || !nav || window.scrollY !== 0) return;
    pinnedRef.current = linkedId;
    setCurrentId(linkedId);
    scrollBelowChips(section, nav, 'auto');
    // Fonts, photos and styles can still change the layout above the section after
    // this first jump: line it up again until the person scrolls or moves on.
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      if (pinnedRef.current === linkedId) scrollBelowChips(section, nav, 'auto');
      else observer.disconnect();
    });
    observer.observe(nav);
    observer.observe(document.body);
    return () => observer.disconnect();
  }, [linkedId]);

  // Keep the highlighted chip in view inside the sideways-scrolling row.
  useEffect(() => {
    const nav = navRef.current;
    const chip = nav?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!nav || !chip) return;
    // The sticky nav is the chips' offsetParent, so offsetLeft is already within it.
    const left = chip.offsetLeft;
    const right = left + chip.offsetWidth;
    if (left >= nav.scrollLeft && right <= nav.scrollLeft + nav.clientWidth) return;
    nav.scrollTo({ left: left - GAP * 2, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [currentId]);

  function goTo(event: MouseEvent<HTMLAnchorElement>, categoryId: string) {
    const section = sectionsRef.current.get(categoryId);
    const nav = navRef.current;
    // A new tab or window (Ctrl, Cmd, Shift, middle button) keeps the link's own behaviour.
    if (
      !section ||
      !nav ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    pinnedRef.current = categoryId;
    setCurrentId(categoryId);
    scrollBelowChips(section, nav, prefersReducedMotion() ? 'auto' : 'smooth');
    // Screen reader and keyboard users continue from the section they chose.
    section.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  }

  return (
    <>
      <nav ref={navRef} className={styles.chips} aria-label="Menu categories">
        <ul className={styles.chipList}>
          {menu.map(({ category }) => {
            const current = category.id === currentId;
            return (
              <li key={category.id}>
                <a
                  href={`#${sectionId(category.id)}`}
                  className={chipClassName(current, styles.chip)}
                  aria-current={current ? 'location' : undefined}
                  onClick={(event) => goTo(event, category.id)}
                >
                  {category.name}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
      {menu.map(({ category, dishes }) => (
        <section
          key={category.id}
          id={sectionId(category.id)}
          ref={(element) => {
            if (element) sectionsRef.current.set(category.id, element);
            else sectionsRef.current.delete(category.id);
          }}
          aria-labelledby={`${sectionId(category.id)}-heading`}
          className={styles.section}
        >
          <h2 id={`${sectionId(category.id)}-heading`} className={styles.title} tabIndex={-1}>
            {category.name} ({dishes.length})
          </h2>
          <DishGrid dishes={dishes} subtitle="tagline" imageHint={category.name} />
        </section>
      ))}
    </>
  );
}

/** Scrolls so the section starts just below the sticky chips. */
function scrollBelowChips(section: HTMLElement, nav: HTMLElement, behavior: ScrollBehavior) {
  // The chips stick under the app's own sticky top (--sticky-top), so land below both.
  const stickyTop = parseFloat(getComputedStyle(nav).top) || 0;
  const top =
    section.getBoundingClientRect().top + window.scrollY - stickyTop - nav.offsetHeight - GAP;
  window.scrollTo({ top, behavior });
}

function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}
