import type { Category } from '@food/shared';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { useCategories, useSearch } from '../../api/catalog';
import { useDocumentTitle } from '../../lib/hooks';
import { plural } from '../../lib/text';
import { ButtonLink } from '../../ui/ButtonLink';
import { Dialog } from '../../ui/Dialog';
import { CaretDownIcon, SearchIcon } from '../../ui/icons';
import { Section } from '../../ui/Section';
import { LoadingRegion, Skeleton } from '../../ui/Skeleton';
import { ErrorState, StatusPanel } from '../../ui/StatusPanel';
import { CategoryChips } from '../catalog/CategoryChips';
import { DishGrid } from '../catalog/DishCard';
import { RestaurantList } from '../catalog/RestaurantCard';
import { ScreenHeader } from '../catalog/ScreenHeader';
import styles from './ResultsScreen.module.css';

/** Dishes and restaurants for one category, or everything (Step 3, SPEC §4). */
export function ResultsScreen() {
  const [params] = useSearchParams();
  const category = params.get('category');
  const { data: categories = [], isSuccess: categoriesLoaded } = useCategories();
  const categoryInfo = categories.find((c) => c.id === category);
  const unknownCategory = category !== null && categoriesLoaded && !categoryInfo;
  const results = useSearch({ category, limit: 50 });

  const heading = categoryInfo?.name ?? (category ? 'Category' : 'All restaurants');
  useDocumentTitle(heading);

  return (
    <div className={styles.screen}>
      <ScreenHeader
        title={
          <>
            <h1 className="visually-hidden">{heading}</h1>
            <CategoryPicker
              categories={categories}
              currentId={category}
              label={categoryInfo?.name ?? (category ? 'Category' : 'All')}
            />
          </>
        }
      />

      <div className={styles.body}>
        {unknownCategory ? (
          <StatusPanel
            icon={<SearchIcon size={28} />}
            title="We couldn't find that category"
            actions={<ButtonLink to="/results">See all restaurants</ButtonLink>}
          >
            The link may be out of date.
          </StatusPanel>
        ) : results.isPending ? (
          <ResultsSkeleton />
        ) : results.isError && !results.data ? (
          <ErrorState error={results.error} what="results" onRetry={() => results.refetch()} />
        ) : results.data.dishes.length === 0 && results.data.restaurants.length === 0 ? (
          <NoResults categories={categories} />
        ) : (
          // Previous results stay visible (dimmed) while the next category loads.
          <div
            className={results.isPlaceholderData ? styles.stale : undefined}
            aria-busy={results.isFetching}
          >
            <p className="visually-hidden" role="status">
              {results.isFetching
                ? 'Updating results'
                : `${results.data.dishes.length} dishes and ${results.data.restaurants.length} restaurants`}
            </p>
            <div className={styles.sections}>
              {results.data.dishes.length > 0 ? (
                <Section
                  id="dishes"
                  title={`Popular ${categoryInfo ? plural(categoryInfo.name) : 'Dishes'}`}
                >
                  <DishGrid dishes={results.data.dishes} />
                </Section>
              ) : null}
              {results.data.restaurants.length > 0 ? (
                <Section id="restaurants" title="Restaurants">
                  <RestaurantList restaurants={results.data.restaurants} />
                </Section>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** The "BURGER ▾" pill: switches category without leaving the screen. */
function CategoryPicker({
  categories,
  currentId,
  label,
}: {
  categories: Category[];
  currentId: string | null;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={styles.pill} onClick={() => setOpen(true)}>
        <span className={styles.pillText}>{label}</span>
        <CaretDownIcon size={18} className={styles.caret} />
        <span className="visually-hidden">, change category</span>
      </button>
      <Dialog open={open} onOpenChange={setOpen} title="Choose a category" variant="sheet">
        <CategoryChips
          categories={categories}
          currentId={currentId}
          onNavigate={() => setOpen(false)}
        />
      </Dialog>
    </>
  );
}

function NoResults({ categories }: { categories: Category[] }) {
  return (
    <div className={styles.noResults}>
      <StatusPanel icon={<SearchIcon size={28} />} title="Nothing here yet">
        Try one of these categories.
      </StatusPanel>
      <CategoryChips categories={categories} includeAll={false} />
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <LoadingRegion label="Loading results">
      <div className={styles.skeletonGrid}>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} style={{ height: 220, borderRadius: 24 }} />
        ))}
      </div>
      <Skeleton style={{ aspectRatio: '2.4 / 1', marginTop: 32 }} />
    </LoadingRegion>
  );
}
