import { formatCents, type DishSummary } from '@food/shared';
import { Link, useNavigate } from 'react-router';
import { FoodImage } from '../../ui/FoodImage';
import { PlusIcon } from '../../ui/icons';
import styles from './DishCard.module.css';

/** "$9.50", or "from $12.00" when the dish comes in sizes (D5). */
export function dishPriceLabel(dish: DishSummary): string {
  return dish.fromPrice ? `from ${formatCents(dish.minPriceCents)}` : formatCents(dish.priceCents);
}

interface DishCardProps {
  dish: DishSummary;
  /** Inside a restaurant the subtitle is the dish tagline; elsewhere the restaurant (SPEC §1). */
  subtitle?: 'restaurant' | 'tagline';
  /** A fallback for the placeholder picture when the name doesn't say, e.g. the menu category. */
  imageHint?: string;
}

export function DishCard({ dish, subtitle = 'restaurant', imageHint }: DishCardProps) {
  const navigate = useNavigate();
  const unavailable = dish.isSoldOut || !dish.restaurant.isOpen;
  const href = `/dishes/${dish.id}`;

  return (
    <article className={[styles.card, unavailable && styles.unavailable].filter(Boolean).join(' ')}>
      {/* The whole card is one link; the + button sits outside it (no nested controls). */}
      <Link to={href} className={styles.link}>
        <FoodImage
          src={dish.image.url}
          alt=""
          hint={imageHint ? [dish.name, imageHint] : dish.name}
          className={styles.image}
        />
        <h3 className={styles.name}>{dish.name}</h3>
        <p className={styles.subtitle}>
          {subtitle === 'restaurant' ? dish.restaurant.name : dish.tagline}
        </p>
        <p className={styles.price}>
          {dish.isSoldOut ? <span className={styles.soldOut}>Sold out</span> : dishPriceLabel(dish)}
        </p>
      </Link>
      {/* Quick add (D4) needs the cart, so for now + opens the dish, like the card does. */}
      <button
        type="button"
        className={styles.add}
        disabled={unavailable}
        aria-label={unavailable ? `${dish.name} is unavailable` : `Open ${dish.name}`}
        onClick={() => navigate(href)}
      >
        <span className={styles.addCircle}>
          <PlusIcon size={18} strokeWidth={2.4} />
        </span>
      </button>
    </article>
  );
}

/** Two columns on phones, three on tablets, four on desktop (D3). */
export function DishGrid({
  dishes,
  subtitle,
  imageHint,
}: {
  dishes: DishSummary[];
  subtitle?: DishCardProps['subtitle'];
  imageHint?: string;
}) {
  return (
    <ul className={styles.grid}>
      {dishes.map((dish) => (
        <li key={dish.id}>
          <DishCard dish={dish} subtitle={subtitle} imageHint={imageHint} />
        </li>
      ))}
    </ul>
  );
}
