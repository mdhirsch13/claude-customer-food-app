import type { DishDetail } from '@food/shared';
import { describe, expect, it } from 'vitest';
import {
  defaultSelection,
  missingRequiredGroups,
  selectionLabels,
  toggleOption,
  totalPriceCents,
  unitPriceCents,
} from './dishSelection';

const restaurant = {
  id: 'r',
  name: 'R',
  image: { url: '', alt: '' },
  cuisines: [],
  rating: 4,
  ratingCount: 1,
  deliveryFeeCents: 0,
  deliveryMinutes: { min: 10, max: 20 },
  priceLevel: 2 as const,
  isOpen: true,
  opensAt: null,
};

const pizza: DishDetail = {
  id: 'p',
  name: 'Pizza',
  tagline: '',
  description: '',
  image: { url: '', alt: '' },
  restaurant,
  priceCents: 1599,
  fromPrice: true,
  minPriceCents: 1199,
  defaultSizeId: 2,
  canQuickAdd: true,
  isSoldOut: false,
  rating: 4.5,
  sizes: [
    { id: 1, label: '10″', priceCents: 1199, isDefault: false },
    { id: 2, label: '14″', priceCents: 1599, isDefault: true },
  ],
  optionGroups: [
    {
      id: 10,
      name: 'Crust',
      selection: 'single',
      isRequired: true,
      maxSelected: 1,
      options: [
        { id: 100, name: 'Classic', priceCents: 0, isDefault: true, isAvailable: true },
        { id: 101, name: 'Gluten-free', priceCents: 200, isDefault: false, isAvailable: true },
      ],
    },
    {
      id: 20,
      name: 'Extras',
      selection: 'multi',
      isRequired: false,
      maxSelected: 2,
      options: [
        { id: 200, name: 'Olives', priceCents: 150, isDefault: false, isAvailable: true },
        { id: 201, name: 'Mushrooms', priceCents: 150, isDefault: false, isAvailable: true },
        { id: 202, name: 'Basil', priceCents: 100, isDefault: false, isAvailable: true },
      ],
    },
  ],
  ingredients: [],
};

describe('dish selection', () => {
  it('starts from the default size and default options (D4)', () => {
    expect(defaultSelection(pizza)).toEqual({
      sizeId: 2,
      options: { 10: [100], 20: [] },
      quantity: 1,
    });
  });

  it('prices size plus options times quantity', () => {
    let s = defaultSelection(pizza);
    s = toggleOption(s, pizza.optionGroups[0]!, 101); // gluten-free +2.00
    s = toggleOption(s, pizza.optionGroups[1]!, 200); // olives +1.50
    s = { ...s, sizeId: 1, quantity: 2 };
    expect(unitPriceCents(pizza, s)).toBe(1199 + 200 + 150);
    expect(totalPriceCents(pizza, s)).toBe((1199 + 200 + 150) * 2);
  });

  it('keeps a required single choice selected when tapped again', () => {
    const s = toggleOption(defaultSelection(pizza), pizza.optionGroups[0]!, 100);
    expect(s.options[10]).toEqual([100]);
  });

  it('stops at the multi-select limit', () => {
    const extras = pizza.optionGroups[1]!;
    let s = defaultSelection(pizza);
    s = toggleOption(s, extras, 200);
    s = toggleOption(s, extras, 201);
    s = toggleOption(s, extras, 202);
    expect(s.options[20]).toEqual([200, 201]);
  });

  it('names the chosen size and options for the cart', () => {
    const selection = { sizeId: 1, options: { 10: [101], 20: [202] }, quantity: 1 };
    expect(selectionLabels(pizza, selection)).toEqual({
      sizeLabel: '10″',
      optionNames: ['Gluten-free', 'Basil'],
    });
  });

  it('reports required groups with nothing chosen', () => {
    const s = { ...defaultSelection(pizza), options: { 10: [], 20: [] } };
    expect(missingRequiredGroups(pizza, s).map((g) => g.name)).toEqual(['Crust']);
  });
});
