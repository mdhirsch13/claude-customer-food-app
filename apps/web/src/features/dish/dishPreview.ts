/**
 * What a dish card hands the dish page as it opens, so the page can show the
 * same picture straight away while the rest loads. The picture then moves
 * from the card into the page's hero (SPEC §11, "expand from center out").
 */
export interface DishPreview {
  imageUrl: string | null;
  hint: string | string[];
}

/** The view-transition-name shared by the card's picture and the dish hero. */
export const DISH_IMAGE_TRANSITION = 'dish-image';

export function dishPreviewFrom(state: unknown): DishPreview | null {
  if (typeof state !== 'object' || state === null || !('dishPreview' in state)) return null;
  const preview = (state as { dishPreview: unknown }).dishPreview;
  if (typeof preview !== 'object' || preview === null) return null;
  const { imageUrl, hint } = preview as Record<string, unknown>;
  const validHint =
    typeof hint === 'string' || (Array.isArray(hint) && hint.every((h) => typeof h === 'string'));
  if ((imageUrl !== null && typeof imageUrl !== 'string') || !validHint) return null;
  return { imageUrl, hint: hint as string | string[] };
}
