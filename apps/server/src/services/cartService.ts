/**
 * Prices a cart (SPEC §1, §6). The cart lives on the device; this checks it
 * against the catalog as it is now and says what stops it being ordered.
 * Stateless: nothing is stored.
 */
import { choiceLabel } from '@food/shared';
import type {
  ErrorCode,
  LineProblem,
  QuoteItem,
  QuoteLine,
  QuoteRequest,
  QuoteResponse,
} from '@food/shared';
import type {
  CatalogRepository,
  DishRow,
  OptionGroupRow,
  OptionRow,
  SizeRow,
} from '../db/repositories/catalogRepository';
import { notFound } from '../http/errors';
import { bool, groupBy, type PhotoUrl } from './rows';

interface DishCatalog {
  dish: DishRow;
  sizes: SizeRow[];
  groups: OptionGroupRow[];
  optionsById: Map<number, OptionRow>;
}

/** True when the chosen options exist, are available and follow each group's rules. */
function optionsAreValid(entry: DishCatalog, optionIds: number[]): boolean {
  if (new Set(optionIds).size !== optionIds.length) return false;
  const chosenByGroup = new Map<number, number>();
  for (const id of optionIds) {
    const option = entry.optionsById.get(id);
    if (!option || !bool(option.is_available)) return false;
    chosenByGroup.set(option.group_id, (chosenByGroup.get(option.group_id) ?? 0) + 1);
  }
  return entry.groups.every((group) => {
    const count = chosenByGroup.get(group.id) ?? 0;
    const max = group.selection === 'single' ? 1 : group.max_selected;
    return count <= max && (!bool(group.is_required) || count > 0);
  });
}

/** Problems come in this order: a missing dish hides everything else about it. */
function lineProblem(
  entry: DishCatalog | undefined,
  item: QuoteItem,
  size: SizeRow | undefined,
): LineProblem | null {
  if (!entry) return 'NOT_FOUND';
  if (bool(entry.dish.is_sold_out)) return 'SOLD_OUT';
  const sizeOk = entry.sizes.length > 0 ? size !== undefined : item.sizeId === null;
  if (!sizeOk) return 'SIZE_UNAVAILABLE';
  if (!optionsAreValid(entry, item.optionIds)) return 'OPTION_UNAVAILABLE';
  return null;
}

const PROBLEM_CODES: Record<LineProblem, ErrorCode> = {
  NOT_FOUND: 'NOT_FOUND',
  SOLD_OUT: 'ITEM_SOLD_OUT',
  SIZE_UNAVAILABLE: 'OPTION_UNAVAILABLE',
  OPTION_UNAVAILABLE: 'OPTION_UNAVAILABLE',
};

/** How a chosen option reads off the dish page ("Doneness: Medium", "Bacon"). */
function optionLabel(entry: DishCatalog | undefined, option: OptionRow): string {
  const group = entry?.groups.find((g) => g.id === option.group_id);
  return group ? choiceLabel(group, option.name) : option.name;
}

/** The first chosen option that still exists but can't be had, if any. */
function unavailableOptionName(entry: DishCatalog | undefined, optionIds: number[]) {
  const option = optionIds
    .map((id) => entry?.optionsById.get(id))
    .find((o) => o !== undefined && !bool(o.is_available));
  return option ? optionLabel(entry, option) : undefined;
}

function problemMessage(line: QuoteLine, entry: DishCatalog | undefined): string {
  switch (line.problem) {
    case 'NOT_FOUND':
      return 'An item in your cart is no longer on the menu. Remove it to continue.';
    case 'SOLD_OUT':
      return `${line.name} is sold out. Remove it to continue.`;
    case 'SIZE_UNAVAILABLE':
      return `The size you picked for ${line.name} is no longer available. Remove it and add it again.`;
    default: {
      const option = unavailableOptionName(entry, line.optionIds);
      return option
        ? `${option} is no longer available for ${line.name}. Remove it and add it again.`
        : `Some choices for ${line.name} are no longer available. Remove it and add it again.`;
    }
  }
}

export function createCartService(repo: CatalogRepository, photoUrl: PhotoUrl) {
  /** Everything needed to price these dishes, in four queries whatever the cart size. */
  function loadDishes(restaurantId: string, dishIds: string[]): Map<string, DishCatalog> {
    // A dish from another restaurant is treated as not on this menu.
    const dishes = repo.getDishes(dishIds).filter((d) => d.restaurant_id === restaurantId);
    const ids = dishes.map((d) => d.id);
    const sizesByDish = groupBy(repo.listSizes(ids), (s) => s.dish_id);
    const groups = repo.listOptionGroups(ids);
    const groupsByDish = groupBy(groups, (g) => g.dish_id);
    const groupDish = new Map(groups.map((g) => [g.id, g.dish_id]));
    const optionsByDish = groupBy(repo.listOptions(groups.map((g) => g.id)), (o) =>
      groupDish.get(o.group_id)!,
    );
    return new Map(
      dishes.map((dish) => [
        dish.id,
        {
          dish,
          sizes: sizesByDish.get(dish.id) ?? [],
          groups: groupsByDish.get(dish.id) ?? [],
          optionsById: new Map((optionsByDish.get(dish.id) ?? []).map((o) => [o.id, o])),
        },
      ]),
    );
  }

  function priceLine(entry: DishCatalog | undefined, item: QuoteItem): QuoteLine {
    const size = entry?.sizes.find((s) => s.id === item.sizeId);
    const problem = lineProblem(entry, item, size);
    const options = item.optionIds
      .map((id) => entry?.optionsById.get(id))
      .filter((o): o is OptionRow => o !== undefined);
    const unitPriceCents = entry
      ? (size?.price_cents ?? entry.dish.base_price_cents) +
        options.reduce((sum, o) => sum + o.price_cents, 0)
      : 0;
    return {
      dishId: item.dishId,
      sizeId: item.sizeId,
      optionIds: item.optionIds,
      name: entry?.dish.name ?? 'Unavailable item',
      sizeLabel: size?.label ?? null,
      optionNames: options.map((o) => optionLabel(entry, o)),
      imageUrl: entry ? photoUrl(entry.dish.image_url) : null,
      unitPriceCents,
      quantity: item.quantity,
      lineTotalCents: problem ? 0 : unitPriceCents * item.quantity,
      problem,
    };
  }

  return {
    quote(request: QuoteRequest): QuoteResponse {
      const restaurant = repo.getRestaurant(request.restaurantId);
      if (!restaurant) throw notFound('Restaurant');

      const dishes = loadDishes(restaurant.id, [...new Set(request.items.map((i) => i.dishId))]);
      const lines = request.items.map((item) => priceLine(dishes.get(item.dishId), item));

      const isOpen = bool(restaurant.is_open);
      const opensAt = isOpen ? null : restaurant.opens_at;
      const offersDelivery = bool(restaurant.offers_delivery);
      const offersPickup = bool(restaurant.offers_pickup);
      const problems: QuoteResponse['problems'] = [];
      if (!isOpen) {
        problems.push({
          code: 'RESTAURANT_CLOSED',
          message: `${restaurant.name} is closed.${opensAt ? ` It opens again at ${opensAt}.` : ''}`,
          lineIndex: null,
        });
      }
      const offered = request.fulfillment === 'delivery' ? offersDelivery : offersPickup;
      if (!offered) {
        problems.push({
          code: 'FULFILLMENT_UNAVAILABLE',
          message: `${restaurant.name} doesn't offer ${request.fulfillment === 'delivery' ? 'delivery' : 'pickup'}.`,
          lineIndex: null,
        });
      }
      lines.forEach((line, lineIndex) => {
        if (line.problem) {
          problems.push({
            code: PROBLEM_CODES[line.problem],
            message: problemMessage(line, dishes.get(line.dishId)),
            lineIndex,
          });
        }
      });

      const subtotalCents = lines.reduce((sum, l) => sum + l.lineTotalCents, 0);
      // No fee for pickup, or when nothing in the cart can be ordered.
      const hasOrderableLine = lines.some((l) => l.problem === null);
      const deliveryFeeCents =
        request.fulfillment === 'delivery' && hasOrderableLine ? restaurant.delivery_fee_cents : 0;
      return {
        lines,
        subtotalCents,
        deliveryFeeCents,
        totalCents: subtotalCents + deliveryFeeCents,
        restaurant: {
          id: restaurant.id,
          name: restaurant.name,
          isOpen,
          opensAt,
          offersDelivery,
          offersPickup,
        },
        canPlaceOrder: problems.length === 0,
        problems,
      };
    },
  };
}

export type CartService = ReturnType<typeof createCartService>;
