You are working in my local checkout of a mobile-first food-ordering web app (npm workspaces: apps/web React + Vite, apps/server Hono + SQLite). Every restaurant, dish and category image currently shows an illustrated placeholder because no photo files exist yet. Your job: generate AI images and install them so the placeholders are replaced. Do not change any app code, seed data, or tests unless a step below says so.

## Where files go (exact names matter)

The server serves `apps/server/public/images/**` at `/images/**`, and checks on every request whether the file exists, so a new file shows up on the next page load (no reseed, no rebuild). Names are fixed by `apps/server/src/seed/seed.ts`; a misspelled name silently keeps the placeholder. All files are WebP.

- `apps/server/public/images/restaurants/<restaurant-id>.webp`: 14 files
- `apps/server/public/images/dishes/<dish-slug>.webp`: 33 files (one per dish kind, shared by every restaurant that sells it)
- `apps/server/public/images/categories/<category-id>.webp`: 8 files

## Where each image is shown (all use object-fit: cover, so they get cropped)

- Restaurant photo: home/results card at 2.4:1 (wide band) and as the first slide of the restaurant page carousel (full width, 260 to 360px tall). Generate 16:9, export 1600x900. Keep the subject in the middle horizontal band so a 2.4:1 crop still works. Alt text the app uses: "Inside <restaurant name>", so show the restaurant's interior or counter, not a dish close-up.
- Dish photo: dish cards at 4:3, the dish page hero (wide on phones, 1:1 on desktop), search suggestions at 4:3, and slides 2 to 4 of restaurant carousels. Generate 1:1, export 1200x1200, with the dish centred and about 15% clear margin on every side so both 4:3 and 1:1 crops keep the whole dish. Alt text the app uses: "<dish name>: <tagline>", so the picture must visibly match the tagline (e.g. jalapeños on the jalapeño burger, cup pepperoni on the pepperoni pizza).
- Category image: small round-ish thumbnail inside a category chip (about 48 to 60px) and a 4:3 tile on the Categories page. Generate 1:1, export 512x512, a single iconic item centred on a plain background.

## Size budget

WebP, quality about 75 to 80. Targets: dishes ≤ 120 KB each, restaurants ≤ 180 KB, categories ≤ 30 KB. Total for all 55 files under 6 MB. Use whatever converter is already on this machine (e.g. `cwebp`, or macOS `sips` to PNG then `cwebp`). Do NOT add an npm dependency for this; if you think one is needed, stop and ask me first.

## Art direction (keep all 55 consistent; match the designs in `Designs/*.png`)

- Bright, warm, appetising, natural daylight, soft shadows, shallow depth of field. Clean and modern, like a delivery-app menu, not moody fine dining.
- Palette that sits well next to the app's orange brand (#FF7622 / #C2410C), cream and light grey surfaces: warm wood, white ceramic, light stone. Avoid heavy blue/green casts.
- Dishes: three-quarter (about 45°) angle, one serving on a plain plate, board or paper wrap, plain light background, no cutlery clutter, no hands.
- Restaurants: wide interior or counter shot that fits the description (e.g. a 900° pizza oven for Pansi, a ballpark-style stand for Dog Days, a café counter for the coffee places). No people's faces, no readable text, signage, logos or real brand names anywhere in any image.
- Categories: one clean hero item per category on a soft cream/peach background, same angle and lighting for all 8.
- No text, watermarks, borders or frames baked into any image.

## The full list (file name | name | what it must show)

RESTAURANTS -> apps/server/public/images/restaurants/<id>.webp (alt text the app uses: "Inside <name>")
- rose-garden.webp | Rose Garden Restaurant | A neighbourhood favourite since 2009. Juicy burgers, crispy chicken and fresh salads made from scratch every morning.
- burger-bistro.webp | Burger Bistro | Smash burgers, wood-fired pizza and pressed sandwiches. Casual bistro cooking with a little swagger.
- tasty-treat-gallery.webp | Tasty Treat Gallery | Desserts that look as good as they taste, plus light lunches and the best cold brew on the block.
- pansi-restaurant.webp | Pansi Restaurant | Neapolitan-style pizza from a 900° oven, crisp salads and a short, honest drinks list.
- american-spicy-burger-shop.webp | American Spicy Burger Shop | Everything here has a kick. Jalapeño burgers, Nashville hot wings and shakes to cool you down.
- cafenio-coffee-club.webp | Cafenio Coffee Club | Specialty coffee, all-day sandwiches and something sweet. Your second office, now delivering.
- kaji-firm-kitchen.webp | Kaji Firm Kitchen | Farm-to-table comfort food: grass-fed burgers, grilled chicken plates and big seasonal salads.
- kabab-restaurant.webp | Kabab Restaurant | Charcoal-grilled everything. Burgers, chicken plates and sandwiches with house pickles and garlic sauce.
- uttora-coffee-house.webp | Uttora Coffee House | Thin-crust pizza by the pie, gooey desserts and serious coffee. Open late for night owls.
- dog-days-stand.webp | Dog Days Stand | Ballpark-style hot dogs, loaded and griddled, with fresh-squeezed lemonade. Cash-free and quick.
- slice-republic.webp | Slice Republic | New York slices and whole pies with a big, crunchy salad on the side. Lunch specials daily.
- cafecafachino.webp | Cafecafachino | A cosy café with oversized sandwiches, all-day breakfast burgers and a dessert case you can't ignore.
- the-golden-coop.webp | The Golden Coop | Southern fried chicken by the bucket, wings in four sauces and buttermilk biscuits.
- green-fork.webp | Green Fork | Big bowls and bright salads for dinner. Opens in the evening, so check back later.

DISHES -> apps/server/public/images/dishes/<slug>.webp (alt text the app uses: "<name>: <tagline>"; one photo is shared by every restaurant that sells the dish)
- classic-cheeseburger.webp | Classic Cheeseburger | Cheddar, pickles, house sauce | A quarter-pound beef patty with melted cheddar, crunchy pickles, onion and our tangy house sauce on a toasted brioche bun.
- smokin-burger.webp | Smokin' Burger | Smoked bacon, BBQ glaze | Flame-grilled beef stacked with smoked bacon, aged cheddar, crispy onions and a sticky hickory BBQ glaze.
- rockin-burger.webp | Rockin' Burger | Double cheese, special sauce | Two smashed patties, double American cheese, shredded lettuce, tomato and a peppery special sauce that rocks.
- spicy-jalapeno-burger.webp | Spicy Jalapeño Burger | Pepper jack, fresh jalapeños | Beef patty with pepper jack, fresh and pickled jalapeños, chipotle mayo and charred onions. Brings the heat.
- mushroom-swiss-burger.webp | Mushroom Swiss Burger | Sautéed mushrooms, Swiss | Juicy beef topped with garlicky sautéed mushrooms and melted Swiss cheese on a toasted bun.
- veggie-burger.webp | Garden Veggie Burger | Black bean patty, avocado | House-made black bean and quinoa patty with avocado, lettuce, tomato and lemon-herb mayo.
- margherita-pizza.webp | Margherita | Tomato, mozzarella, basil | San Marzano tomato sauce, fresh mozzarella and basil on a blistered, slow-proofed crust.
- pepperoni-pizza.webp | Pepperoni | Crispy cup pepperoni | Tomato sauce, mozzarella and a generous layer of cup-and-char pepperoni with a drizzle of hot honey.
- prosciutto-funghi-pizza.webp | Prosciutto e Funghi | Ham, mushrooms, tomato | Prosciutto e funghi is a pizza variety topped with tomato sauce, mozzarella, cured ham and roasted mushrooms.
- bbq-chicken-pizza.webp | BBQ Chicken Pizza | Smoky BBQ, red onion | BBQ sauce base, grilled chicken, red onion, smoked gouda and fresh cilantro.
- veggie-supreme-pizza.webp | Veggie Supreme | Peppers, olives, mushrooms | Roasted peppers, olives, mushrooms, red onion and tomato on a garlic-oil base.
- classic-hot-dog.webp | Classic Hot Dog | Mustard, ketchup, relish | All-beef frank in a steamed bun with yellow mustard, ketchup and sweet relish.
- chili-cheese-dog.webp | Chili Cheese Dog | Beef chili, cheddar | Grilled frank smothered in slow-cooked beef chili and shredded cheddar.
- chicago-dog.webp | Chicago Dog | Dragged through the garden | Poppy-seed bun, mustard, relish, onion, tomato, pickle spear, sport peppers and celery salt.
- bratwurst.webp | Beer Bratwurst | Sauerkraut, grain mustard | Beer-simmered bratwurst on a pretzel roll with sauerkraut and grain mustard.
- club-sandwich.webp | Triple Club | Turkey, bacon, avocado | Roast turkey, crispy bacon, avocado, lettuce and tomato on toasted sourdough.
- grilled-cheese.webp | Ultimate Grilled Cheese | Three cheeses, sourdough | Cheddar, gruyère and mozzarella griddled golden on buttery sourdough.
- philly-cheesesteak.webp | Philly Cheesesteak | Shaved ribeye, provolone | Shaved ribeye, caramelised onions, peppers and melted provolone in a hoagie roll.
- caprese-panini.webp | Caprese Panini | Mozzarella, tomato, pesto | Fresh mozzarella, ripe tomato and basil pesto pressed in ciabatta.
- buffalo-wings.webp | Buffalo Wings | 8 wings, choose your sauce | Crispy wings tossed in the sauce of your choice, with celery and blue cheese dip.
- crispy-tenders.webp | Crispy Tenders | Buttermilk-fried, 5 pieces | Buttermilk-brined chicken tenders, fried crisp, with honey mustard.
- fried-chicken-bucket.webp | Fried Chicken Bucket | 8 pieces, family size | Eight pieces of southern fried chicken with two biscuits. Feeds three or four.
- grilled-chicken-plate.webp | Grilled Chicken & Rice | Herb chicken, garlic rice | Herb-marinated grilled chicken over garlic rice with a crisp side salad.
- caesar-salad.webp | Caesar Salad | Romaine, parmesan, croutons | Crisp romaine, shaved parmesan, garlic croutons and creamy Caesar dressing.
- greek-salad.webp | Greek Salad | Feta, olives, cucumber | Tomato, cucumber, red onion, kalamata olives and feta with oregano vinaigrette.
- cobb-salad.webp | Cobb Salad | Chicken, bacon, egg, avocado | Grilled chicken, bacon, egg, avocado, tomato and blue cheese over greens.
- chocolate-lava-cake.webp | Chocolate Lava Cake | Molten centre, vanilla cream | Warm dark-chocolate cake with a molten centre and vanilla bean cream.
- cheesecake.webp | New York Cheesecake | Graham crust, berry compote | Dense, creamy cheesecake on a graham cracker crust with strawberry compote.
- brownie-sundae.webp | Brownie Sundae | Fudge brownie, ice cream | Warm fudge brownie, vanilla ice cream, hot fudge and toasted peanuts.
- fountain-soda.webp | Fountain Soda | Your choice of flavour | Ice-cold fountain soda.
- fresh-lemonade.webp | Fresh Lemonade | Squeezed to order | Fresh-squeezed lemonade, lightly sweetened. 16 oz.
- iced-coffee.webp | Cold Brew | 18-hour steep | Smooth cold brew over ice, 16 oz bottle. Add milk on request.
- milkshake.webp | Vanilla Milkshake | Hand-spun, whipped cream | Thick hand-spun vanilla shake topped with whipped cream.

CATEGORIES -> apps/server/public/images/categories/<id>.webp
- burger.webp | Burger
- pizza.webp | Pizza
- hot-dog.webp | Hot Dog
- sandwich.webp | Sandwich
- chicken.webp | Chicken
- salad.webp | Salad
- dessert.webp | Dessert
- drinks.webp | Drinks

## Verify before you finish

1. Every name above has a file. From the repo root: 
   `for d in restaurants dishes categories; do ls apps/server/public/images/$d | wc -l; done` must print 14, 33, 8, and check for typos by comparing against the list (any extra or misspelled file is a bug).
2. Sizes: `du -ch apps/server/public/images/*/*.webp | tail -1` is under 6 MB, and no single file is over its budget.
3. Run the app: `npm run dev` (or `npm run preview`), open http://localhost:5173 (dev) or :3001 (preview) at phone width (390px) and at desktop width. Check Home, a restaurant page (carousel), a dish page, Categories and search suggestions. No placeholder illustrations should remain, and no crop should cut off the main subject.
4. `npm run check` still passes.

## Keep the docs accurate (the spec has a decision log; add rows, don't silently edit old ones)

- `docs/SPEC.md`: D9 said royalty-free stock photos and D7 (AI images) was superseded. Add a new dated decision row (next free D number) saying the photos are AI-generated with Google Antigravity, which model, and that this closes D10. Do not rewrite D7/D9/D10; their history stays.
- `README.md`: update the "Photos show illustrated placeholders" note and the "Still open: real photos (D10)" line.
- Alt text comes from the seed data and already describes each dish/restaurant; if any generated image doesn't match its alt text, regenerate the image rather than changing the alt.
- Add `apps/server/public/images/CREDITS.md` noting the images are AI-generated, the tool and model, and the date.

Commit on a new branch (e.g. `feature/ai-photos`) in small commits (images per folder, then docs), and don't push; I'll review first.
