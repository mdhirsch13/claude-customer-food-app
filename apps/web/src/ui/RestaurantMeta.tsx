import { formatCents } from '@food/shared';
import { ClockIcon, StarIcon, TruckIcon } from './icons';
import styles from './RestaurantMeta.module.css';

interface RestaurantMetaProps {
  rating: number;
  deliveryFeeCents: number;
  deliveryMinutes: { min: number; max: number };
}

function formatDeliveryTime({ min, max }: { min: number; max: number }) {
  return min === max ? `${max} min` : `${min}–${max} min`;
}

/** The rating · delivery fee · time row on restaurant cards. */
export function RestaurantMeta({ rating, deliveryFeeCents, deliveryMinutes }: RestaurantMetaProps) {
  const fee = deliveryFeeCents === 0 ? 'Free' : formatCents(deliveryFeeCents);
  return (
    <ul className={styles.meta}>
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
