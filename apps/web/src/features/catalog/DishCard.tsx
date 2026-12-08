import { formatCents, type DishSummary } from '@food/shared';
import { Link, useViewTransitionState } from 'react-router';
import { DISH_IMAGE_TRANSITION, type DishPreview } from '../dish/dishPreview';
import { useOverlayLink } from '../../app/overlay';
import { useDishLinkPrefetch } from '../dish/openDish';
import { FoodImage } from '../../ui/FoodImage';
import { PlusIcon } from '../../ui/icons';
import { useQuickAdd } from '../cart/useQuickAdd';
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
  onQuickAdd: (dish: DishSummary) => void;
  /** True while quick add fetches the dish. */
  adding?: boolean;
}

function addLabel(dish: DishSummary, unavailable: boolean): string {
  if (unavailable) return `${dish.name} is unavailable`;
  return dish.canQuickAdd ? `Add ${dish.name} to cart` : `Choose options for ${dish.name}`;
}

export function DishCard({
  dish,
  subtitle = 'restaurant',
  imageHint,
  onQuickAdd,
  adding = false,
}: DishCardProps) {
  const unavailable = dish.isSoldOut || !dish.restaurant.isOpen;
  const href = `/dishes/${dish.id}`;
  const hint = imageHint ? [dish.name, imageHint] : dish.name;
  // Only the card being opened carries the name: names must be unique on the page.
  const opening = useViewTransitionState(href);
  const preview: DishPreview = { imageUrl: dish.image.url, hint };
  const prefetch = useDishLinkPrefetch(dish.id);
  // On desktop the dish opens as a modal over this screen (SPEC §10).
  const overlayLink = useOverlayLink({ dishPreview: preview });

  return (
    <article className={[styles.card, unavailable && styles.unavailable].filter(Boolean).join(' ')}>
      {/* The whole card is one link; the + button sits outside it (no nested controls). */}
      {/* The picture expands into the dish page's (SPEC §11). */}
      <Link to={href} className={styles.link} viewTransition {...overlayLink} {...prefetch}>
        <FoodImage
          src={dish.image.url}
          alt=""
          hint={hint}
          className={styles.image}
          sizes="(min-width: 1024px) 270px, (min-width: 641px) 33vw, 50vw"
          transitionName={opening ? DISH_IMAGE_TRANSITION : undefined}
        />
        <h3 className={styles.name}>{dish.name}</h3>
        <p className={styles.subtitle}>
          {subtitle === 'restaurant' ? dish.restaurant.name : dish.tagline}
        </p>
        <p className={styles.price}>
          {dish.isSoldOut ? <span className={styles.soldOut}>Sold out</span> : dishPriceLabel(dish)}
        </p>
      </Link>
      <button
        type="button"
        className={styles.add}
        disabled={unavailable}
        aria-label={addLabel(dish, unavailable)}
        aria-busy={adding || undefined}
        onClick={() => !adding && onQuickAdd(dish)}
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
  const { quickAdd, loadingId, confirmDialog } = useQuickAdd();
  return (
    <>
      <ul className={styles.grid}>
        {dishes.map((dish) => (
          <li key={dish.id}>
            <DishCard
              dish={dish}
              subtitle={subtitle}
              imageHint={imageHint}
              onQuickAdd={quickAdd}
              adding={loadingId === dish.id}
            />
          </li>
        ))}
      </ul>
      {confirmDialog}
    </>
  );
}
