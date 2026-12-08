# Prompt: per-restaurant dish photos (ChatGPT image generation)

Paste everything below the line into ChatGPT (or Codex with this repo open). Each restaurant block can also be run on its own, one image at a time.

---

You are generating food photos for a mobile food-ordering web app. Today every dish uses one shared photo, so all 14 restaurants look like they cook in the same kitchen. Make **one photo of each dish for each restaurant that sells it: 97 photos**.

## The one rule that matters

- **Different between restaurants:** each restaurant has its own surface, tableware, glassware, light, background and camera angle, taken from how its dining room looks (each block below says so). A burger from the ballpark stand and a burger from the farm kitchen must look like they came from different places.
- **The same within a restaurant:** every photo from one restaurant uses exactly that restaurant's style block, so its menu looks like one photo shoot. Generate one restaurant at a time, and keep the style text word for word for each of its dishes.

## Every photo

- Photorealistic food photography, square 1:1, one serving of the dish, centred, with about 15% clear margin on every side (the app crops to 4:3 and 1:1).
- **The food must match its description exactly.** Show every ingredient the description names, and add no food it doesn't name (no fries, no extra sides, no garnish that isn't listed). Props in the restaurant's style are fine in the background, never on the food.
- No people, hands, text, menus, logos, brand names, watermarks or borders.
- Appetising and in focus on the food, shallow depth of field on the background.
- Buns and bread are plain, with no sesame or other seeds, unless the description names them (sesame is a major allergen the app would have to warn about). The Chicago Dog's poppy-seed bun is the only seeded one.
- No side drink or other food next to the dish unless the description names it.

## Files

- Save each as WebP, 1200x1200, quality about 78, **at most 100 KB**, at `apps/server/public/images/dishes/<restaurant-id>/<dish-slug>.webp` (the exact ids and slugs are below; a misspelled name fails `npm run check`).
- When a restaurant is done, run `npm run photos:copies -w @food/server` (makes the smaller copies cards use), then `npm run check`.
- Commit one restaurant per commit on the branch `feature/restaurant-dish-photos`, for example `assets: add Rose Garden's dish photos`.
- At the end, add a row to `apps/server/public/images/CREDITS.md` naming the generator and model for the `dishes/<restaurant-id>/` folders.

## Check before you finish

1. 97 files: one for every line below, with no extras and no typos. `npm run check` passes.
2. Each file is 1200x1200 WebP and at most 100 KB.
3. Put any two restaurants' burgers (or salads, or drinks) side by side. The table, plate and light should look clearly different. Put two dishes from the same restaurant side by side. They should look like one shoot.
4. Read each description again and check every named ingredient is visible.


## Rose Garden Restaurant (`rose-garden`), 9 photos

The room: bright neighbourhood bistro: cream subway tile, light oak tables, bentwood chairs, potted plants, big morning windows. (A neighbourhood favourite since 2009. Juicy burgers, crispy chicken and fresh salads made from scratch every morning.)

**Style for every Rose Garden Restaurant photo:** a light oak tabletop; served on matte cream stoneware with a thin rim; drinks in a clear straight-sided tumbler; soft morning daylight from a window on the left; background: blurred cream tile and a potted green plant; three-quarter view, about 40°; mood: fresh, homely, airy.

- `dishes/rose-garden/smokin-burger.webp`: **Hickory Bacon Burger** (Smoked bacon, BBQ glaze). Flame-grilled beef stacked with smoked bacon, aged cheddar, crispy onions and a sticky hickory BBQ glaze on a toasted brioche bun.
- `dishes/rose-garden/classic-cheeseburger.webp`: **Sunday Cheeseburger** (Cheddar, pickles, house sauce). A quarter-pound beef patty with melted cheddar, crunchy pickles, onion and our tangy house sauce on a toasted brioche bun.
- `dishes/rose-garden/veggie-burger.webp`: **Garden Veggie Burger** (Black bean patty, avocado). House-made black bean and quinoa patty with avocado, lettuce, tomato and lemon-herb mayo on a toasted brioche bun.
- `dishes/rose-garden/buffalo-wings.webp`: **Back Porch Buffalo Wings** (8 wings, choose your sauce). Crispy wings tossed in the sauce of your choice, with celery and blue cheese dip. Show the default Buffalo sauce (glossy orange-red), with celery sticks and a small pot of blue cheese dip.
- `dishes/rose-garden/crispy-tenders.webp`: **Buttermilk Chicken Tenders** (Buttermilk-fried, 5 pieces). Buttermilk-brined chicken tenders, fried crisp, with honey mustard. Five tenders with a small pot of honey mustard.
- `dishes/rose-garden/cobb-salad.webp`: **Garden Cobb Salad** (Chicken, bacon, egg, avocado). Grilled chicken, bacon, egg, avocado, tomato and blue cheese over greens.
- `dishes/rose-garden/caesar-salad.webp`: **Homestyle Caesar Salad** (Romaine, parmesan, croutons). Crisp romaine, shaved parmesan, garlic croutons and a creamy anchovy Caesar dressing.
- `dishes/rose-garden/fountain-soda.webp`: **Fountain Soda** (Your choice of flavour). Ice-cold fountain soda. A cola-coloured soda with ice and a straw, in the restaurant's glassware. No can, bottle or logo.
- `dishes/rose-garden/fresh-lemonade.webp`: **Fresh Lemonade** (Squeezed to order). Fresh-squeezed lemonade, lightly sweetened. 16 oz. Pale cloudy lemonade with ice and a lemon wheel, in the restaurant's glassware.

## Burger Bistro (`burger-bistro`), 10 photos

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

## Tasty Treat Gallery (`tasty-treat-gallery`), 7 photos

The room: minimal gallery-like patisserie: pale oak, white marble counter, glass pastry cases. (Desserts that look as good as they taste, plus light lunches and the best cold brew on the block.)

**Style for every Tasty Treat Gallery photo:** white Carrara marble; served on fine white porcelain with a thin gold rim and a blush-pink linen napkin; drinks in a tall thin-walled glass; soft, even, high-key gallery light; background: blurred glass pastry case and pale oak; higher view, about 55°; mood: elegant, precise, pastry-shop polish.

- `dishes/tasty-treat-gallery/chocolate-lava-cake.webp`: **Chocolate Lava Cake** (Molten centre, vanilla cream). Warm dark-chocolate cake with a molten centre and vanilla bean cream.
- `dishes/tasty-treat-gallery/cheesecake.webp`: **New York Cheesecake** (Graham crust, berry compote). Dense, creamy cheesecake on a graham cracker crust with strawberry compote.
- `dishes/tasty-treat-gallery/brownie-sundae.webp`: **Brownie Sundae** (Fudge brownie, ice cream). Warm fudge brownie, vanilla ice cream, hot fudge and toasted peanuts.
- `dishes/tasty-treat-gallery/caprese-panini.webp`: **Gallery Caprese Panini** (Mozzarella, tomato, pesto). Fresh mozzarella, ripe tomato and basil and pine nut pesto pressed in ciabatta.
- `dishes/tasty-treat-gallery/club-sandwich.webp`: **Gallery Club** (Turkey, bacon, avocado). Roast turkey, crispy bacon, avocado, lettuce and tomato on toasted sourdough. Stacked triple-decker on toasted sourdough, cut in triangles: roast turkey, bacon, avocado, lettuce, tomato.
- `dishes/tasty-treat-gallery/iced-coffee.webp`: **Gallery Cold Brew** (18-hour steep). Smooth cold brew poured over ice in a tall glass and topped with a splash of cream. Dark cold brew over ice, a splash of cream swirling in, in the restaurant's glassware. No bottle.
- `dishes/tasty-treat-gallery/milkshake.webp`: **Vanilla Milkshake** (Hand-spun, whipped cream). Thick hand-spun vanilla shake topped with whipped cream. Thick vanilla shake with whipped cream on top, in the restaurant's glassware.

## Pansi Restaurant (`pansi-restaurant`), 7 photos

The room: Neapolitan trattoria: a cobalt-blue tiled wood-fired oven, terracotta floor, marble bistro tables, lemons and basil. (Neapolitan-style pizza from a 900° oven, crisp salads and a short, honest drinks list.)

**Style for every Pansi Restaurant photo:** a round white marble bistro table on terracotta tiles; served on hand-painted cobalt-and-white Italian majolica plates (pizzas on a well-used wooden peel); drinks in a short ribbed Italian tumbler; warm fire glow from the left with soft daylight fill; background: blurred cobalt tile oven with flames, a lemon on the table edge; three-quarter view, about 35°; mood: Southern Italian, sun-warmed, handmade.

- `dishes/pansi-restaurant/margherita-pizza.webp`: **Margherita** (Tomato, mozzarella, basil). San Marzano tomato sauce, fresh mozzarella and basil on a blistered, slow-proofed crust. A whole round pie.
- `dishes/pansi-restaurant/prosciutto-funghi-pizza.webp`: **Prosciutto e Funghi** (Ham, mushrooms, tomato). Tomato sauce, fresh mozzarella, folds of cured ham and roasted mushrooms on a blistered crust. A whole round pie.
- `dishes/pansi-restaurant/pepperoni-pizza.webp`: **Pepperoni** (Crispy cup pepperoni). Tomato sauce, mozzarella and a generous layer of cup-and-char pepperoni with a drizzle of hot honey. A whole round pie; cup pepperoni curled and charred at the edges, a visible thin drizzle of hot honey.
- `dishes/pansi-restaurant/veggie-supreme-pizza.webp`: **Veggie Supreme** (Peppers, olives, mushrooms). Roasted peppers, olives, mushrooms, red onion, tomato and mozzarella on a garlic-oil base. A whole round pie.
- `dishes/pansi-restaurant/greek-salad.webp`: **Mediterranean Greek Salad** (Feta, olives, cucumber). Tomato, cucumber, red onion, kalamata olives and feta with oregano vinaigrette.
- `dishes/pansi-restaurant/caesar-salad.webp`: **Trattoria Caesar Salad** (Romaine, parmesan, croutons). Crisp romaine, shaved parmesan, garlic croutons and a creamy anchovy Caesar dressing.
- `dishes/pansi-restaurant/fresh-lemonade.webp`: **Amalfi Lemonade** (Squeezed to order). Fresh-squeezed lemonade, lightly sweetened. 16 oz. Pale cloudy lemonade with ice and a lemon wheel, in the restaurant's glassware.

## American Spicy Burger Shop (`american-spicy-burger-shop`), 7 photos

The room: bright modern burger counter: glossy burnt-orange tile, white subway tile, stainless steel. (Everything here has a kick. Jalapeño burgers, Nashville hot wings and shakes to cool you down.)

**Style for every American Spicy Burger Shop photo:** a glossy burnt-orange tiled counter; served on a stainless steel tray lined with red-and-white checked paper; drinks in a frosted stainless steel cup; bright, crisp overhead light with punchy saturation; background: blurred white subway tile and stainless kitchen; three-quarter view, about 30°; mood: bold, hot, high-energy (a couple of whole red chillies as props are fine, never on the food).

- `dishes/american-spicy-burger-shop/spicy-jalapeno-burger.webp`: **Spicy Jalapeño Burger** (Pepper jack, fresh jalapeños). Beef patty with pepper jack, fresh and pickled jalapeños, chipotle mayo and charred onions on a toasted brioche bun. Brings the heat.
- `dishes/american-spicy-burger-shop/smokin-burger.webp`: **Smokin' Burger** (Smoked bacon, BBQ glaze). Flame-grilled beef stacked with smoked bacon, aged cheddar, crispy onions and a sticky hickory BBQ glaze on a toasted brioche bun.
- `dishes/american-spicy-burger-shop/classic-cheeseburger.webp`: **Counter Cheeseburger** (Cheddar, pickles, house sauce). A quarter-pound beef patty with melted cheddar, crunchy pickles, onion and our tangy house sauce on a toasted brioche bun.
- `dishes/american-spicy-burger-shop/buffalo-wings.webp`: **Red Counter Buffalo Wings** (8 wings, choose your sauce). Crispy wings tossed in the sauce of your choice, with celery and blue cheese dip. Show the default Buffalo sauce (glossy orange-red), with celery sticks and a small pot of blue cheese dip.
- `dishes/american-spicy-burger-shop/crispy-tenders.webp`: **Counter Crispy Tenders** (Buttermilk-fried, 5 pieces). Buttermilk-brined chicken tenders, fried crisp, with honey mustard. Five tenders with a small pot of honey mustard.
- `dishes/american-spicy-burger-shop/milkshake.webp`: **Frosted Vanilla Shake** (Hand-spun, whipped cream). Thick hand-spun vanilla shake topped with whipped cream. Thick vanilla shake with whipped cream on top, in the restaurant's glassware.
- `dishes/american-spicy-burger-shop/fountain-soda.webp`: **Ice-Cold Counter Soda** (Your choice of flavour). Ice-cold fountain soda. A cola-coloured soda with ice and a straw, in the restaurant's glassware. No can, bottle or logo.

## Cafenio Coffee Club (`cafenio-coffee-club`), 7 photos

The room: industrial glasshouse coffee bar: steel and glass roof, polished concrete, a curved stainless espresso bar. (Specialty coffee, all-day sandwiches and something sweet. Your second office, now delivering.)

**Style for every Cafenio Coffee Club photo:** a polished concrete tabletop; served on matte grey ceramic and brushed stainless steel, kraft paper for sandwiches; drinks in a double-walled clear glass; cool, even daylight from a glass roof; background: blurred steel window grid and an espresso machine; three-quarter view, about 45°; mood: modern, minimal, work-friendly.

- `dishes/cafenio-coffee-club/grilled-cheese.webp`: **Pressed Grilled Cheese** (Three cheeses, sourdough). Cheddar, gruyère and mozzarella griddled golden on buttery sourdough.
- `dishes/cafenio-coffee-club/caprese-panini.webp`: **Caprese Panini** (Mozzarella, tomato, pesto). Fresh mozzarella, ripe tomato and basil and pine nut pesto pressed in ciabatta.
- `dishes/cafenio-coffee-club/club-sandwich.webp`: **Coffee Club Triple** (Turkey, bacon, avocado). Roast turkey, crispy bacon, avocado, lettuce and tomato on toasted sourdough. Stacked triple-decker on toasted sourdough, cut in triangles: roast turkey, bacon, avocado, lettuce, tomato.
- `dishes/cafenio-coffee-club/margherita-pizza.webp`: **Café Margherita** (Tomato, mozzarella, basil). San Marzano tomato sauce, fresh mozzarella and basil on a blistered, slow-proofed crust. A whole round pie.
- `dishes/cafenio-coffee-club/brownie-sundae.webp`: **Glasshouse Brownie Sundae** (Fudge brownie, ice cream). Warm fudge brownie, vanilla ice cream, hot fudge and toasted peanuts.
- `dishes/cafenio-coffee-club/iced-coffee.webp`: **Cold Brew** (18-hour steep). Smooth cold brew poured over ice in a tall glass and topped with a splash of cream. Dark cold brew over ice, a splash of cream swirling in, in the restaurant's glassware. No bottle.
- `dishes/cafenio-coffee-club/fresh-lemonade.webp`: **Glasshouse Lemonade** (Squeezed to order). Fresh-squeezed lemonade, lightly sweetened. 16 oz. Pale cloudy lemonade with ice and a lemon wheel, in the restaurant's glassware.

## Kaji Firm Kitchen (`kaji-firm-kitchen`), 7 photos

The room: farm-to-table barn kitchen: reclaimed timber, a long harvest table, open barn doors onto fields. (Farm-to-table comfort food: grass-fed burgers, grilled chicken plates and big seasonal salads.)

**Style for every Kaji Firm Kitchen photo:** a rough reclaimed barn-wood table; served on speckled handmade stoneware in an oatmeal glaze, a linen napkin; drinks in a mason jar; low golden late-afternoon sun; background: blurred barn timbers and a jar of wildflowers; three-quarter view, about 40°; mood: farmhouse, wholesome, seasonal.

- `dishes/kaji-firm-kitchen/mushroom-swiss-burger.webp`: **Barn Mushroom Swiss Burger** (Sautéed mushrooms, Swiss). Juicy beef topped with garlicky sautéed mushrooms and melted Swiss cheese on a toasted brioche bun.
- `dishes/kaji-firm-kitchen/veggie-burger.webp`: **Harvest Bean Burger** (Black bean patty, avocado). House-made black bean and quinoa patty with avocado, lettuce, tomato and lemon-herb mayo on a multigrain bun topped with sunflower and flax seeds.
- `dishes/kaji-firm-kitchen/classic-cheeseburger.webp`: **Farmhouse Cheeseburger** (Cheddar, pickles, house sauce). A quarter-pound beef patty with melted cheddar, crunchy pickles, onion and our tangy house sauce on a toasted brioche bun.
- `dishes/kaji-firm-kitchen/grilled-chicken-plate.webp`: **Herb Garden Chicken & Rice** (Herb chicken, garlic rice). Herb-marinated grilled chicken over garlic rice with a crisp side salad. Sliced herb-grilled chicken on garlic rice, with a small crisp side salad on the same plate.
- `dishes/kaji-firm-kitchen/fried-chicken-bucket.webp`: **Farmhouse Fried Chicken** (8 pieces, family size). Eight pieces of southern fried chicken with two biscuits. Feeds three or four. Eight pieces of fried chicken in a bucket (in the restaurant's style) with two biscuits beside it.
- `dishes/kaji-firm-kitchen/cobb-salad.webp`: **Farmstand Cobb Salad** (Chicken, bacon, egg, avocado). Grilled chicken, bacon, egg, avocado, tomato and blue cheese over greens.
- `dishes/kaji-firm-kitchen/greek-salad.webp`: **Farmstand Greek Salad** (Feta, olives, cucumber). Tomato, cucumber, red onion, kalamata olives and feta with oregano vinaigrette.

## Kabab Restaurant (`kabab-restaurant`), 6 photos

The room: charcoal grill house: a hammered copper hood, red brick grill, patterned Mediterranean tiles. (Charcoal-grilled everything. Burgers, chicken plates and sandwiches with house pickles and garlic sauce.)

**Style for every Kabab Restaurant photo:** a blue-and-terracotta patterned encaustic tile tabletop; served on a hammered copper tray or a hand-painted terracotta plate; drinks in a small etched glass; warm, smoky charcoal glow with dramatic side light; background: blurred red brick and glowing coals, a wisp of smoke; three-quarter view, about 35°; mood: smoky, generous, Eastern Mediterranean.

- `dishes/kabab-restaurant/smokin-burger.webp`: **Coal-Fired Bacon Burger** (Smoked bacon, BBQ glaze). Flame-grilled beef stacked with smoked bacon, aged cheddar, crispy onions and a sticky hickory BBQ glaze on a toasted brioche bun.
- `dishes/kabab-restaurant/rockin-burger.webp`: **Double Coal Burger** (Double cheese, special sauce). Two smashed patties, double American cheese, shredded lettuce, tomato and a peppery special sauce on a toasted brioche bun.
- `dishes/kabab-restaurant/grilled-chicken-plate.webp`: **Grilled Chicken & Rice** (Herb chicken, garlic rice). Herb-marinated grilled chicken over garlic rice with a crisp side salad. Sliced herb-grilled chicken on garlic rice, with a small crisp side salad on the same plate.
- `dishes/kabab-restaurant/crispy-tenders.webp`: **Kabab House Tenders** (Buttermilk-fried, 5 pieces). Buttermilk-brined chicken tenders, fried crisp, with honey mustard. Five tenders with a small pot of honey mustard.
- `dishes/kabab-restaurant/philly-cheesesteak.webp`: **Charcoal Cheesesteak** (Shaved ribeye, provolone). Shaved ribeye, caramelised onions, peppers and melted provolone in a hoagie roll.
- `dishes/kabab-restaurant/fresh-lemonade.webp`: **Courtyard Lemonade** (Squeezed to order). Fresh-squeezed lemonade, lightly sweetened. 16 oz. Pale cloudy lemonade with ice and a lemon wheel, in the restaurant's glassware.

## Uttora Coffee House (`uttora-coffee-house`), 7 photos

The room: vintage railway dining car at night: cognac leather booths, brass lamps, polished wood ceiling. (Thin-crust pizza by the pie, gooey desserts and serious coffee. Open late for night owls.)

**Style for every Uttora Coffee House photo:** a dark polished mahogany table with a brass edge; served on white ironstone china with a thin forest-green band; drinks in a cut-crystal glass; warm tungsten lamp light, evening, gentle shadows; background: blurred brass wall lamp and a dusk-blue train window; three-quarter view, about 35°; mood: nostalgic, cosy, late-night.

- `dishes/uttora-coffee-house/pepperoni-pizza.webp`: **Night Train Pepperoni** (Crispy cup pepperoni). Tomato sauce, mozzarella and a generous layer of cup-and-char pepperoni with a drizzle of hot honey. A whole round pie; cup pepperoni curled and charred at the edges, a visible thin drizzle of hot honey.
- `dishes/uttora-coffee-house/bbq-chicken-pizza.webp`: **BBQ Chicken Pizza** (Smoky BBQ, red onion). BBQ sauce base, grilled chicken, red onion, smoked gouda and fresh cilantro. A whole round pie.
- `dishes/uttora-coffee-house/veggie-supreme-pizza.webp`: **Dining Car Veggie Supreme** (Peppers, olives, mushrooms). Roasted peppers, olives, mushrooms, red onion, tomato and mozzarella on a garlic-oil base. A whole round pie.
- `dishes/uttora-coffee-house/chocolate-lava-cake.webp`: **Midnight Lava Cake** (Molten centre, vanilla cream). Warm dark-chocolate cake with a molten centre and vanilla bean cream.
- `dishes/uttora-coffee-house/cheesecake.webp`: **Dining Car Cheesecake** (Graham crust, berry compote). Dense, creamy cheesecake on a graham cracker crust with strawberry compote.
- `dishes/uttora-coffee-house/iced-coffee.webp`: **Night Train Cold Brew** (18-hour steep). Smooth cold brew poured over ice in a tall glass and topped with a splash of cream. Dark cold brew over ice, a splash of cream swirling in, in the restaurant's glassware. No bottle.
- `dishes/uttora-coffee-house/fountain-soda.webp`: **Dining Car Soda** (Your choice of flavour). Ice-cold fountain soda. A cola-coloured soda with ice and a straw, in the restaurant's glassware. No can, bottle or logo.

## Dog Days Stand (`dog-days-stand`), 7 photos

The room: ballpark hot dog stand: red and mustard-yellow walls, stainless counter, a baseball field outside. (Ballpark-style hot dogs, loaded and griddled, with fresh-squeezed lemonade. Cash-free and quick.)

**Style for every Dog Days Stand photo:** a stainless steel counter; served on a red-and-white checked paper boat (cardboard tray); drinks in a clear plastic stadium cup; bright midday summer sun; background: blurred green ballpark grass, stands and a mustard-yellow wall; three-quarter view, about 30°; mood: sunny, playful, game-day.

- `dishes/dog-days-stand/seattle-dog.webp`: **Seattle Dog** (Cream cheese, grilled onions). Split and griddled all-beef frank with cream cheese, sweet grilled onions and sliced jalapeños on a toasted bun. NEW dish. Split, griddled frank in a toasted bun with a thick stripe of cream cheese, sweet grilled onions and sliced green jalapeños.
- `dishes/dog-days-stand/classic-hot-dog.webp`: **Classic Hot Dog** (Mustard, ketchup, relish). All-beef frank in a steamed bun with yellow mustard, ketchup and sweet relish.
- `dishes/dog-days-stand/chili-cheese-dog.webp`: **Chili Cheese Dog** (Beef chili, cheddar). Grilled all-beef frank smothered in slow-cooked beef chili and shredded cheddar.
- `dishes/dog-days-stand/chicago-dog.webp`: **Chicago Dog** (Dragged through the garden). All-beef frank on a poppy-seed bun with mustard, relish, onion, tomato, pickle spear, sport peppers and celery salt. All-beef frank, poppy-seed bun, yellow mustard, bright green relish, chopped onion, tomato wedges, a pickle spear, sport peppers, celery salt.
- `dishes/dog-days-stand/bratwurst.webp`: **Beer Bratwurst** (Sauerkraut, grain mustard). Beer-simmered pork bratwurst on a pretzel roll with sauerkraut and grain mustard. On a pretzel roll with sauerkraut and grain mustard.
- `dishes/dog-days-stand/fresh-lemonade.webp`: **Ballpark Lemonade** (Squeezed to order). Fresh-squeezed lemonade, lightly sweetened. 16 oz. Pale cloudy lemonade with ice and a lemon wheel, in the restaurant's glassware.
- `dishes/dog-days-stand/fountain-soda.webp`: **Ballpark Soda** (Your choice of flavour). Ice-cold fountain soda. A cola-coloured soda with ice and a straw, in the restaurant's glassware. No can, bottle or logo.

## Slice Republic (`slice-republic`), 5 photos

The room: classic New York pizzeria: black-and-white checker floor, red vinyl booths, marble counter, metal pizza trays. (New York slices and whole pies with a big, crunchy salad on the side. Lunch specials daily.)

**Style for every Slice Republic photo:** a white marble counter; served on a round aluminium pizza tray (pies on a raised wire stand), white paper plates otherwise; drinks in a red pebbled plastic tumbler; bright, slightly warm shop light; background: blurred red vinyl booth and checkered floor; three-quarter view, about 35°; mood: New York, no-nonsense, classic.

- `dishes/slice-republic/pepperoni-pizza.webp`: **New York Pepperoni** (Crispy cup pepperoni). Tomato sauce, mozzarella and a generous layer of cup-and-char pepperoni with a drizzle of hot honey. A whole round pie; cup pepperoni curled and charred at the edges, a visible thin drizzle of hot honey.
- `dishes/slice-republic/margherita-pizza.webp`: **New York Margherita** (Tomato, mozzarella, basil). San Marzano tomato sauce, fresh mozzarella and basil on a blistered, slow-proofed crust. A whole round pie.
- `dishes/slice-republic/veggie-supreme-pizza.webp`: **New York Veggie Supreme** (Peppers, olives, mushrooms). Roasted peppers, olives, mushrooms, red onion, tomato and mozzarella on a garlic-oil base. A whole round pie.
- `dishes/slice-republic/caesar-salad.webp`: **Deli Caesar Salad** (Romaine, parmesan, croutons). Crisp romaine, shaved parmesan, garlic croutons and a creamy anchovy Caesar dressing.
- `dishes/slice-republic/classic-hot-dog.webp`: **Corner Hot Dog** (Mustard, ketchup, relish). All-beef frank in a steamed bun with yellow mustard, ketchup and sweet relish.

## Cafecafachino (`cafecafachino`), 7 photos

The room: cosy Victorian parlour café: damask wallpaper, velvet armchairs, lace curtains, a dessert case. (A cosy café with oversized sandwiches, a proper burger and a dessert case you can't ignore.)

**Style for every Cafecafachino photo:** a small round marble side table on a dark wood base, with a lace doily; served on vintage floral bone china with a gold rim; drinks in a vintage etched glass; soft window light through lace; background: blurred plum damask wallpaper and a velvet armchair; three-quarter view, about 40°; mood: cosy, romantic, a little old-fashioned.

- `dishes/cafecafachino/club-sandwich.webp`: **Triple Club** (Turkey, bacon, avocado). Roast turkey, crispy bacon, avocado, lettuce and tomato on toasted sourdough. Stacked triple-decker on toasted sourdough, cut in triangles: roast turkey, bacon, avocado, lettuce, tomato.
- `dishes/cafecafachino/grilled-cheese.webp`: **Parlour Grilled Cheese** (Three cheeses, sourdough). Cheddar, gruyère and mozzarella griddled golden on buttery sourdough.
- `dishes/cafecafachino/rockin-burger.webp`: **Parlour Double Burger** (Double cheese, special sauce). Two smashed patties, double American cheese, shredded lettuce, tomato and a peppery special sauce on a toasted brioche bun.
- `dishes/cafecafachino/cheesecake.webp`: **Strawberry Parlour Cheesecake** (Graham crust, berry compote). Dense, creamy cheesecake on a graham cracker crust with strawberry compote.
- `dishes/cafecafachino/brownie-sundae.webp`: **Parlour Brownie Sundae** (Fudge brownie, ice cream). Warm fudge brownie, vanilla ice cream, hot fudge and toasted peanuts.
- `dishes/cafecafachino/iced-coffee.webp`: **Parlour Cold Brew** (18-hour steep). Smooth cold brew poured over ice in a tall glass and topped with a splash of cream. Dark cold brew over ice, a splash of cream swirling in, in the restaurant's glassware. No bottle.
- `dishes/cafecafachino/milkshake.webp`: **Parlour Vanilla Shake** (Hand-spun, whipped cream). Thick hand-spun vanilla shake topped with whipped cream. Thick vanilla shake with whipped cream on top, in the restaurant's glassware.

## The Golden Coop (`the-golden-coop`), 6 photos

The room: retro 1950s diner: corrugated steel, yellow tile, chrome, red stools, yellow formica tables. (Southern fried chicken by the bucket, wings in four sauces and buttermilk biscuits.)

**Style for every The Golden Coop photo:** a sunny yellow formica tabletop with a chrome edge; served on a red plastic diner basket lined with wax paper; drinks in a ribbed diner glass; bright, cheerful, saturated diner light; background: blurred chrome napkin dispenser and red diner stools; three-quarter view, about 30°; mood: retro, cheerful, comfort food.

- `dishes/the-golden-coop/fried-chicken-bucket.webp`: **Fried Chicken Bucket** (8 pieces, family size). Eight pieces of southern fried chicken with two biscuits. Feeds three or four. Eight pieces of fried chicken in a bucket (in the restaurant's style) with two biscuits beside it.
- `dishes/the-golden-coop/buffalo-wings.webp`: **Buffalo Wings** (8 wings, choose your sauce). Crispy wings tossed in the sauce of your choice, with celery and blue cheese dip. Show the default Buffalo sauce (glossy orange-red), with celery sticks and a small pot of blue cheese dip.
- `dishes/the-golden-coop/crispy-tenders.webp`: **Crispy Tenders** (Buttermilk-fried, 5 pieces). Buttermilk-brined chicken tenders, fried crisp, with honey mustard. Five tenders with a small pot of honey mustard.
- `dishes/the-golden-coop/club-sandwich.webp`: **Diner Triple Club** (Turkey, bacon, avocado). Roast turkey, crispy bacon, avocado, lettuce and tomato on toasted sourdough. Stacked triple-decker on toasted sourdough, cut in triangles: roast turkey, bacon, avocado, lettuce, tomato.
- `dishes/the-golden-coop/fresh-lemonade.webp`: **Diner Lemonade** (Squeezed to order). Fresh-squeezed lemonade, lightly sweetened. 16 oz. Pale cloudy lemonade with ice and a lemon wheel, in the restaurant's glassware.
- `dishes/the-golden-coop/fountain-soda.webp`: **Diner Fountain Soda** (Your choice of flavour). Ice-cold fountain soda. A cola-coloured soda with ice and a straw, in the restaurant's glassware. No can, bottle or logo.

## Green Fork (`green-fork`), 5 photos

The room: greenhouse conservatory: white iron and glass, lush plants, terracotta, a salad bar. (Big bowls and bright salads for dinner. Opens in the evening, so check back later.)

**Style for every Green Fork photo:** a light terrazzo tabletop; served on wide shallow handmade bowls in a sage-green glaze; drinks in a tall clear glass with a sprig of mint as a background prop only; soft, bright diffused greenhouse daylight; background: blurred lush green plants and terracotta pots; higher view, about 60°; mood: bright, green, healthy.

- `dishes/green-fork/greek-salad.webp`: **Greek Salad** (Feta, olives, cucumber). Tomato, cucumber, red onion, kalamata olives and feta with oregano vinaigrette.
- `dishes/green-fork/cobb-salad.webp`: **Cobb Salad** (Chicken, bacon, egg, avocado). Grilled chicken, bacon, egg, avocado, tomato and blue cheese over greens.
- `dishes/green-fork/caesar-salad.webp`: **Caesar Salad** (Romaine, parmesan, croutons). Crisp romaine, shaved parmesan, garlic croutons and a creamy anchovy Caesar dressing.
- `dishes/green-fork/caprese-panini.webp`: **Greenhouse Caprese Panini** (Mozzarella, tomato, pesto). Fresh mozzarella, ripe tomato and basil and pine nut pesto pressed in ciabatta.
- `dishes/green-fork/fresh-lemonade.webp`: **Greenhouse Lemonade** (Squeezed to order). Fresh-squeezed lemonade, lightly sweetened. 16 oz. Pale cloudy lemonade with ice and a lemon wheel, in the restaurant's glassware.
