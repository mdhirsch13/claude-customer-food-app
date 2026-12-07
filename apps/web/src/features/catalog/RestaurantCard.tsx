import type { RestaurantSummary } from '@food/shared';
import { Link } from 'react-router';
import { FoodImage } from '../../ui/FoodImage';
import { RestaurantMeta } from '../../ui/RestaurantMeta';
import styles from './RestaurantCard.module.css';

export function RestaurantCard({
  restaurant,
  priority,
}: {
  restaurant: RestaurantSummary;
  priority?: boolean;
}) {
  const r = restaurant;
  return (
    <Link to={`/restaurants/${r.id}`} className={styles.card}>
      <div className={styles.media}>
        <FoodImage
          src={r.image.url}
          alt=""
          hint={[r.name, ...r.cuisines]}
          className={styles.image}
          priority={priority}
        />
      </div>
      <h3 className={styles.name}>{r.name}</h3>
      <p className={styles.cuisines}>{r.cuisines.join(' · ')}</p>
      <RestaurantMeta
        rating={r.rating}
        deliveryFeeCents={r.deliveryFeeCents}
        deliveryMinutes={r.deliveryMinutes}
      />
    </Link>
  );
}

/** Restaurant cards stack on phones and become a grid on wider screens (D3). */
export function RestaurantList({ restaurants }: { restaurants: RestaurantSummary[] }) {
  return (
    <ul className={styles.list}>
      {restaurants.map((r, i) => (
        <li key={r.id}>
          <RestaurantCard restaurant={r} priority={i === 0} />
        </li>
      ))}
    </ul>
  );
}
