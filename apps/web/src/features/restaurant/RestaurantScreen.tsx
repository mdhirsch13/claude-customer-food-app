import { Link, useParams, useSearchParams } from 'react-router';
import { useRestaurant } from '../../api/catalog';
import { useDocumentTitle } from '../../lib/hooks';
import { Chip } from '../../ui/Chip';
import { RadioGroup } from '../../ui/RadioGroup';
import { RestaurantMeta } from '../../ui/RestaurantMeta';
import { LoadingRegion, Skeleton } from '../../ui/Skeleton';
import { ErrorState, StatusPanel } from '../../ui/StatusPanel';
import { DishGrid } from '../catalog/DishCard';
import { HeroActions } from '../catalog/HeroActions';
import { ImageCarousel } from './ImageCarousel';
import styles from './RestaurantScreen.module.css';

/** Restaurant View (Step 4). The menu chips select which category's dishes show. */
export function RestaurantScreen() {
  const { restaurantId = '' } = useParams();
  const [params, setParams] = useSearchParams();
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
  const selectedId = params.get('menu') ?? menu[0]?.category.id;
  const section = menu.find((s) => s.category.id === selectedId) ?? menu[0];
  const showMenu = (categoryId: string) => {
    const next = new URLSearchParams(params);
    next.set('menu', categoryId);
    setParams(next, { replace: true, preventScrollReset: true });
  };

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

        {menu.length === 0 || !section ? (
          <StatusPanel compact title="Menu coming soon">
            This restaurant hasn't published its menu yet.
          </StatusPanel>
        ) : (
          <>
            <RadioGroup
              className={styles.chips}
              aria-label="Menu category"
              onValueChange={showMenu}
            >
              {menu.map((s) => (
                <Chip
                  key={s.category.id}
                  mode="radio"
                  data-value={s.category.id}
                  className={styles.chip}
                  selected={s.category.id === section.category.id}
                  onClick={() => showMenu(s.category.id)}
                >
                  {s.category.name}
                </Chip>
              ))}
            </RadioGroup>
            <section aria-labelledby="menu-heading" className={styles.menu}>
              <h2 id="menu-heading" className={styles.menuTitle} aria-live="polite">
                {section.category.name} ({section.dishes.length})
              </h2>
              <DishGrid
                dishes={section.dishes}
                subtitle="tagline"
                imageHint={section.category.name}
              />
            </section>
          </>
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
