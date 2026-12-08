/**
 * Fictional seed catalog (SPEC §12). Restaurant names reuse the mock-ups.
 *
 * To keep this file readable, dishes are written once as templates per
 * category and each restaurant picks templates from the categories it
 * serves. Prices are then scaled by the restaurant's price level, so the
 * same "Classic Cheeseburger" costs more at a $$$ place.
 */

export interface SeedCategory {
  id: string;
  name: string;
}

export interface SeedIngredient {
  id: string;
  name: string;
  icon: string;
}

export interface SeedSize {
  label: string;
  priceCents: number;
  isDefault?: boolean;
}

export interface SeedOptionGroup {
  name: string;
  selection: 'single' | 'multi';
  isRequired: boolean;
  maxSelected?: number;
  options: { name: string; priceCents?: number; isDefault?: boolean }[];
}

export interface SeedDishTemplate {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  /** Used when the dish has no sizes (D5). */
  priceCents: number;
  /** Ingredient id, with `!` suffix when it is an allergen for this dish. */
  ingredients: string[];
  sizes?: SeedSize[];
  optionGroups?: SeedOptionGroup[];
}

export interface SeedRestaurant {
  id: string;
  name: string;
  description: string;
  rating: number;
  ratingCount: number;
  priceLevel: 1 | 2 | 3;
  deliveryFeeCents: number;
  deliveryMinutes: [min: number, max: number];
  offers: { delivery: boolean; pickup: boolean; offer: boolean; onlinePayment: boolean };
  isOpen: boolean;
  opensAt?: string;
  /** Category ids, in the order the menu chips appear. */
  categories: string[];
  /** Template slugs to put on the menu. */
  dishes: string[];
  /** Template slugs marked popular at this restaurant. */
  popular: string[];
  /** Template slugs that are sold out at this restaurant. */
  soldOut?: string[];
}

export const categories: SeedCategory[] = [
  { id: 'burger', name: 'Burger' },
  { id: 'pizza', name: 'Pizza' },
  { id: 'hot-dog', name: 'Hot Dog' },
  { id: 'sandwich', name: 'Sandwich' },
  { id: 'chicken', name: 'Chicken' },
  { id: 'salad', name: 'Salad' },
  { id: 'dessert', name: 'Dessert' },
  { id: 'drinks', name: 'Drinks' },
];

export const ingredients: SeedIngredient[] = [
  { id: 'beef', name: 'Beef', icon: '🥩' },
  { id: 'chicken', name: 'Chicken', icon: '🍗' },
  { id: 'bacon', name: 'Bacon', icon: '🥓' },
  { id: 'lettuce', name: 'Lettuce', icon: '🥬' },
  { id: 'tomato', name: 'Tomato', icon: '🍅' },
  { id: 'onion', name: 'Onion', icon: '🧅' },
  { id: 'garlic', name: 'Garlic', icon: '🧄' },
  { id: 'peppers', name: 'Peppers', icon: '🌶️' },
  { id: 'pickles', name: 'Pickles', icon: '🥒' },
  { id: 'mushroom', name: 'Mushroom', icon: '🍄' },
  { id: 'basil', name: 'Basil', icon: '🌿' },
  { id: 'egg', name: 'Egg', icon: '🥚' },
  { id: 'avocado', name: 'Avocado', icon: '🥑' },
  { id: 'salt', name: 'Salt', icon: '🧂' },
  { id: 'milk', name: 'Milk', icon: '🥛' },
  { id: 'chocolate', name: 'Chocolate', icon: '🍫' },
  { id: 'strawberry', name: 'Strawberry', icon: '🍓' },
  { id: 'lemon', name: 'Lemon', icon: '🍋' },
  { id: 'coffee', name: 'Coffee', icon: '☕' },
  { id: 'ice', name: 'Ice', icon: '🧊' },
  { id: 'pork', name: 'Pork', icon: '🐖' },
  { id: 'turkey', name: 'Turkey', icon: '🦃' },
  { id: 'wheat', name: 'Wheat', icon: '🌾' },
  { id: 'fish', name: 'Fish', icon: '🐟' },
  { id: 'tree-nuts', name: 'Tree nuts', icon: '🌰' },
  { id: 'peanut', name: 'Peanut', icon: '🥜' },
  { id: 'olive', name: 'Olive', icon: '🫒' },
];

// ---- Shared option groups ----------------------------------------------

const burgerOptions: SeedOptionGroup[] = [
  {
    name: 'Doneness',
    selection: 'single',
    isRequired: true,
    options: [{ name: 'Medium rare' }, { name: 'Medium', isDefault: true }, { name: 'Well done' }],
  },
  {
    name: 'Extras',
    selection: 'multi',
    isRequired: false,
    maxSelected: 3,
    options: [
      { name: 'Bacon', priceCents: 200 },
      { name: 'Extra cheese', priceCents: 100 },
      { name: 'Avocado', priceCents: 150 },
      { name: 'Fried egg', priceCents: 125 },
    ],
  },
];

const pizzaSizes: SeedSize[] = [
  { label: '10″', priceCents: 1199 },
  { label: '14″', priceCents: 1599, isDefault: true },
  { label: '16″', priceCents: 1899 },
];

const pizzaOptions: SeedOptionGroup[] = [
  {
    name: 'Crust',
    selection: 'single',
    isRequired: true,
    options: [
      { name: 'Classic', isDefault: true },
      { name: 'Thin & crispy' },
      { name: 'Gluten-free', priceCents: 200 },
    ],
  },
  {
    name: 'Extra toppings',
    selection: 'multi',
    isRequired: false,
    maxSelected: 4,
    options: [
      { name: 'Mushrooms', priceCents: 150 },
      { name: 'Olives', priceCents: 150 },
      { name: 'Jalapeños', priceCents: 100 },
      { name: 'Extra mozzarella', priceCents: 200 },
    ],
  },
];

// ---- Dish templates by category ------------------------------------------

export const dishTemplates: Record<string, SeedDishTemplate[]> = {
  burger: [
    {
      slug: 'classic-cheeseburger',
      name: 'Classic Cheeseburger',
      tagline: 'Cheddar, pickles, house sauce',
      description:
        'A quarter-pound beef patty with melted cheddar, crunchy pickles, onion and our tangy house sauce on a toasted brioche bun.',
      priceCents: 1099,
      ingredients: ['beef', 'pickles', 'onion', 'wheat!', 'milk!', 'egg!'],
      optionGroups: burgerOptions,
    },
    {
      slug: 'smokin-burger',
      name: "Smokin' Burger",
      tagline: 'Smoked bacon, BBQ glaze',
      description:
        'Flame-grilled beef stacked with smoked bacon, aged cheddar, crispy onions and a sticky hickory BBQ glaze on a toasted brioche bun.',
      priceCents: 1299,
      ingredients: ['beef', 'bacon', 'pork', 'onion', 'wheat!', 'milk!', 'egg!'],
      optionGroups: burgerOptions,
    },
    {
      slug: 'rockin-burger',
      name: "Rockin' Burger",
      tagline: 'Double cheese, special sauce',
      description:
        'Two smashed patties, double American cheese, shredded lettuce, tomato and a peppery special sauce on a toasted brioche bun.',
      priceCents: 1349,
      ingredients: ['beef', 'lettuce', 'tomato', 'salt', 'wheat!', 'milk!', 'egg!'],
      optionGroups: burgerOptions,
    },
    {
      slug: 'spicy-jalapeno-burger',
      name: 'Spicy Jalapeño Burger',
      tagline: 'Pepper jack, fresh jalapeños',
      description:
        'Beef patty with pepper jack, fresh and pickled jalapeños, chipotle mayo and charred onions on a toasted brioche bun. Brings the heat.',
      priceCents: 1199,
      ingredients: ['beef', 'peppers', 'onion', 'wheat!', 'milk!', 'egg!'],
      optionGroups: burgerOptions,
    },
    {
      slug: 'mushroom-swiss-burger',
      name: 'Mushroom Swiss Burger',
      tagline: 'Sautéed mushrooms, Swiss',
      description:
        'Juicy beef topped with garlicky sautéed mushrooms and melted Swiss cheese on a toasted brioche bun.',
      priceCents: 1249,
      ingredients: ['beef', 'mushroom', 'garlic', 'wheat!', 'milk!', 'egg!'],
      optionGroups: burgerOptions,
    },
    {
      slug: 'veggie-burger',
      name: 'Garden Veggie Burger',
      tagline: 'Black bean patty, avocado',
      description:
        'House-made black bean and quinoa patty with avocado, lettuce, tomato and lemon-herb mayo on a toasted brioche bun.',
      priceCents: 1149,
      ingredients: ['avocado', 'lettuce', 'tomato', 'lemon', 'wheat!', 'milk!', 'egg!'],
      optionGroups: [burgerOptions[1]!],
    },
  ],
  pizza: [
    {
      slug: 'margherita-pizza',
      name: 'Margherita',
      tagline: 'Tomato, mozzarella, basil',
      description:
        'San Marzano tomato sauce, fresh mozzarella and basil on a blistered, slow-proofed crust.',
      priceCents: 1199,
      ingredients: ['tomato', 'basil', 'wheat!', 'milk!'],
      sizes: pizzaSizes,
      optionGroups: pizzaOptions,
    },
    {
      slug: 'pepperoni-pizza',
      name: 'Pepperoni',
      tagline: 'Crispy cup pepperoni',
      description:
        'Tomato sauce, mozzarella and a generous layer of cup-and-char pepperoni with a drizzle of hot honey.',
      priceCents: 1299,
      ingredients: ['tomato', 'pork', 'peppers', 'wheat!', 'milk!'],
      sizes: pizzaSizes.map((s) => ({ ...s, priceCents: s.priceCents + 150 })),
      optionGroups: pizzaOptions,
    },
    {
      slug: 'prosciutto-funghi-pizza',
      name: 'Prosciutto e Funghi',
      tagline: 'Ham, mushrooms, tomato',
      description:
        'Tomato sauce, fresh mozzarella, folds of cured ham and roasted mushrooms on a blistered crust.',
      priceCents: 1399,
      ingredients: ['tomato', 'pork', 'mushroom', 'garlic', 'wheat!', 'milk!'],
      sizes: pizzaSizes.map((s) => ({ ...s, priceCents: s.priceCents + 250 })),
      optionGroups: pizzaOptions,
    },
    {
      slug: 'bbq-chicken-pizza',
      name: 'BBQ Chicken Pizza',
      tagline: 'Smoky BBQ, red onion',
      description: 'BBQ sauce base, grilled chicken, red onion, smoked gouda and fresh cilantro.',
      priceCents: 1399,
      ingredients: ['chicken', 'onion', 'wheat!', 'milk!'],
      sizes: pizzaSizes.map((s) => ({ ...s, priceCents: s.priceCents + 200 })),
      optionGroups: pizzaOptions,
    },
    {
      slug: 'veggie-supreme-pizza',
      name: 'Veggie Supreme',
      tagline: 'Peppers, olives, mushrooms',
      description:
        'Roasted peppers, olives, mushrooms, red onion, tomato and mozzarella on a garlic-oil base.',
      priceCents: 1299,
      ingredients: ['peppers', 'olive', 'mushroom', 'onion', 'tomato', 'garlic', 'wheat!', 'milk!'],
      sizes: pizzaSizes.map((s) => ({ ...s, priceCents: s.priceCents + 100 })),
      optionGroups: pizzaOptions,
    },
  ],
  'hot-dog': [
    {
      slug: 'classic-hot-dog',
      name: 'Classic Hot Dog',
      tagline: 'Mustard, ketchup, relish',
      description: 'All-beef frank in a steamed bun with yellow mustard, ketchup and sweet relish.',
      priceCents: 599,
      ingredients: ['beef', 'pickles', 'wheat!'],
    },
    {
      slug: 'chili-cheese-dog',
      name: 'Chili Cheese Dog',
      tagline: 'Beef chili, cheddar',
      description:
        'Grilled all-beef frank smothered in slow-cooked beef chili and shredded cheddar.',
      priceCents: 799,
      ingredients: ['beef', 'onion', 'wheat!', 'milk!'],
    },
    {
      slug: 'chicago-dog',
      name: 'Chicago Dog',
      tagline: 'Dragged through the garden',
      description:
        'All-beef frank on a poppy-seed bun with mustard, relish, onion, tomato, pickle spear, sport peppers and celery salt.',
      priceCents: 749,
      ingredients: ['beef', 'tomato', 'pickles', 'peppers', 'onion', 'salt', 'wheat!'],
    },
    {
      slug: 'seattle-dog',
      name: 'Seattle Dog',
      tagline: 'Cream cheese, grilled onions',
      description:
        'Split and griddled all-beef frank with cream cheese, sweet grilled onions and sliced jalapeños on a toasted bun.',
      priceCents: 749,
      ingredients: ['beef', 'onion', 'peppers', 'wheat!', 'milk!'],
    },
    {
      slug: 'bratwurst',
      name: 'Beer Bratwurst',
      tagline: 'Sauerkraut, grain mustard',
      description:
        'Beer-simmered pork bratwurst on a pretzel roll with sauerkraut and grain mustard.',
      priceCents: 899,
      ingredients: ['pork', 'wheat!'],
    },
  ],
  sandwich: [
    {
      slug: 'club-sandwich',
      name: 'Triple Club',
      tagline: 'Turkey, bacon, avocado',
      description: 'Roast turkey, crispy bacon, avocado, lettuce and tomato on toasted sourdough.',
      priceCents: 1149,
      ingredients: ['turkey', 'bacon', 'pork', 'avocado', 'lettuce', 'tomato', 'wheat!'],
    },
    {
      slug: 'grilled-cheese',
      name: 'Ultimate Grilled Cheese',
      tagline: 'Three cheeses, sourdough',
      description: 'Cheddar, gruyère and mozzarella griddled golden on buttery sourdough.',
      priceCents: 849,
      ingredients: ['wheat!', 'milk!'],
    },
    {
      slug: 'philly-cheesesteak',
      name: 'Philly Cheesesteak',
      tagline: 'Shaved ribeye, provolone',
      description:
        'Shaved ribeye, caramelised onions, peppers and melted provolone in a hoagie roll.',
      priceCents: 1349,
      ingredients: ['beef', 'onion', 'peppers', 'wheat!', 'milk!'],
    },
    {
      slug: 'caprese-panini',
      name: 'Caprese Panini',
      tagline: 'Mozzarella, tomato, pesto',
      description:
        'Fresh mozzarella, ripe tomato and basil and pine nut pesto pressed in ciabatta.',
      priceCents: 999,
      ingredients: ['tomato', 'basil', 'garlic', 'wheat!', 'milk!', 'tree-nuts!'],
    },
  ],
  chicken: [
    {
      slug: 'buffalo-wings',
      name: 'Buffalo Wings',
      tagline: '8 wings, choose your sauce',
      description:
        'Crispy wings tossed in the sauce of your choice, with celery and blue cheese dip.',
      priceCents: 1199,
      ingredients: ['chicken', 'peppers', 'garlic', 'milk!'],
      optionGroups: [
        {
          // Required with no default: this dish can't be quick-added (D4).
          name: 'Sauce',
          selection: 'single',
          isRequired: true,
          options: [
            { name: 'Classic buffalo' },
            { name: 'Honey garlic' },
            { name: 'Lemon pepper' },
            { name: 'Nashville hot' },
          ],
        },
      ],
    },
    {
      slug: 'crispy-tenders',
      name: 'Crispy Tenders',
      tagline: 'Buttermilk-fried, 5 pieces',
      description: 'Buttermilk-brined chicken tenders, fried crisp, with honey mustard.',
      priceCents: 999,
      ingredients: ['chicken', 'salt', 'wheat!', 'milk!', 'egg!'],
    },
    {
      slug: 'fried-chicken-bucket',
      name: 'Fried Chicken Bucket',
      tagline: '8 pieces, family size',
      description: 'Eight pieces of southern fried chicken with two biscuits. Feeds three or four.',
      priceCents: 2299,
      ingredients: ['chicken', 'salt', 'garlic', 'wheat!', 'milk!', 'egg!'],
    },
    {
      slug: 'grilled-chicken-plate',
      name: 'Grilled Chicken & Rice',
      tagline: 'Herb chicken, garlic rice',
      description: 'Herb-marinated grilled chicken over garlic rice with a crisp side salad.',
      priceCents: 1249,
      ingredients: ['chicken', 'garlic', 'lemon', 'lettuce'],
    },
  ],
  salad: [
    {
      slug: 'caesar-salad',
      name: 'Caesar Salad',
      tagline: 'Romaine, parmesan, croutons',
      description:
        'Crisp romaine, shaved parmesan, garlic croutons and a creamy anchovy Caesar dressing.',
      priceCents: 949,
      ingredients: ['lettuce', 'garlic', 'wheat!', 'milk!', 'egg!', 'fish!'],
    },
    {
      slug: 'greek-salad',
      name: 'Greek Salad',
      tagline: 'Feta, olives, cucumber',
      description:
        'Tomato, cucumber, red onion, kalamata olives and feta with oregano vinaigrette.',
      priceCents: 999,
      ingredients: ['tomato', 'olive', 'onion', 'lemon', 'milk!'],
    },
    {
      slug: 'cobb-salad',
      name: 'Cobb Salad',
      tagline: 'Chicken, bacon, egg, avocado',
      description: 'Grilled chicken, bacon, egg, avocado, tomato and blue cheese over greens.',
      priceCents: 1249,
      ingredients: ['chicken', 'bacon', 'pork', 'avocado', 'tomato', 'milk!', 'egg!'],
    },
  ],
  dessert: [
    {
      slug: 'chocolate-lava-cake',
      name: 'Chocolate Lava Cake',
      tagline: 'Molten centre, vanilla cream',
      description: 'Warm dark-chocolate cake with a molten centre and vanilla bean cream.',
      priceCents: 799,
      ingredients: ['chocolate', 'wheat!', 'milk!', 'egg!'],
    },
    {
      slug: 'cheesecake',
      name: 'New York Cheesecake',
      tagline: 'Graham crust, berry compote',
      description: 'Dense, creamy cheesecake on a graham cracker crust with strawberry compote.',
      priceCents: 749,
      ingredients: ['strawberry', 'wheat!', 'milk!', 'egg!'],
    },
    {
      slug: 'brownie-sundae',
      name: 'Brownie Sundae',
      tagline: 'Fudge brownie, ice cream',
      description: 'Warm fudge brownie, vanilla ice cream, hot fudge and toasted peanuts.',
      priceCents: 849,
      ingredients: ['chocolate', 'wheat!', 'milk!', 'egg!', 'peanut!'],
    },
  ],
  drinks: [
    {
      slug: 'fountain-soda',
      name: 'Fountain Soda',
      tagline: 'Your choice of flavour',
      description: 'Ice-cold fountain soda.',
      priceCents: 199,
      ingredients: ['ice'],
      sizes: [
        { label: 'S', priceCents: 199 },
        { label: 'M', priceCents: 249, isDefault: true },
        { label: 'L', priceCents: 299 },
      ],
      optionGroups: [
        {
          name: 'Flavour',
          selection: 'single',
          isRequired: true,
          options: [
            { name: 'Cola', isDefault: true },
            { name: 'Diet cola' },
            { name: 'Lemon-lime' },
            { name: 'Root beer' },
          ],
        },
      ],
    },
    {
      slug: 'fresh-lemonade',
      name: 'Fresh Lemonade',
      tagline: 'Squeezed to order',
      description: 'Fresh-squeezed lemonade, lightly sweetened. 16 oz.',
      priceCents: 399,
      ingredients: ['lemon', 'ice'],
    },
    {
      slug: 'iced-coffee',
      name: 'Cold Brew',
      tagline: '18-hour steep',
      description:
        'Smooth cold brew poured over ice in a tall glass and topped with a splash of cream.',
      priceCents: 449,
      ingredients: ['coffee', 'ice', 'milk!'],
    },
    {
      slug: 'milkshake',
      name: 'Vanilla Milkshake',
      tagline: 'Hand-spun, whipped cream',
      description: 'Thick hand-spun vanilla shake topped with whipped cream.',
      priceCents: 599,
      ingredients: ['ice', 'milk!'],
    },
  ],
};

// ---- Restaurants -----------------------------------------------------------

const allOffers = { delivery: true, pickup: true, offer: false, onlinePayment: true };

export const restaurants: SeedRestaurant[] = [
  {
    id: 'rose-garden',
    name: 'Rose Garden Restaurant',
    description:
      'A neighbourhood favourite since 2009. Juicy burgers, crispy chicken and fresh salads made from scratch every morning.',
    rating: 4.7,
    ratingCount: 1240,
    priceLevel: 2,
    deliveryFeeCents: 0,
    deliveryMinutes: [15, 20],
    offers: { ...allOffers, offer: true },
    isOpen: true,
    categories: ['burger', 'chicken', 'salad', 'drinks'],
    dishes: [
      'smokin-burger',
      'classic-cheeseburger',
      'veggie-burger',
      'buffalo-wings',
      'crispy-tenders',
      'cobb-salad',
      'caesar-salad',
      'fountain-soda',
      'fresh-lemonade',
    ],
    popular: ['smokin-burger', 'buffalo-wings'],
    soldOut: ['veggie-burger'],
  },
  {
    id: 'burger-bistro',
    name: 'Burger Bistro',
    description:
      'Smash burgers, wood-fired pizza and pressed sandwiches. Casual bistro cooking with a little swagger.',
    rating: 4.6,
    ratingCount: 860,
    priceLevel: 2,
    deliveryFeeCents: 0,
    deliveryMinutes: [15, 20],
    offers: allOffers,
    isOpen: true,
    categories: ['burger', 'sandwich', 'pizza', 'drinks'],
    dishes: [
      'rockin-burger',
      'classic-cheeseburger',
      'mushroom-swiss-burger',
      'spicy-jalapeno-burger',
      'philly-cheesesteak',
      'grilled-cheese',
      'margherita-pizza',
      'pepperoni-pizza',
      'fountain-soda',
      'milkshake',
    ],
    popular: ['rockin-burger', 'pepperoni-pizza'],
  },
  {
    id: 'tasty-treat-gallery',
    name: 'Tasty Treat Gallery',
    description:
      'Desserts that look as good as they taste, plus light lunches and the best cold brew on the block.',
    rating: 4.7,
    ratingCount: 512,
    priceLevel: 2,
    deliveryFeeCents: 0,
    deliveryMinutes: [15, 20],
    offers: { ...allOffers, offer: true },
    isOpen: true,
    categories: ['dessert', 'sandwich', 'drinks'],
    dishes: [
      'chocolate-lava-cake',
      'cheesecake',
      'brownie-sundae',
      'caprese-panini',
      'club-sandwich',
      'iced-coffee',
      'milkshake',
    ],
    popular: ['chocolate-lava-cake', 'cheesecake'],
  },
  {
    id: 'pansi-restaurant',
    name: 'Pansi Restaurant',
    description:
      'Neapolitan-style pizza from a 900° oven, crisp salads and a short, honest drinks list.',
    rating: 4.7,
    ratingCount: 978,
    priceLevel: 3,
    deliveryFeeCents: 299,
    deliveryMinutes: [25, 30],
    offers: { delivery: true, pickup: true, offer: false, onlinePayment: true },
    isOpen: true,
    categories: ['pizza', 'salad', 'drinks'],
    dishes: [
      'margherita-pizza',
      'prosciutto-funghi-pizza',
      'pepperoni-pizza',
      'veggie-supreme-pizza',
      'greek-salad',
      'caesar-salad',
      'fresh-lemonade',
    ],
    popular: ['prosciutto-funghi-pizza', 'margherita-pizza'],
  },
  {
    id: 'american-spicy-burger-shop',
    name: 'American Spicy Burger Shop',
    description:
      'Everything here has a kick. Jalapeño burgers, Nashville hot wings and shakes to cool you down.',
    rating: 4.3,
    ratingCount: 431,
    priceLevel: 1,
    deliveryFeeCents: 199,
    deliveryMinutes: [20, 30],
    offers: { delivery: true, pickup: false, offer: true, onlinePayment: false },
    isOpen: true,
    categories: ['burger', 'chicken', 'drinks'],
    dishes: [
      'spicy-jalapeno-burger',
      'smokin-burger',
      'classic-cheeseburger',
      'buffalo-wings',
      'crispy-tenders',
      'milkshake',
      'fountain-soda',
    ],
    popular: ['spicy-jalapeno-burger'],
  },
  {
    id: 'cafenio-coffee-club',
    name: 'Cafenio Coffee Club',
    description:
      'Specialty coffee, all-day sandwiches and something sweet. Your second office, now delivering.',
    rating: 4.0,
    ratingCount: 288,
    priceLevel: 1,
    deliveryFeeCents: 0,
    deliveryMinutes: [10, 15],
    offers: allOffers,
    isOpen: true,
    categories: ['sandwich', 'pizza', 'dessert', 'drinks'],
    dishes: [
      'grilled-cheese',
      'caprese-panini',
      'club-sandwich',
      'margherita-pizza',
      'brownie-sundae',
      'iced-coffee',
      'fresh-lemonade',
    ],
    popular: ['caprese-panini', 'margherita-pizza'],
  },
  {
    id: 'kaji-firm-kitchen',
    name: 'Kaji Firm Kitchen',
    description:
      'Farm-to-table comfort food: grass-fed burgers, grilled chicken plates and big seasonal salads.',
    rating: 4.5,
    ratingCount: 642,
    priceLevel: 3,
    deliveryFeeCents: 399,
    deliveryMinutes: [30, 45],
    offers: { delivery: true, pickup: true, offer: false, onlinePayment: true },
    isOpen: true,
    categories: ['burger', 'chicken', 'salad'],
    dishes: [
      'mushroom-swiss-burger',
      'veggie-burger',
      'classic-cheeseburger',
      'grilled-chicken-plate',
      'fried-chicken-bucket',
      'cobb-salad',
      'greek-salad',
    ],
    popular: ['mushroom-swiss-burger', 'grilled-chicken-plate'],
  },
  {
    id: 'kabab-restaurant',
    name: 'Kabab Restaurant',
    description:
      'Charcoal-grilled everything. Burgers, chicken plates and sandwiches with house pickles and garlic sauce.',
    rating: 4.4,
    ratingCount: 377,
    priceLevel: 2,
    deliveryFeeCents: 149,
    deliveryMinutes: [20, 30],
    offers: { delivery: true, pickup: true, offer: true, onlinePayment: false },
    isOpen: true,
    categories: ['burger', 'chicken', 'sandwich', 'drinks'],
    dishes: [
      'smokin-burger',
      'rockin-burger',
      'grilled-chicken-plate',
      'crispy-tenders',
      'philly-cheesesteak',
      'fresh-lemonade',
    ],
    popular: ['rockin-burger'],
  },
  {
    id: 'uttora-coffee-house',
    name: 'Uttora Coffee House',
    description:
      'Thin-crust pizza by the pie, gooey desserts and serious coffee. Open late for night owls.',
    rating: 4.2,
    ratingCount: 205,
    priceLevel: 1,
    deliveryFeeCents: 0,
    deliveryMinutes: [15, 20],
    offers: { delivery: true, pickup: true, offer: true, onlinePayment: true },
    isOpen: true,
    categories: ['pizza', 'dessert', 'drinks'],
    dishes: [
      'pepperoni-pizza',
      'bbq-chicken-pizza',
      'veggie-supreme-pizza',
      'chocolate-lava-cake',
      'cheesecake',
      'iced-coffee',
      'fountain-soda',
    ],
    popular: ['bbq-chicken-pizza'],
  },
  {
    id: 'dog-days-stand',
    name: 'Dog Days Stand',
    description:
      'Ballpark-style hot dogs, loaded and griddled, with fresh-squeezed lemonade. Cash-free and quick.',
    rating: 4.6,
    ratingCount: 733,
    priceLevel: 1,
    deliveryFeeCents: 0,
    deliveryMinutes: [10, 15],
    offers: { delivery: true, pickup: true, offer: false, onlinePayment: true },
    isOpen: true,
    categories: ['hot-dog', 'drinks'],
    dishes: [
      'seattle-dog',
      'classic-hot-dog',
      'chili-cheese-dog',
      'chicago-dog',
      'bratwurst',
      'fresh-lemonade',
      'fountain-soda',
    ],
    popular: ['seattle-dog', 'chili-cheese-dog', 'chicago-dog'],
  },
  {
    id: 'slice-republic',
    name: 'Slice Republic',
    description:
      'New York slices and whole pies with a big, crunchy salad on the side. Lunch specials daily.',
    rating: 4.1,
    ratingCount: 389,
    priceLevel: 1,
    deliveryFeeCents: 99,
    deliveryMinutes: [20, 25],
    offers: { delivery: true, pickup: true, offer: true, onlinePayment: true },
    isOpen: true,
    categories: ['pizza', 'salad', 'hot-dog'],
    dishes: [
      'pepperoni-pizza',
      'margherita-pizza',
      'veggie-supreme-pizza',
      'caesar-salad',
      'classic-hot-dog',
    ],
    popular: ['pepperoni-pizza'],
  },
  {
    id: 'cafecafachino',
    name: 'Cafecafachino',
    description:
      "A cosy café with oversized sandwiches, a proper burger and a dessert case you can't ignore.",
    rating: 3.8,
    ratingCount: 154,
    priceLevel: 2,
    deliveryFeeCents: 249,
    deliveryMinutes: [25, 30],
    offers: { delivery: true, pickup: false, offer: false, onlinePayment: true },
    isOpen: true,
    categories: ['sandwich', 'burger', 'dessert', 'drinks'],
    dishes: [
      'club-sandwich',
      'grilled-cheese',
      'rockin-burger',
      'cheesecake',
      'brownie-sundae',
      'iced-coffee',
      'milkshake',
    ],
    popular: ['club-sandwich'],
  },
  {
    id: 'the-golden-coop',
    name: 'The Golden Coop',
    description:
      'Southern fried chicken by the bucket, wings in four sauces and buttermilk biscuits.',
    rating: 4.9,
    ratingCount: 1502,
    priceLevel: 2,
    deliveryFeeCents: 0,
    deliveryMinutes: [20, 25],
    offers: { delivery: true, pickup: true, offer: true, onlinePayment: true },
    isOpen: true,
    categories: ['chicken', 'sandwich', 'drinks'],
    dishes: [
      'fried-chicken-bucket',
      'buffalo-wings',
      'crispy-tenders',
      'club-sandwich',
      'fresh-lemonade',
      'fountain-soda',
    ],
    popular: ['fried-chicken-bucket', 'crispy-tenders'],
  },
  {
    // The one closed restaurant (SPEC §1 "Closed restaurants").
    id: 'green-fork',
    name: 'Green Fork',
    description:
      'Big bowls and bright salads for dinner. Opens in the evening, so check back later.',
    rating: 4.5,
    ratingCount: 296,
    priceLevel: 3,
    deliveryFeeCents: 199,
    deliveryMinutes: [20, 30],
    offers: { delivery: true, pickup: true, offer: false, onlinePayment: true },
    isOpen: false,
    opensAt: '5:00 PM',
    categories: ['salad', 'sandwich', 'drinks'],
    dishes: ['greek-salad', 'cobb-salad', 'caesar-salad', 'caprese-panini', 'fresh-lemonade'],
    popular: ['cobb-salad'],
  },
];

/**
 * Every dish name is unique across restaurants (Maxwell, 2026-12-08), so a
 * search result or an order line names one restaurant's dish. One restaurant
 * keeps each template's name; these are everyone else's names for it.
 */
export const dishNames: Record<string, Record<string, string>> = {
  'rose-garden': {
    'smokin-burger': 'Hickory Bacon Burger',
    'classic-cheeseburger': 'Sunday Cheeseburger',
    'buffalo-wings': 'Back Porch Buffalo Wings',
    'crispy-tenders': 'Buttermilk Chicken Tenders',
    'cobb-salad': 'Garden Cobb Salad',
    'caesar-salad': 'Homestyle Caesar Salad',
  },
  'burger-bistro': {
    'spicy-jalapeno-burger': 'Bistro Jalapeño Burger',
    'margherita-pizza': 'Wood-Fired Margherita',
    'pepperoni-pizza': 'Hot Honey Pepperoni',
    'fountain-soda': 'Bistro Fountain Soda',
    milkshake: 'Bistro Vanilla Shake',
  },
  'tasty-treat-gallery': {
    'caprese-panini': 'Gallery Caprese Panini',
    'club-sandwich': 'Gallery Club',
    'iced-coffee': 'Gallery Cold Brew',
  },
  'pansi-restaurant': {
    'caesar-salad': 'Trattoria Caesar Salad',
    'greek-salad': 'Mediterranean Greek Salad',
    'fresh-lemonade': 'Amalfi Lemonade',
  },
  'american-spicy-burger-shop': {
    'classic-cheeseburger': 'Counter Cheeseburger',
    'buffalo-wings': 'Red Counter Buffalo Wings',
    'crispy-tenders': 'Counter Crispy Tenders',
    'fountain-soda': 'Ice-Cold Counter Soda',
    milkshake: 'Frosted Vanilla Shake',
  },
  'cafenio-coffee-club': {
    'grilled-cheese': 'Pressed Grilled Cheese',
    'club-sandwich': 'Coffee Club Triple',
    'margherita-pizza': 'Café Margherita',
    'brownie-sundae': 'Glasshouse Brownie Sundae',
    'fresh-lemonade': 'Glasshouse Lemonade',
  },
  'kaji-firm-kitchen': {
    'mushroom-swiss-burger': 'Barn Mushroom Swiss Burger',
    'veggie-burger': 'Harvest Bean Burger',
    'classic-cheeseburger': 'Farmhouse Cheeseburger',
    'grilled-chicken-plate': 'Herb Garden Chicken & Rice',
    'fried-chicken-bucket': 'Farmhouse Fried Chicken',
    'cobb-salad': 'Farmstand Cobb Salad',
    'greek-salad': 'Farmstand Greek Salad',
  },
  'kabab-restaurant': {
    'smokin-burger': 'Coal-Fired Bacon Burger',
    'rockin-burger': 'Double Coal Burger',
    'crispy-tenders': 'Kabab House Tenders',
    'philly-cheesesteak': 'Charcoal Cheesesteak',
    'fresh-lemonade': 'Courtyard Lemonade',
  },
  'uttora-coffee-house': {
    'pepperoni-pizza': 'Night Train Pepperoni',
    'veggie-supreme-pizza': 'Dining Car Veggie Supreme',
    'chocolate-lava-cake': 'Midnight Lava Cake',
    cheesecake: 'Dining Car Cheesecake',
    'iced-coffee': 'Night Train Cold Brew',
    'fountain-soda': 'Dining Car Soda',
  },
  'dog-days-stand': {
    'fresh-lemonade': 'Ballpark Lemonade',
    'fountain-soda': 'Ballpark Soda',
  },
  'slice-republic': {
    'pepperoni-pizza': 'New York Pepperoni',
    'margherita-pizza': 'New York Margherita',
    'veggie-supreme-pizza': 'New York Veggie Supreme',
    'caesar-salad': 'Deli Caesar Salad',
    'classic-hot-dog': 'Corner Hot Dog',
  },
  cafecafachino: {
    'grilled-cheese': 'Parlour Grilled Cheese',
    'rockin-burger': 'Parlour Double Burger',
    cheesecake: 'Strawberry Parlour Cheesecake',
    'brownie-sundae': 'Parlour Brownie Sundae',
    'iced-coffee': 'Parlour Cold Brew',
    milkshake: 'Parlour Vanilla Shake',
  },
  'the-golden-coop': {
    'club-sandwich': 'Diner Triple Club',
    'fresh-lemonade': 'Diner Lemonade',
    'fountain-soda': 'Diner Fountain Soda',
  },
  'green-fork': {
    'caprese-panini': 'Greenhouse Caprese Panini',
    'fresh-lemonade': 'Greenhouse Lemonade',
  },
};

/** Where one restaurant's photo of a dish differs from the template, its own description. */
export const dishDescriptions: Record<string, Record<string, string>> = {
  'kaji-firm-kitchen': {
    'veggie-burger':
      'House-made black bean and quinoa patty with avocado, lettuce, tomato and lemon-herb mayo on a multigrain bun topped with sunflower and flax seeds.',
  },
};
