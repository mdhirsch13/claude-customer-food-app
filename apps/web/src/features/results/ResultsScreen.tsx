import {
  countActiveFilters,
  EMPTY_FILTERS,
  type Category,
  type RestaurantFilters,
} from '@food/shared';
import { useState } from 'react';
import { Link } from 'react-router';
import { useCategories, useSearch } from '../../api/catalog';
import { useDocumentTitle } from '../../lib/hooks';
import { plural } from '../../lib/text';
import { Button } from '../../ui/Button';
import { Dialog } from '../../ui/Dialog';
import { CaretDownIcon, CloseIcon, FilterIcon, SearchIcon } from '../../ui/icons';
import { IconButton, IconLink } from '../../ui/IconButton';
import { Section } from '../../ui/Section';
import { LoadingRegion, Skeleton } from '../../ui/Skeleton';
import { ErrorState, NoResultsIcon, StatusPanel } from '../../ui/StatusPanel';
import { CategoryChips } from '../catalog/CategoryChips';
import { DishGrid } from '../catalog/DishCard';
import { RestaurantList } from '../catalog/RestaurantCard';
import { ScreenHeader } from '../catalog/ScreenHeader';
import { activeFilterLabels } from './filterLabels';
import { FiltersDialog } from './FiltersDialog';
import { useResultsParams } from './useResultsParams';
import styles from './ResultsScreen.module.css';

/** One screen for category browsing and text search (Step 3, SPEC §4). */
export function ResultsScreen() {
  const { q, category, filters, filtersOpen, setFilters, openFilters, closeFilters } =
    useResultsParams();
  const { data: categories = [] } = useCategories();
  const categoryInfo = categories.find((c) => c.id === category);
  const results = useSearch({ q, category, filters, limit: 50 });
  const activeCount = countActiveFilters(filters);

  const heading = q
    ? `“${q}”`
    : (categoryInfo?.name ?? (category ? 'Category' : 'All restaurants'));
  useDocumentTitle(q ? `Results for ${q}` : heading);

  return (
    <div className={styles.screen}>
      <ScreenHeader
        title={
          <>
            <h1 className="visually-hidden">{q ? `Results for ${q}` : heading}</h1>
            {q ? (
              <Link to={`/search?q=${encodeURIComponent(q)}`} className={styles.pill}>
                <span className={styles.pillText}>{q}</span>
                <span className="visually-hidden">, edit search</span>
              </Link>
            ) : (
              <CategoryPicker categories={categories} current={categoryInfo} />
            )}
          </>
        }
        actions={
          <>
            <IconLink
              to={q ? `/search?q=${encodeURIComponent(q)}` : '/search'}
              variant="dark"
              label="Search"
            >
              <SearchIcon />
            </IconLink>
            <IconButton
              label={activeCount ? `Filters, ${activeCount} active` : 'Filters'}
              badge={activeCount}
              onClick={openFilters}
            >
              <FilterIcon />
            </IconButton>
          </>
        }
      />

      <div className={styles.body}>
        {activeCount > 0 ? <ActiveFilters filters={filters} onChange={setFilters} /> : null}

        {results.isPending ? (
          <ResultsSkeleton />
        ) : results.isError && !results.data ? (
          <ErrorState error={results.error} what="results" onRetry={() => results.refetch()} />
        ) : results.data.dishes.length === 0 && results.data.restaurants.length === 0 ? (
          <NoResults
            query={q}
            hasFilters={activeCount > 0}
            totalWithoutFilters={results.data.totalWithoutFilters}
            onClearFilters={() => setFilters(EMPTY_FILTERS)}
            categories={categories}
          />
        ) : (
          // Previous results stay visible (dimmed) while new filters load.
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
                  title={
                    q ? 'Dishes' : `Popular ${categoryInfo ? plural(categoryInfo.name) : 'Dishes'}`
                  }
                >
                  <DishGrid dishes={results.data.dishes.slice(0, 8)} />
                </Section>
              ) : null}
              {results.data.restaurants.length > 0 ? (
                <Section
                  id="restaurants"
                  title={category || q ? 'Open Restaurants' : 'Restaurants'}
                >
                  <RestaurantList restaurants={results.data.restaurants} />
                </Section>
              ) : null}
            </div>
          </div>
        )}
      </div>

      <FiltersDialog
        open={filtersOpen}
        initial={filters}
        onApply={setFilters}
        onClose={closeFilters}
      />
    </div>
  );
}

/** The "BURGER ▾" pill: switches category without leaving the screen. */
function CategoryPicker({
  categories,
  current,
}: {
  categories: Category[];
  current: Category | undefined;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={styles.pill} onClick={() => setOpen(true)}>
        <span className={styles.pillText}>{current?.name ?? 'All'}</span>
        <CaretDownIcon size={18} className={styles.caret} />
        <span className="visually-hidden">, change category</span>
      </button>
      <Dialog open={open} onOpenChange={setOpen} title="Choose a category" variant="sheet">
        <CategoryChips
          categories={categories}
          selectedId={current?.id ?? null}
          onNavigate={() => setOpen(false)}
        />
      </Dialog>
    </>
  );
}

function ActiveFilters({
  filters,
  onChange,
}: {
  filters: RestaurantFilters;
  onChange: (next: RestaurantFilters) => void;
}) {
  return (
    <ul className={styles.activeFilters} aria-label="Active filters">
      {activeFilterLabels(filters).map(({ key, label, remove }) => (
        <li key={key}>
          <button
            type="button"
            className={styles.activeFilter}
            aria-label={`Remove filter: ${label}`}
            onClick={() => onChange(remove(filters))}
          >
            {label}
            <CloseIcon size={14} />
          </button>
        </li>
      ))}
      <li>
        <Button variant="text" onClick={() => onChange(EMPTY_FILTERS)}>
          Clear all
        </Button>
      </li>
    </ul>
  );
}

function NoResults({
  query,
  hasFilters,
  totalWithoutFilters,
  onClearFilters,
  categories,
}: {
  query: string | null;
  hasFilters: boolean;
  totalWithoutFilters: number;
  onClearFilters: () => void;
  categories: Category[];
}) {
  return (
    <div className={styles.noResults}>
      <StatusPanel
        icon={<NoResultsIcon />}
        title={query ? `No results for “${query}”` : 'Nothing matches these filters'}
        actions={
          hasFilters && totalWithoutFilters > 0 ? (
            <Button variant="secondary" onClick={onClearFilters}>
              Clear filters to see {totalWithoutFilters}{' '}
              {totalWithoutFilters === 1 ? 'result' : 'results'}
            </Button>
          ) : null
        }
      >
        {hasFilters
          ? 'Try removing a filter or two.'
          : 'Check the spelling, or try one of these categories.'}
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
