import { useNavigate } from 'react-router';
import { useCategories } from '../../api/catalog';
import { useRecentKeywords } from '../../lib/recentKeywords';

/**
 * Runs a search from any search field: remembers the keyword, and an exact
 * category name opens the category view, as in the mock's "Burger" flow.
 */
export function useSubmitSearch() {
  const navigate = useNavigate();
  const recents = useRecentKeywords();
  const { data: categories = [] } = useCategories();

  function submit(keyword: string, { replace = false } = {}) {
    const trimmed = keyword.trim();
    if (!trimmed) return false;
    recents.add(trimmed);
    const category = categories.find((c) => c.name.toLowerCase() === trimmed.toLowerCase());
    navigate(
      category ? `/results?category=${category.id}` : `/results?q=${encodeURIComponent(trimmed)}`,
      { replace },
    );
    return true;
  }

  return { submit, recents };
}
