import type { DishSummary, RestaurantSummary } from '@food/shared';
import { Link } from 'react-router';
import { FoodImage } from '../../ui/FoodImage';
import { StarIcon } from '../../ui/icons';
import { LoadingRegion, Skeleton } from '../../ui/Skeleton';
import { dishPriceLabel } from '../catalog/DishCard';
import { DishLink } from '../dish/DishLink';
import styles from './SearchSuggestions.module.css';

/** Compact rows for restaurants and dishes, as in the mock's "Suggested Restaurants". */
export function SuggestionList({
  restaurants,
  dishes,
}: {
  restaurants: RestaurantSummary[];
  dishes: DishSummary[];
}) {
  return (
    <ul className={styles.list}>
      {restaurants.map((r) => (
        <li key={r.id}>
          <Link to={`/restaurants/${r.id}`} className={styles.row}>
            <FoodImage
              src={r.image.url}
              alt=""
              hint={[r.name, ...r.cuisines]}
              className={styles.thumb}
              sizes="64px"
            />
            <span className={styles.text}>
              <span className={styles.name}>{r.name}</span>
              <span className={styles.meta}>
                <StarIcon size={16} className={styles.star} />
                <span aria-hidden="true">{r.rating.toFixed(1)}</span>
                <span className="visually-hidden">Rated {r.rating.toFixed(1)} out of 5</span>
                {!r.isOpen ? <span> · Closed</span> : null}
              </span>
            </span>
          </Link>
        </li>
      ))}
      {dishes.map((d) => (
        <li key={d.id}>
          <DishLink dishId={d.id} className={styles.row}>
            <FoodImage
              src={d.image.url}
              alt=""
              hint={d.name}
              className={styles.thumb}
              sizes="64px"
            />
            <span className={styles.text}>
              <span className={styles.name}>{d.name}</span>
              <span className={styles.meta}>
                {d.restaurant.name} · {d.isSoldOut ? 'Sold out' : dishPriceLabel(d)}
              </span>
            </span>
          </DishLink>
        </li>
      ))}
    </ul>
  );
}

export function SuggestionSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <LoadingRegion label="Loading suggestions">
      <div className={styles.list}>
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className={styles.row}>
            <Skeleton className={styles.thumb} />
            <span className={styles.text}>
              <Skeleton style={{ width: '55%', height: 18, marginBottom: 8 }} />
              <Skeleton style={{ width: '25%', height: 14 }} />
            </span>
          </div>
        ))}
      </div>
    </LoadingRegion>
  );
}

/** "Popular Fast Food": a horizontal rail of small dish cards. */
export function PopularRail({ dishes }: { dishes: DishSummary[] | undefined }) {
  return (
    <ul className={styles.rail}>
      {dishes
        ? dishes.map((d) => (
            <li key={d.id}>
              <DishLink dishId={d.id} className={styles.railCard}>
                <FoodImage
                  src={d.image.url}
                  alt=""
                  hint={d.name}
                  className={styles.railImage}
                  sizes="150px"
                />
                <span className={styles.railName}>{d.name}</span>
                <span className={styles.railRestaurant}>{d.restaurant.name}</span>
              </DishLink>
            </li>
          ))
        : [0, 1, 2].map((i) => (
            <li key={i} aria-hidden="true">
              <Skeleton style={{ width: 150, height: 170, borderRadius: 24 }} />
            </li>
          ))}
    </ul>
  );
}
