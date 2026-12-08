/** A sample dish for tests: two sizes, a required crust and optional extras. */
import type { DishDetail } from '@food/shared';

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

export const pizza: DishDetail = {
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
