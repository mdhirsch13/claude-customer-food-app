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
import { ButtonLink } from '../../ui/ButtonLink';
import { Dialog } from '../../ui/Dialog';
import { Button } from '../../ui/Button';
import { CaretDownIcon, CloseIcon, FilterIcon, SearchIcon } from '../../ui/icons';
import { IconButton, IconLink } from '../../ui/IconButton';
import { Section } from '../../ui/Section';
import { LoadingRegion, Skeleton } from '../../ui/Skeleton';
import { ErrorState, StatusPanel } from '../../ui/StatusPanel';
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
  const { data: categories = [], isSuccess: categoriesLoaded } = useCategories();
  const categoryInfo = categories.find((c) => c.id === category);
  const unknownCategory = category !== null && categoriesLoaded && !categoryInfo;
  const results = useSearch({ q, category, filters, limit: 50 });
  const activeCount = countActiveFilters(filters);

  const heading = q
    ? `Results for ${q}`
    : (categoryInfo?.name ?? (category ? 'Category' : 'All restaurants'));
  useDocumentTitle(heading);
  const searchHref = q ? `/search?q=${encodeURIComponent(q)}` : '/search';

  return (
    <div className={styles.screen}>
      <ScreenHeader
        title={
          <>
            <h1 className="visually-hidden">{heading}</h1>
            {q ? (
              <Link to={searchHref} className={styles.pill}>
                <span className={styles.pillText}>{q}</span>
                <span className="visually-hidden">, edit search</span>
              </Link>
            ) : (
              <CategoryPicker
                categories={categories}
                currentId={category}
                label={categoryInfo?.name ?? (category ? 'Category' : 'All')}
              />
            )}
          </>
        }
        actions={
          <>
            {/* On desktop the top bar's search field does this. */}
            <IconLink to={searchHref} variant="dark" label="Search" className="phone-only">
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
          <NoResults
            query={q}
            hasFilters={activeCount > 0}
            totalWithoutFilters={results.data.totalWithoutFilters}
            onClearFilters={() => setFilters(EMPTY_FILTERS)}
            categories={categories}
          />
        ) : (
          // Previous results stay visible (dimmed) while new filters or a new category load.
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
          layout="wrap"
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
  // Clearing filters is the next step only when it would bring results back;
  // otherwise point to the categories, as with no filters at all.
  const clearingHelps = hasFilters && totalWithoutFilters > 0;
  return (
    <div className={styles.noResults}>
      <StatusPanel
        icon={<SearchIcon size={28} />}
        title={
          query
            ? `No results for “${query}”`
            : hasFilters
              ? 'Nothing matches these filters'
              : 'Nothing here yet'
        }
        actions={
          clearingHelps ? (
            <Button variant="secondary" onClick={onClearFilters}>
              Clear filters to see {totalWithoutFilters}{' '}
              {totalWithoutFilters === 1 ? 'result' : 'results'}
            </Button>
          ) : null
        }
      >
        {clearingHelps
          ? 'Try removing a filter or two.'
          : query
            ? 'Check the spelling, or try one of these categories.'
            : 'Try one of these categories.'}
      </StatusPanel>
      {clearingHelps ? null : <CategoryChips categories={categories} includeAll={false} />}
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
