import { readFilters, writeFilters, type RestaurantFilters } from '@food/shared';
import { useSearchParams } from 'react-router';

/**
 * Results state lives in the URL (SPEC §7): category, query, filters, and
 * whether the Filters dialog is open, so Back closes the dialog and any
 * result page can be shared or reloaded.
 */
export function useResultsParams() {
  const [params, setParams] = useSearchParams();
  const filters = readFilters(params);

  return {
    q: params.get('q'),
    category: params.get('category'),
    filters,
    filtersOpen: params.get('filters') === 'open',

    setFilters(next: RestaurantFilters) {
      const updated = writeFilters(params, next);
      updated.delete('filters');
      // Applying replaces the "dialog open" entry, so Back doesn't reopen the dialog.
      setParams(updated, { replace: params.get('filters') === 'open' });
    },
    openFilters() {
      const updated = new URLSearchParams(params);
      updated.set('filters', 'open');
      setParams(updated);
    },
    closeFilters() {
      const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
      if (idx > 0) {
        // Opened with a push, so going back closes it and keeps history tidy.
        window.history.back();
      } else {
        // Opened from a shared link: just drop the flag.
        const updated = new URLSearchParams(params);
        updated.delete('filters');
        setParams(updated, { replace: true });
      }
    },
  };
}
