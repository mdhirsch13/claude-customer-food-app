import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useCategories, useNextOpening, useOpenRestaurants } from '../../api/catalog';
import { greetingFor } from '../../lib/greeting';
import { useDocumentTitle } from '../../lib/hooks';
import { SearchIcon } from '../../ui/icons';
import { Section } from '../../ui/Section';
import { Skeleton, LoadingRegion } from '../../ui/Skeleton';
import { ErrorState, StatusPanel } from '../../ui/StatusPanel';
import { CategoryChips } from '../catalog/CategoryChips';
import { RestaurantList } from '../catalog/RestaurantCard';
import { HomeHeader } from './HomeHeader';
import styles from './HomeScreen.module.css';

/** Home's content (below the header) cascades in on the first visit only, not on Back or later returns (SPEC §11). */
let hasCascaded = false;

export function HomeScreen() {
  useDocumentTitle(null);
  const [cascade] = useState(() => !hasCascaded);
  useEffect(() => {
    hasCascaded = true;
  }, []);
  return (
    <div className={styles.screen}>
      {/* The header is painted at once, outside the cascade. If everything on
          the first frame starts at opacity 0, Chrome may record no contentful
          paint at all, and Lighthouse's mobile run fails with NO_FCP. */}
      <HomeHeader />
      <div className={cascade ? `${styles.content} cascade` : styles.content}>
        <h1 className={styles.greeting}>
          Hey Viome, <strong>{greetingFor(new Date())}!</strong>
        </h1>
        {/* Looks like a field, behaves like a link: the real input lives on /search.
          On desktop the top bar's search field replaces it. */}
        <Link to="/search" className={`${styles.search} phone-only`}>
          <SearchIcon className={styles.searchIcon} />
          <span>Search dishes, restaurants</span>
        </Link>
        <CategoriesSection />
        <OpenRestaurantsSection />
      </div>
    </div>
  );
}

/** Each section loads and fails independently, so one error never blanks the page (SPEC §8). */
function CategoriesSection() {
  const { data, isPending, isError, error, refetch } = useCategories();
  return (
    <Section
      id="categories"
      title="All Categories"
      seeAllTo="/categories"
      seeAllLabel="See all categories"
    >
      {isPending ? (
        <LoadingRegion label="Loading categories">
          <div className={styles.chipSkeletons}>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} style={{ width: 130, height: 60, borderRadius: 999 }} />
            ))}
          </div>
        </LoadingRegion>
      ) : isError ? (
        <ErrorState
          compact
          headingLevel={3}
          error={error}
          what="categories"
          onRetry={() => refetch()}
        />
      ) : (
        <CategoryChips categories={data} />
      )}
    </Section>
  );
}

function OpenRestaurantsSection() {
  const { data, isPending, isError, error, refetch } = useOpenRestaurants();
  return (
    <Section
      id="open-restaurants"
      title="Open Restaurants"
      seeAllTo="/results"
      seeAllLabel="See all restaurants"
    >
      {isPending ? (
        <LoadingRegion label="Loading restaurants">
          <div className={styles.cardSkeletons}>
            {[0, 1].map((i) => (
              <div key={i}>
                <Skeleton style={{ aspectRatio: '2.4 / 1', marginBottom: 12 }} />
                <Skeleton style={{ width: '60%', height: 22, marginBottom: 8 }} />
                <Skeleton style={{ width: '40%', height: 16 }} />
              </div>
            ))}
          </div>
        </LoadingRegion>
      ) : isError ? (
        <ErrorState
          compact
          headingLevel={3}
          error={error}
          what="restaurants"
          onRetry={() => refetch()}
        />
      ) : data.length === 0 ? (
        <NoneOpen />
      ) : (
        <RestaurantList restaurants={data} />
      )}
    </Section>
  );
}

function NoneOpen() {
  const { data: opensAt } = useNextOpening();
  return (
    <StatusPanel compact headingLevel={3} title="No restaurants are open right now">
      {opensAt ? `The first one opens at ${opensAt}. Check back then, or ` : 'Check back soon, or '}
      <Link to="/results" className={styles.inlineLink}>
        browse all restaurants
      </Link>{' '}
      to see when they open.
    </StatusPanel>
  );
}
