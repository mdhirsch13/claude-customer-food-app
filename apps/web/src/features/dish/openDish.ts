import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import type { LoaderFunctionArgs } from 'react-router';
import { dishQuery } from '../../api/catalog';

/**
 * How long opening a dish may wait for its data and picture before the page
 * switches anyway and shows its skeleton. Long enough for a normal response,
 * short enough that a tap never feels ignored on a slow network.
 */
export const DISH_OPEN_BUDGET_MS = 400;

/** Fetches a picture and decodes it, so it can be drawn on the very next frame. Never rejects. */
function decodeImage(url: string): Promise<void> {
  const img = new Image();
  img.src = url;
  return img.decode().catch(() => {});
}

/**
 * Starts fetching a dish and its picture. Called when a dish link is pointed
 * at, focused or pressed, so the data is usually there by the time it's tapped.
 * Safe to call often: a fresh cached dish isn't fetched again.
 */
export function prefetchDish(queryClient: QueryClient, dishId: string): Promise<void> {
  return queryClient
    .fetchQuery(dishQuery(dishId))
    .then(({ dish }) => (dish.image.url ? decodeImage(dish.image.url) : undefined))
    .catch(() => {});
}

/**
 * The dish route's loader. The router switches screens, and starts the view
 * transition, only once this settles. Waiting for the dish here means the new
 * page is captured with its content and picture in place, instead of as a
 * skeleton that then jumps to the real page mid-animation. If the dish is slow
 * (or fails), the page opens after the budget and the screen's own loading and
 * error states take over.
 */
export function dishLoader(queryClient: QueryClient) {
  return async ({ params }: LoaderFunctionArgs): Promise<null> => {
    if (params.dishId) {
      await Promise.race([
        prefetchDish(queryClient, params.dishId),
        new Promise((resolve) => setTimeout(resolve, DISH_OPEN_BUDGET_MS)),
      ]);
    }
    return null;
  };
}

/**
 * Props for a link to a dish: fetch it when the link is hovered, focused or
 * pressed. On a phone the press comes a moment before the tap's click, which
 * is often enough on its own.
 */
export function useDishLinkPrefetch(dishId: string) {
  const queryClient = useQueryClient();
  const prefetch = () => void prefetchDish(queryClient, dishId);
  return { onPointerEnter: prefetch, onFocus: prefetch, onPointerDown: prefetch };
}
