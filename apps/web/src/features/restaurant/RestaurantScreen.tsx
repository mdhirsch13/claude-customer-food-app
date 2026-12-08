import { Link, useParams } from 'react-router';
import { useRestaurant } from '../../api/catalog';
import { useDocumentTitle } from '../../lib/hooks';
import { RestaurantMeta } from '../../ui/RestaurantMeta';
import { LoadingRegion, Skeleton } from '../../ui/Skeleton';
import { ErrorState, StatusPanel } from '../../ui/StatusPanel';
import { HeroActions } from '../catalog/HeroActions';
import { ImageCarousel } from './ImageCarousel';
import { MenuSections } from './MenuSections';
import styles from './RestaurantScreen.module.css';

/** Restaurant View (Step 4): the whole menu by category, with chips that follow the scroll (D18). */
export function RestaurantScreen() {
  const { restaurantId = '' } = useParams();
  const { data, isPending, isError, error, refetch } = useRestaurant(restaurantId);
  useDocumentTitle(data?.restaurant.name ?? null);

  if (isPending) return <RestaurantSkeleton />;
  if (isError) {
    return (
      <div className={styles.errorScreen}>
        <HeroActions />
        <h1 className="visually-hidden">Restaurant</h1>
        <ErrorState
          error={error}
          what="this restaurant"
          onRetry={() => refetch()}
          extraAction={
            <Link to="/" className={styles.homeLink}>
              Go home
            </Link>
          }
        />
      </div>
    );
  }

  const { restaurant: r, menu } = data;

  return (
    <article className={styles.screen}>
      <div className={styles.hero}>
        <HeroActions shareTitle={r.name} />
        <ImageCarousel
          images={r.images}
          label={`Photos of ${r.name}`}
          hint={[r.name, ...r.cuisines]}
        />
      </div>

      <div className={styles.body}>
        <RestaurantMeta
          rating={r.rating}
          deliveryFeeCents={r.deliveryFeeCents}
          deliveryMinutes={r.deliveryMinutes}
        />
        <h1 className={styles.name}>{r.name}</h1>
        <p className={styles.description}>{r.description}</p>

        {!r.isOpen ? (
          <p className={styles.closed} role="note">
            Closed right now · Opens {r.opensAt ?? 'later'}. You can browse the menu, but ordering
            is paused until then.
          </p>
        ) : null}

        {menu.length === 0 ? (
          <StatusPanel compact title="Menu coming soon">
            This restaurant hasn't published its menu yet.
          </StatusPanel>
        ) : (
          <MenuSections menu={menu} />
        )}
      </div>
    </article>
  );
}

function RestaurantSkeleton() {
  return (
    <LoadingRegion label="Loading restaurant">
      <Skeleton style={{ height: 'clamp(260px, 42vh, 360px)', borderRadius: '0 0 24px 24px' }} />
      <div className={styles.body}>
        <Skeleton style={{ width: '60%', height: 22 }} />
        <Skeleton style={{ width: '50%', height: 28 }} />
        <Skeleton style={{ height: 64 }} />
        <div className={styles.skeletonGrid}>
          {[0, 1].map((i) => (
            <Skeleton key={i} style={{ height: 200, borderRadius: 24 }} />
          ))}
        </div>
      </div>
    </LoadingRegion>
  );
}
