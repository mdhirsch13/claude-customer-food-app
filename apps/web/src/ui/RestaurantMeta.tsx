import { formatCents } from '@food/shared';
import { ClockIcon, StarIcon, TruckIcon } from './icons';
import styles from './RestaurantMeta.module.css';

interface RestaurantMetaProps {
  rating: number;
  deliveryFeeCents: number;
  deliveryMinutes: { min: number; max: number };
  size?: 'sm' | 'md';
}

export function formatDeliveryTime({ min, max }: { min: number; max: number }) {
  return min === max ? `${max} min` : `${min}–${max} min`;
}

/** The rating · delivery fee · time row used on cards and detail screens. */
export function RestaurantMeta({
  rating,
  deliveryFeeCents,
  deliveryMinutes,
  size = 'md',
}: RestaurantMetaProps) {
  const fee = deliveryFeeCents === 0 ? 'Free' : formatCents(deliveryFeeCents);
  return (
    <ul className={[styles.meta, styles[size]].join(' ')}>
      <li>
        <StarIcon className={styles.icon} />
        <strong aria-hidden="true">{rating.toFixed(1)}</strong>
        <span className="visually-hidden">Rated {rating.toFixed(1)} out of 5</span>
      </li>
      <li>
        <TruckIcon className={styles.icon} />
        <span aria-hidden="true">{fee}</span>
        <span className="visually-hidden">
          {deliveryFeeCents === 0 ? 'Free delivery' : `${fee} delivery fee`}
        </span>
      </li>
      <li>
        <ClockIcon className={styles.icon} />
        <span aria-hidden="true">{formatDeliveryTime(deliveryMinutes)}</span>
        <span className="visually-hidden">
          Delivered in{' '}
          {formatDeliveryTime(deliveryMinutes).replace('–', ' to ').replace('min', 'minutes')}
        </span>
      </li>
    </ul>
  );
}
