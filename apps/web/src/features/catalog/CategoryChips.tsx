import type { Category } from '@food/shared';
import { Link } from 'react-router';
import { FoodImage } from '../../ui/FoodImage';
import styles from './CategoryChips.module.css';

/** Horizontally scrolling category pills with a round photo, as on the Home mock. "All" is selected. */
export function CategoryChips({ categories }: { categories: Category[] }) {
  const items = [{ id: null, name: 'All', imageUrl: null }, ...categories];
  return (
    <ul className={styles.scroller}>
      {items.map((c) => {
        const selected = c.id === null;
        return (
          <li key={c.id ?? 'all'}>
            <Link
              to={c.id ? `/results?category=${c.id}` : '/results'}
              className={[styles.chip, selected && styles.selected].filter(Boolean).join(' ')}
              aria-current={selected ? 'true' : undefined}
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
