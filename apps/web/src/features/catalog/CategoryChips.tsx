import type { Category } from '@food/shared';
import { Link } from 'react-router';
import { FoodImage } from '../../ui/FoodImage';
import styles from './CategoryChips.module.css';

/** Horizontally scrolling category pills with a round photo, as on the Home mock. */
export function CategoryChips({
  categories,
  currentId,
  includeAll = true,
  layout = 'scroll',
  onNavigate,
}: {
  categories: Category[];
  /**
   * The category the page is showing (null for all). It's marked aria-current.
   * Left out on Home, where "All" is only highlighted as in the mock.
   */
  currentId?: string | null;
  includeAll?: boolean;
  /** 'scroll': one swipeable row, as on Home. 'wrap': every chip visible, wrapping onto new rows. */
  layout?: 'scroll' | 'wrap';
  /** Called when a chip is chosen, e.g. to close the sheet it sits in. */
  onNavigate?: () => void;
}) {
  const items = [...(includeAll ? [{ id: null, name: 'All', imageUrl: null }] : []), ...categories];
  const selectedId = currentId ?? null;
  return (
    <ul className={layout === 'wrap' ? styles.wrap : styles.scroller}>
      {items.map((c) => {
        const selected = c.id === selectedId;
        return (
          <li key={c.id ?? 'all'}>
            <Link
              to={c.id ? `/results?category=${c.id}` : '/results'}
              className={[styles.chip, selected && styles.selected].filter(Boolean).join(' ')}
              aria-current={selected && currentId !== undefined ? 'page' : undefined}
              onClick={onNavigate}
            >
              <FoodImage src={c.imageUrl} alt="" hint={c.name} className={styles.avatar} />
              <span>{c.name}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
