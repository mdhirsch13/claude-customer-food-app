/**
 * Pure helpers for the dish screen's size/option choices. The server stays
 * the authority on price at checkout (SPEC §1); this is only for display.
 */
import { choiceLabel, type DishDetail, type DishOptionGroup } from '@food/shared';
import type { CartAction } from '../cart/cart';

export interface DishSelection {
  sizeId: number | null;
  /** Selected option ids per group id. */
  options: Record<number, number[]>;
  quantity: number;
}

/** Defaults: default size, default available options, quantity 1 (D4). */
export function defaultSelection(dish: DishDetail): DishSelection {
  const options: Record<number, number[]> = {};
  for (const group of dish.optionGroups) {
    options[group.id] = group.options.filter((o) => o.isDefault && o.isAvailable).map((o) => o.id);
  }
  return { sizeId: dish.defaultSizeId, options, quantity: 1 };
}

export function toggleOption(
  selection: DishSelection,
  group: DishOptionGroup,
  optionId: number,
): DishSelection {
  const current = selection.options[group.id] ?? [];
  let next: number[];
  if (group.selection === 'single') {
    // Optional single-choice groups can be cleared by tapping again.
    next = current.includes(optionId) && !group.isRequired ? [] : [optionId];
  } else if (current.includes(optionId)) {
    next = current.filter((id) => id !== optionId);
  } else if (current.length >= group.maxSelected) {
    return selection; // at the limit: ignore (the UI disables the rest)
  } else {
    next = [...current, optionId];
  }
  return { ...selection, options: { ...selection.options, [group.id]: next } };
}

export function missingRequiredGroups(
  dish: DishDetail,
  selection: DishSelection,
): DishOptionGroup[] {
  return dish.optionGroups.filter(
    (g) => g.isRequired && (selection.options[g.id] ?? []).length === 0,
  );
}

export function unitPriceCents(dish: DishDetail, selection: DishSelection): number {
  const size = dish.sizes.find((s) => s.id === selection.sizeId);
  const base = size?.priceCents ?? dish.priceCents;
  const extras = dish.optionGroups
    .flatMap((g) => g.options)
    .filter((o) => Object.values(selection.options).some((ids) => ids.includes(o.id)))
    .reduce((sum, o) => sum + o.priceCents, 0);
  return base + extras;
}

/** The chosen size label and option labels ("Crust: Classic", "Bacon"), e.g. for a cart line. */
export function selectionLabels(
  dish: DishDetail,
  selection: DishSelection,
): { sizeLabel: string | null; optionNames: string[] } {
  const size = dish.sizes.find((s) => s.id === selection.sizeId);
  const chosen = new Set(Object.values(selection.options).flat());
  const optionNames = dish.optionGroups.flatMap((g) =>
    g.options.filter((o) => chosen.has(o.id)).map((o) => choiceLabel(g, o.name)),
  );
  return { sizeLabel: size?.label ?? null, optionNames };
}

export function totalPriceCents(dish: DishDetail, selection: DishSelection): number {
  return unitPriceCents(dish, selection) * selection.quantity;
}

/** The cart add for this dish and these choices, with the snapshot the cart shows. */
export function cartAddAction(
  dish: DishDetail,
  selection: DishSelection,
): Extract<CartAction, { type: 'add' }> {
  return {
    type: 'add',
    restaurant: { id: dish.restaurant.id, name: dish.restaurant.name },
    line: {
      dishId: dish.id,
      sizeId: selection.sizeId,
      optionIds: Object.values(selection.options).flat(),
      quantity: selection.quantity,
      snapshot: {
        name: dish.name,
        imageUrl: dish.image.url,
        ...selectionLabels(dish, selection),
        unitPriceCents: unitPriceCents(dish, selection),
      },
    },
  };
}
