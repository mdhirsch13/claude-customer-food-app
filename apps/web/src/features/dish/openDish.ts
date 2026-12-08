import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useEffect, useRef, type PointerEvent } from 'react';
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
  return withPicture(queryClient.fetchQuery(dishQuery(dishId)));
}

/** Waits for a dish's picture to be decoded too. Never rejects. */
function withPicture(load: Promise<{ dish: { image: { url: string | null } } }>): Promise<void> {
  return load
    .then(({ dish }) => (dish.image.url ? decodeImage(dish.image.url) : undefined))
    .catch(() => {});
}

let appRendered = false;

/** Called once the app has first rendered. Until then, loaders run for the page load itself. */
export function markAppRendered() {
  appRendered = true;
}

/**
 * The dish route's loader. The router switches screens, and starts the view
 * transition, only once this settles. Waiting for the dish here means the new
 * page is captured with its content and picture in place, instead of as a
 * skeleton that then jumps to the real page mid-animation. If the dish is slow
 * (or fails), the page opens after the budget and the screen's own loading and
 * error states take over.
 */
export function dishLoader(queryClient: QueryClient, isFirstLoad = () => !appRendered) {
  return async ({ params }: LoaderFunctionArgs): Promise<null> => {
    // A deep link has no transition to protect, and the page stays blank
    // until loaders settle, so it shows the screen's skeleton at once instead.
    if (params.dishId && isFirstLoad()) {
      void prefetchDish(queryClient, params.dishId);
    } else if (params.dishId) {
      // A cached dish opens at once, even a stale one (Back, or reopening it
      // later, or offline); it refreshes in the background.
      const ready = withPicture(
        queryClient.ensureQueryData({ ...dishQuery(params.dishId), revalidateIfStale: true }),
      );
      await Promise.race([
        ready,
        new Promise((resolve) => setTimeout(resolve, DISH_OPEN_BUDGET_MS)),
      ]);
    }
    return null;
  };
}

/** How long a mouse must rest on a dish link before it counts as interest. */
export const HOVER_INTENT_MS = 80;

/**
 * Props for a link to a dish: fetch it when a mouse rests on it, or when it's
 * focused or pressed. A mouse sweeping across the grid, or a finger touching a
 * card (touch fires pointerenter too), doesn't count as a hover. On a phone the
 * press comes a moment before the tap's click, which is often enough on its own.
 */
export function useDishLinkPrefetch(dishId: string) {
  const queryClient = useQueryClient();
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(hoverTimer.current), []);
  const prefetch = () => void prefetchDish(queryClient, dishId);
  return {
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      clearTimeout(hoverTimer.current);
      hoverTimer.current = setTimeout(prefetch, HOVER_INTENT_MS);
    },
    onPointerLeave: () => clearTimeout(hoverTimer.current),
    onFocus: prefetch,
    onPointerDown: prefetch,
  };
}
