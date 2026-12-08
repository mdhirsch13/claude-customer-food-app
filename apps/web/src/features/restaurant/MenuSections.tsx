import type { MenuSection } from '@food/shared';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { chipClassName } from '../../ui/Chip';
import { DishGrid } from '../catalog/DishCard';
import styles from './MenuSections.module.css';

const sectionId = (categoryId: string) => `menu-${categoryId}`;

/** Space left between the sticky chips and a section's heading. */
const GAP = 12;

/**
 * A restaurant's whole menu, one section per category, under a sticky row of
 * category chips (D18). The chip of the section being read is highlighted as
 * the page scrolls (scroll-spy), and tapping a chip scrolls to its section.
 */
export function MenuSections({ menu }: { menu: MenuSection[] }) {
  const navRef = useRef<HTMLElement>(null);
  const sectionsRef = useRef(new Map<string, HTMLElement>());
  const [currentId, setCurrentId] = useState(menu[0]?.category.id ?? null);
  // After a tap, the tapped chip stays highlighted until the person scrolls
  // again: a short last section may never reach the top, and the highlight
  // would otherwise jump back to the one above it.
  const pinnedRef = useRef(false);

  // Scroll-spy: the current section is the last one whose top has passed
  // the bottom of the sticky chips.
  useEffect(() => {
    let frame = 0;
    function update() {
      frame = 0;
      const nav = navRef.current;
      if (!nav || pinnedRef.current || menu.length === 0) return;
      const line = nav.getBoundingClientRect().bottom + GAP;
      let id = menu[0]!.category.id;
      for (const { category } of menu) {
        const top = sectionsRef.current.get(category.id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= line) id = category.id;
      }
      // Scrolled to the end: the last section is in view even if it's too short to reach the line.
      const root = document.documentElement;
      if (window.scrollY > 0 && window.scrollY + window.innerHeight >= root.scrollHeight - 2) {
        id = menu.at(-1)!.category.id;
      }
      setCurrentId(id);
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // Only the person's own scrolling unpins a tapped chip, not the smooth scroll it started.
    const unpin = () => {
      pinnedRef.current = false;
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('wheel', unpin, { passive: true });
    window.addEventListener('touchstart', unpin, { passive: true });
    window.addEventListener('keydown', unpin);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('wheel', unpin);
      window.removeEventListener('touchstart', unpin);
      window.removeEventListener('keydown', unpin);
    };
  }, [menu]);

  // Keep the highlighted chip in view inside the sideways-scrolling row.
  useEffect(() => {
    const nav = navRef.current;
    const chip = nav?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!nav || !chip) return;
    const left = chip.offsetLeft - nav.offsetLeft;
    const right = left + chip.offsetWidth;
    if (left >= nav.scrollLeft && right <= nav.scrollLeft + nav.clientWidth) return;
    nav.scrollTo({ left: left - GAP * 2, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [currentId]);

  function goTo(event: MouseEvent<HTMLAnchorElement>, categoryId: string) {
    const section = sectionsRef.current.get(categoryId);
    const nav = navRef.current;
    if (!section || !nav) return;
    event.preventDefault();
    pinnedRef.current = true;
    setCurrentId(categoryId);
    // The chips stick under the app's own sticky top (--sticky-top), so land below both.
    const stickyTop = parseFloat(getComputedStyle(nav).top) || 0;
    const top =
      section.getBoundingClientRect().top + window.scrollY - stickyTop - nav.offsetHeight - GAP;
    window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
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
                  aria-current={current ? 'true' : undefined}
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

function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}
