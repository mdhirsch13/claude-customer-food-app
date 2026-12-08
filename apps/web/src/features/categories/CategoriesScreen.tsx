import { Link } from 'react-router';
import { useCategories } from '../../api/catalog';
import { useDocumentTitle } from '../../lib/hooks';
import { FoodImage } from '../../ui/FoodImage';
import { LoadingRegion, Skeleton } from '../../ui/Skeleton';
import { ErrorState } from '../../ui/StatusPanel';
import { CartButton } from '../cart/CartButton';
import { ScreenHeader } from '../catalog/ScreenHeader';
import styles from './CategoriesScreen.module.css';

/** "See All" from Home's categories (not in the mocks; SPEC §1). */
export function CategoriesScreen() {
  useDocumentTitle('All categories');
  const { data, isPending, isError, error, refetch } = useCategories();
  return (
    <div className={styles.screen}>
      <ScreenHeader
        title={<h1 className={styles.title}>All Categories</h1>}
        actions={<CartButton className="phone-only" />}
      />
      <div className={styles.body}>
        {isPending ? (
          <LoadingRegion label="Loading categories">
            <div className={styles.grid}>
              {Array.from({ length: 6 }, (_, i) => (
                <Skeleton key={i} style={{ aspectRatio: '1', borderRadius: 24 }} />
              ))}
            </div>
          </LoadingRegion>
        ) : isError ? (
          <ErrorState error={error} what="categories" onRetry={() => refetch()} />
        ) : (
          <ul className={styles.grid}>
            {data.map((c) => (
              <li key={c.id}>
                <Link to={`/results?category=${c.id}`} className={styles.tile}>
                  <FoodImage src={c.imageUrl} alt="" hint={c.name} className={styles.image} />
                  <span className={styles.name}>{c.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
