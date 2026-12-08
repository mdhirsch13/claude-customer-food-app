import type { DishSummary } from '@food/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { dishQuery } from '../../api/catalog';
import { useOverlayNavigate } from '../../app/overlay';
import { cartAddAction, defaultSelection, missingRequiredGroups } from '../dish/dishSelection';
import { showCartFeedback } from './cartFeedback';
import { useAddToCart } from './useAddToCart';

/**
 * Quick add "+" (D4): adds a dish with its default size and options, quantity 1.
 * A dish that needs a choice first opens its details instead. The card only
 * has a summary, so the full dish is fetched (and cached for its screen).
 * Render `confirmDialog` once next to the cards.
 */
export function useQuickAdd() {
  const queryClient = useQueryClient();
  // On desktop the details open as a modal over this screen (SPEC §10).
  const navigate = useOverlayNavigate();
  const { add, confirmDialog } = useAddToCart();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function quickAdd(summary: DishSummary) {
    const openDetails = () => navigate(`/dishes/${summary.id}`);
    if (!summary.canQuickAdd) return openDetails();
    setLoadingId(summary.id);
    try {
      const { dish } = await queryClient.fetchQuery(dishQuery(summary.id));
      const selection = defaultSelection(dish);
      // Things may have changed since the list loaded; the details say why.
      if (
        dish.isSoldOut ||
        !dish.restaurant.isOpen ||
        missingRequiredGroups(dish, selection).length
      )
        return openDetails();
      add(cartAddAction(dish, selection));
    } catch {
      showCartFeedback({
        status: 'failed',
        message: `Couldn't add ${summary.name}. Check your connection and try again.`,
        item: { name: summary.name, imageUrl: summary.image.url },
      });
    } finally {
      setLoadingId(null);
    }
  }

  return { quickAdd, loadingId, confirmDialog };
}
