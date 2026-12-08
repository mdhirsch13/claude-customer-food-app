import { EMPTY_FILTERS } from '@food/shared';
import { useSearch } from '../../api/catalog';
import { countOf } from '../../lib/text';
import { Button } from '../../ui/Button';
import { SearchIcon } from '../../ui/icons';
import { SuggestionList, SuggestionSkeleton } from './SearchSuggestions';
import styles from './LiveSuggestions.module.css';

/**
 * Suggestions follow the debounced query; "See all" follows what's typed now,
 * so a quick tap never searches for stale text.
 */
export function LiveSuggestions({
  query,
  typed,
  onSeeAll,
}: {
  query: string;
  typed: string;
  onSeeAll: () => void;
}) {
  const { data, isPending, isError, isFetching, refetch } = useSearch({
    q: query,
    category: null,
    filters: EMPTY_FILTERS,
    limit: 5,
  });
  const empty = data && data.restaurants.length === 0 && data.dishes.length === 0;

  return (
    <div className={styles.live} aria-busy={isFetching}>
      {/* Announces what's shown as it changes, without stealing focus. Suggestions are
          capped (limit 5), so these are counts shown, not totals. */}
      <p className="visually-hidden" role="status">
        {data && !isFetching
          ? `Showing ${countOf(data.restaurants.length, 'restaurant')} and ${countOf(data.dishes.length, 'dish')} for ${query}`
          : ''}
      </p>
      {isPending ? (
        <SuggestionSkeleton />
      ) : isError ? (
        <p className={styles.inlineNote}>
          Couldn't load suggestions. Press Enter to search anyway.{' '}
          <Button variant="text" onClick={() => refetch()}>
            Try again
          </Button>
        </p>
      ) : empty ? (
        <p className={styles.inlineNote}>No matches for “{query}”. Press Enter to search anyway.</p>
      ) : (
        <SuggestionList restaurants={data.restaurants} dishes={data.dishes} />
      )}
      <button type="button" className={styles.seeAll} onClick={onSeeAll}>
        <SearchIcon size={18} /> See all results for “{typed}”
      </button>
    </div>
  );
}
