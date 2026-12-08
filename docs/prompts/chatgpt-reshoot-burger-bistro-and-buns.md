# Prompt: re-shoot 12 dish photos (ChatGPT image generation)

Paste everything below the line into ChatGPT. It replaces 12 photos from the round-2 review of PR 26: all 10 Burger Bistro photos, whose dark tavern look didn't match its bright dining room, and the Rockin' Burger at Cafecafachino and at Kabab Restaurant, which had sesame seed buns. The full prompt for all 97 photos is `chatgpt-restaurant-dish-images.md` beside this file, with the same rules.

---

You are re-shooting 12 food photos for a mobile food-ordering web app. Each restaurant has its own photo style, taken from its dining room. Keep each restaurant's style text word for word for each of its dishes, so its menu looks like one photo shoot.

## Every photo

- Photorealistic food photography, square 1:1, one serving of the dish, centred, with about 15% clear margin on every side (the app crops to 4:3 and 1:1).
- **The food must match its description exactly.** Show every ingredient the description names, and add no food it doesn't name (no fries, no extra sides, no garnish that isn't listed). Props in the restaurant's style are fine in the background, never on the food.
- No people, hands, text, menus, logos, brand names, watermarks or borders.
- Appetising and in focus on the food, shallow depth of field on the background.
- Buns and bread are plain, with no sesame or other seeds, unless the description names them (sesame is a major allergen the app would have to warn about). The Chicago Dog's poppy-seed bun is the only seeded one.
- No side drink or other food next to the dish unless the description names it.

## Files

- Save each as WebP, 1200x1200, quality about 78, **at most 100 KB**, over the existing file at the path given (`apps/server/public/images/...`). Keep the names exactly.
- Then run `npm run photos:copies -w @food/server` (remakes the smaller copies cards use) and `npm run check`.
- Commit on the PR branch `feature/ai-photos`: one commit for Burger Bistro, one for the two Rockin' Burgers.

## Check before you finish

1. 12 files, replacing the 12 listed below. `npm run check` passes.
2. Each file is 1200x1200 WebP and at most 100 KB.
3. Burger Bistro's 10 photos look bright and daylit, like its room, and like one shoot.
4. No bun has sesame or other seeds. No drink or other food sits beside a dish.
5. Read each description again and check every named ingredient is visible.

## Burger Bistro (`burger-bistro`), all 10 photos

The room: bright casual bistro: pale oak tables and benches, white tile, open shelving, a copper-domed wood-fired oven, big daylight windows. (Smash burgers, wood-fired pizza and pressed sandwiches. Casual bistro cooking with a little swagger.)

**Style for every Burger Bistro photo:** a pale oak table; served on matte white enamelware with a thin charcoal rim and a sheet of brown parchment; drinks in a short clear tumbler; bright, warm daylight from large windows, with the copper oven's soft glow far behind; background: blurred white tile, open oak shelves and the copper oven; low three-quarter view, about 25°; mood: bright, relaxed, a little swagger.

- `dishes/burger-bistro/rockin-burger.webp`: **Rockin' Burger** (Double cheese, special sauce). Two smashed patties, double American cheese, shredded lettuce, tomato and a peppery special sauce on a toasted brioche bun.
- `dishes/burger-bistro/classic-cheeseburger.webp`: **Classic Cheeseburger** (Cheddar, pickles, house sauce). A quarter-pound beef patty with melted cheddar, crunchy pickles, onion and our tangy house sauce on a toasted brioche bun.
- `dishes/burger-bistro/mushroom-swiss-burger.webp`: **Mushroom Swiss Burger** (Sautéed mushrooms, Swiss). Juicy beef topped with garlicky sautéed mushrooms and melted Swiss cheese on a toasted brioche bun.
- `dishes/burger-bistro/spicy-jalapeno-burger.webp`: **Bistro Jalapeño Burger** (Pepper jack, fresh jalapeños). Beef patty with pepper jack, fresh and pickled jalapeños, chipotle mayo and charred onions on a toasted brioche bun. Brings the heat.
- `dishes/burger-bistro/philly-cheesesteak.webp`: **Philly Cheesesteak** (Shaved ribeye, provolone). Shaved ribeye, caramelised onions, peppers and melted provolone in a hoagie roll.
- `dishes/burger-bistro/grilled-cheese.webp`: **Ultimate Grilled Cheese** (Three cheeses, sourdough). Cheddar, gruyère and mozzarella griddled golden on buttery sourdough.
- `dishes/burger-bistro/margherita-pizza.webp`: **Wood-Fired Margherita** (Tomato, mozzarella, basil). San Marzano tomato sauce, fresh mozzarella and basil on a blistered, slow-proofed crust. A whole round pie.
- `dishes/burger-bistro/pepperoni-pizza.webp`: **Hot Honey Pepperoni** (Crispy cup pepperoni). Tomato sauce, mozzarella and a generous layer of cup-and-char pepperoni with a drizzle of hot honey. A whole round pie; cup pepperoni curled and charred at the edges, a visible thin drizzle of hot honey.
- `dishes/burger-bistro/fountain-soda.webp`: **Bistro Fountain Soda** (Your choice of flavour). Ice-cold fountain soda. A cola-coloured soda with ice and a straw, in the restaurant's glassware. No can, bottle or logo.
- `dishes/burger-bistro/milkshake.webp`: **Bistro Vanilla Shake** (Hand-spun, whipped cream). Thick hand-spun vanilla shake topped with whipped cream. Thick vanilla shake with whipped cream on top, in the restaurant's glassware.

## Cafecafachino (`cafecafachino`), 1 photo

The room: cosy Victorian parlour café: damask wallpaper, velvet armchairs, lace curtains, a dessert case. (A cosy café with oversized sandwiches, a proper burger and a dessert case you can't ignore.)

**Style for every Cafecafachino photo:** a small round marble side table on a dark wood base, with a lace doily; served on vintage floral bone china with a gold rim; drinks in a vintage etched glass; soft window light through lace; background: blurred plum damask wallpaper and a velvet armchair; three-quarter view, about 40°; mood: cosy, romantic, a little old-fashioned.

- `dishes/cafecafachino/rockin-burger.webp`: **Parlour Double Burger** (Double cheese, special sauce). Two smashed patties, double American cheese, shredded lettuce, tomato and a peppery special sauce on a toasted brioche bun. Plain, unseeded bun.

## Kabab Restaurant (`kabab-restaurant`), 1 photo

The room: charcoal grill house: a hammered copper hood, red brick grill, patterned Mediterranean tiles. (Charcoal-grilled everything. Burgers, chicken plates and sandwiches with house pickles and garlic sauce.)

**Style for every Kabab Restaurant photo:** a blue-and-terracotta patterned encaustic tile tabletop; served on a hammered copper tray or a hand-painted terracotta plate; drinks in a small etched glass; warm, smoky charcoal glow with dramatic side light; background: blurred red brick and glowing coals, a wisp of smoke; three-quarter view, about 35°; mood: smoky, generous, Eastern Mediterranean.

- `dishes/kabab-restaurant/rockin-burger.webp`: **Double Coal Burger** (Double cheese, special sauce). Two smashed patties, double American cheese, shredded lettuce, tomato and a peppery special sauce on a toasted brioche bun. Plain, unseeded bun.
