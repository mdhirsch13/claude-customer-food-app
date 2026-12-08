# Prompt: re-shoot 36 dish photos with no drink beside the food (ChatGPT image generation)

Paste everything below the line into ChatGPT. These 36 food photos each show a glass, cup or jar next to the dish. A customer could read that as a drink coming with the order, and some of the drinks aren't even on the menu (orange juice, wine). Each restaurant's style is unchanged apart from the glassware, which is dropped because none of these photos is a drink. The full prompt for all 97 photos is `chatgpt-restaurant-dish-images.md` beside this file.

---

You are re-shooting 36 food photos for a mobile food-ordering web app. Each restaurant has its own photo style, taken from its dining room. Keep each restaurant's style text word for word for each of its dishes, so its menu still looks like one photo shoot and matches the photos that are not being replaced.

**The reason for this re-shoot: no drink of any kind in the photo.** That means no glass, cup, jar, bottle, can or straw, in front or in the background, blurred or not, and no water, juice, soda, tea, coffee or wine. The only things in the frame are the dish, its plate or basket, and the table and background the style block describes.

## Every photo

- Photorealistic food photography, square 1:1, one serving of the dish, centred, with about 15% clear margin on every side (the app crops to 4:3 and 1:1).
- **The food must match its description exactly.** Show every ingredient the description names, and add no food it doesn't name (no fries, no extra sides, no garnish that isn't listed). Props in the restaurant's style are fine in the background, never on the food.
- No people, hands, text, menus, logos, brand names, watermarks or borders.
- Appetising and in focus on the food, shallow depth of field on the background.
- Buns and bread are plain, with no sesame or other seeds, unless the description names them (sesame is a major allergen the app would have to warn about). The Chicago Dog's poppy-seed bun is the only seeded one.
- No side drink or other food next to the dish unless the description names it.

## Files

- Save each as WebP, 1200x1200, quality about 78, **at most 100 KB**, over the existing file at the path given (`apps/server/public/images/...`). Keep the names exactly.
- When a restaurant is done, run `npm run photos:copies -w @food/server` (remakes the smaller copies cards use), then `npm run check`.
- Commit one restaurant per commit on the PR branch `feature/ai-photos`, for example `assets: re-shoot Rose Garden without drinks`.

## Check before you finish

1. 36 files, replacing the 36 listed below. `npm run check` passes.
2. Each file is 1200x1200 WebP and at most 100 KB.
3. Look at every photo for a glass, cup, jar or straw anywhere in the frame. There must be none.
4. Put each new photo next to a photo from the same restaurant that isn't being replaced. They should look like one shoot.
5. Read each description again and check every named ingredient is visible.

## Rose Garden Restaurant (`rose-garden`), 7 photos

The room: bright neighbourhood bistro: cream subway tile, light oak tables, bentwood chairs, potted plants, big morning windows. (A neighbourhood favourite since 2009. Juicy burgers, crispy chicken and fresh salads made from scratch every morning.)

**Style for every Rose Garden Restaurant photo:** a light oak tabletop; served on matte cream stoneware with a thin rim; soft morning daylight from a window on the left; background: blurred cream tile and a potted green plant; three-quarter view, about 40°; mood: fresh, homely, airy.

- `dishes/rose-garden/smokin-burger.webp`: **Hickory Bacon Burger** (Smoked bacon, BBQ glaze). Flame-grilled beef stacked with smoked bacon, aged cheddar, crispy onions and a sticky hickory BBQ glaze on a toasted brioche bun.
- `dishes/rose-garden/classic-cheeseburger.webp`: **Sunday Cheeseburger** (Cheddar, pickles, house sauce). A quarter-pound beef patty with melted cheddar, crunchy pickles, onion and our tangy house sauce on a toasted brioche bun.
- `dishes/rose-garden/veggie-burger.webp`: **Garden Veggie Burger** (Black bean patty, avocado). House-made black bean and quinoa patty with avocado, lettuce, tomato and lemon-herb mayo on a toasted brioche bun.
- `dishes/rose-garden/buffalo-wings.webp`: **Back Porch Buffalo Wings** (8 wings, choose your sauce). Crispy wings tossed in the sauce of your choice, with celery and blue cheese dip. Show the default Buffalo sauce (glossy orange-red), with celery sticks and a small pot of blue cheese dip.
- `dishes/rose-garden/crispy-tenders.webp`: **Buttermilk Chicken Tenders** (Buttermilk-fried, 5 pieces). Buttermilk-brined chicken tenders, fried crisp, with honey mustard. Five tenders with a small pot of honey mustard.
- `dishes/rose-garden/cobb-salad.webp`: **Garden Cobb Salad** (Chicken, bacon, egg, avocado). Grilled chicken, bacon, egg, avocado, tomato and blue cheese over greens.
- `dishes/rose-garden/caesar-salad.webp`: **Homestyle Caesar Salad** (Romaine, parmesan, croutons). Crisp romaine, shaved parmesan, garlic croutons and a creamy anchovy Caesar dressing.

## Tasty Treat Gallery (`tasty-treat-gallery`), 5 photos

The room: minimal gallery-like patisserie: pale oak, white marble counter, glass pastry cases. (Desserts that look as good as they taste, plus light lunches and the best cold brew on the block.)

**Style for every Tasty Treat Gallery photo:** white Carrara marble; served on fine white porcelain with a thin gold rim and a blush-pink linen napkin; soft, even, high-key gallery light; background: blurred glass pastry case and pale oak; higher view, about 55°; mood: elegant, precise, pastry-shop polish.

- `dishes/tasty-treat-gallery/chocolate-lava-cake.webp`: **Chocolate Lava Cake** (Molten centre, vanilla cream). Warm dark-chocolate cake with a molten centre and vanilla bean cream.
- `dishes/tasty-treat-gallery/cheesecake.webp`: **New York Cheesecake** (Graham crust, berry compote). Dense, creamy cheesecake on a graham cracker crust with strawberry compote.
- `dishes/tasty-treat-gallery/brownie-sundae.webp`: **Brownie Sundae** (Fudge brownie, ice cream). Warm fudge brownie, vanilla ice cream, hot fudge and toasted peanuts.
- `dishes/tasty-treat-gallery/caprese-panini.webp`: **Gallery Caprese Panini** (Mozzarella, tomato, pesto). Fresh mozzarella, ripe tomato and basil and pine nut pesto pressed in ciabatta.
- `dishes/tasty-treat-gallery/club-sandwich.webp`: **Gallery Club** (Turkey, bacon, avocado). Roast turkey, crispy bacon, avocado, lettuce and tomato on toasted sourdough. Stacked triple-decker on toasted sourdough, cut in triangles: roast turkey, bacon, avocado, lettuce, tomato.

## Pansi Restaurant (`pansi-restaurant`), 6 photos

The room: Neapolitan trattoria: a cobalt-blue tiled wood-fired oven, terracotta floor, marble bistro tables, lemons and basil. (Neapolitan-style pizza from a 900° oven, crisp salads and a short, honest drinks list.)

**Style for every Pansi Restaurant photo:** a round white marble bistro table on terracotta tiles; served on hand-painted cobalt-and-white Italian majolica plates (pizzas on a well-used wooden peel); warm fire glow from the left with soft daylight fill; background: blurred cobalt tile oven with flames, a lemon on the table edge; three-quarter view, about 35°; mood: Southern Italian, sun-warmed, handmade.

- `dishes/pansi-restaurant/margherita-pizza.webp`: **Margherita** (Tomato, mozzarella, basil). San Marzano tomato sauce, fresh mozzarella and basil on a blistered, slow-proofed crust. A whole round pie.
- `dishes/pansi-restaurant/prosciutto-funghi-pizza.webp`: **Prosciutto e Funghi** (Ham, mushrooms, tomato). Tomato sauce, fresh mozzarella, folds of cured ham and roasted mushrooms on a blistered crust. A whole round pie.
- `dishes/pansi-restaurant/pepperoni-pizza.webp`: **Pepperoni** (Crispy cup pepperoni). Tomato sauce, mozzarella and a generous layer of cup-and-char pepperoni with a drizzle of hot honey. A whole round pie; cup pepperoni curled and charred at the edges, a visible thin drizzle of hot honey.
- `dishes/pansi-restaurant/veggie-supreme-pizza.webp`: **Veggie Supreme** (Peppers, olives, mushrooms). Roasted peppers, olives, mushrooms, red onion, tomato and mozzarella on a garlic-oil base. A whole round pie.
- `dishes/pansi-restaurant/greek-salad.webp`: **Mediterranean Greek Salad** (Feta, olives, cucumber). Tomato, cucumber, red onion, kalamata olives and feta with oregano vinaigrette.
- `dishes/pansi-restaurant/caesar-salad.webp`: **Trattoria Caesar Salad** (Romaine, parmesan, croutons). Crisp romaine, shaved parmesan, garlic croutons and a creamy anchovy Caesar dressing.

## American Spicy Burger Shop (`american-spicy-burger-shop`), 5 photos

The room: bright modern burger counter: glossy burnt-orange tile, white subway tile, stainless steel. (Everything here has a kick. Jalapeño burgers, Nashville hot wings and shakes to cool you down.)

**Style for every American Spicy Burger Shop photo:** a glossy burnt-orange tiled counter; served on a stainless steel tray lined with red-and-white checked paper; bright, crisp overhead light with punchy saturation; background: blurred white subway tile and stainless kitchen; three-quarter view, about 30°; mood: bold, hot, high-energy (a couple of whole red chillies as props are fine, never on the food).

- `dishes/american-spicy-burger-shop/spicy-jalapeno-burger.webp`: **Spicy Jalapeño Burger** (Pepper jack, fresh jalapeños). Beef patty with pepper jack, fresh and pickled jalapeños, chipotle mayo and charred onions on a toasted brioche bun. Brings the heat.
- `dishes/american-spicy-burger-shop/smokin-burger.webp`: **Smokin' Burger** (Smoked bacon, BBQ glaze). Flame-grilled beef stacked with smoked bacon, aged cheddar, crispy onions and a sticky hickory BBQ glaze on a toasted brioche bun.
- `dishes/american-spicy-burger-shop/classic-cheeseburger.webp`: **Counter Cheeseburger** (Cheddar, pickles, house sauce). A quarter-pound beef patty with melted cheddar, crunchy pickles, onion and our tangy house sauce on a toasted brioche bun.
- `dishes/american-spicy-burger-shop/buffalo-wings.webp`: **Red Counter Buffalo Wings** (8 wings, choose your sauce). Crispy wings tossed in the sauce of your choice, with celery and blue cheese dip. Show the default Buffalo sauce (glossy orange-red), with celery sticks and a small pot of blue cheese dip.
- `dishes/american-spicy-burger-shop/crispy-tenders.webp`: **Counter Crispy Tenders** (Buttermilk-fried, 5 pieces). Buttermilk-brined chicken tenders, fried crisp, with honey mustard. Five tenders with a small pot of honey mustard.

## Cafenio Coffee Club (`cafenio-coffee-club`), 3 photos

The room: industrial glasshouse coffee bar: steel and glass roof, polished concrete, a curved stainless espresso bar. (Specialty coffee, all-day sandwiches and something sweet. Your second office, now delivering.)

**Style for every Cafenio Coffee Club photo:** a polished concrete tabletop; served on matte grey ceramic and brushed stainless steel, kraft paper for sandwiches; cool, even daylight from a glass roof; background: blurred steel window grid and an espresso machine; three-quarter view, about 45°; mood: modern, minimal, work-friendly.

- `dishes/cafenio-coffee-club/grilled-cheese.webp`: **Pressed Grilled Cheese** (Three cheeses, sourdough). Cheddar, gruyère and mozzarella griddled golden on buttery sourdough.
- `dishes/cafenio-coffee-club/caprese-panini.webp`: **Caprese Panini** (Mozzarella, tomato, pesto). Fresh mozzarella, ripe tomato and basil and pine nut pesto pressed in ciabatta.
- `dishes/cafenio-coffee-club/club-sandwich.webp`: **Coffee Club Triple** (Turkey, bacon, avocado). Roast turkey, crispy bacon, avocado, lettuce and tomato on toasted sourdough. Stacked triple-decker on toasted sourdough, cut in triangles: roast turkey, bacon, avocado, lettuce, tomato.

## Kaji Firm Kitchen (`kaji-firm-kitchen`), 7 photos

The room: farm-to-table barn kitchen: reclaimed timber, a long harvest table, open barn doors onto fields. (Farm-to-table comfort food: grass-fed burgers, grilled chicken plates and big seasonal salads.)

**Style for every Kaji Firm Kitchen photo:** a rough reclaimed barn-wood table; served on speckled handmade stoneware in an oatmeal glaze, a linen napkin; low golden late-afternoon sun; background: blurred barn timbers and a jar of wildflowers; three-quarter view, about 40°; mood: farmhouse, wholesome, seasonal.

- `dishes/kaji-firm-kitchen/mushroom-swiss-burger.webp`: **Barn Mushroom Swiss Burger** (Sautéed mushrooms, Swiss). Juicy beef topped with garlicky sautéed mushrooms and melted Swiss cheese on a toasted brioche bun.
- `dishes/kaji-firm-kitchen/veggie-burger.webp`: **Harvest Bean Burger** (Black bean patty, avocado). House-made black bean and quinoa patty with avocado, lettuce, tomato and lemon-herb mayo on a multigrain bun topped with sunflower and flax seeds.
- `dishes/kaji-firm-kitchen/classic-cheeseburger.webp`: **Farmhouse Cheeseburger** (Cheddar, pickles, house sauce). A quarter-pound beef patty with melted cheddar, crunchy pickles, onion and our tangy house sauce on a toasted brioche bun.
- `dishes/kaji-firm-kitchen/grilled-chicken-plate.webp`: **Herb Garden Chicken & Rice** (Herb chicken, garlic rice). Herb-marinated grilled chicken over garlic rice with a crisp side salad. Sliced herb-grilled chicken on garlic rice, with a small crisp side salad on the same plate.
- `dishes/kaji-firm-kitchen/fried-chicken-bucket.webp`: **Farmhouse Fried Chicken** (8 pieces, family size). Eight pieces of southern fried chicken with two biscuits. Feeds three or four. Eight pieces of fried chicken in a bucket (in the restaurant's style) with two biscuits beside it.
- `dishes/kaji-firm-kitchen/cobb-salad.webp`: **Farmstand Cobb Salad** (Chicken, bacon, egg, avocado). Grilled chicken, bacon, egg, avocado, tomato and blue cheese over greens.
- `dishes/kaji-firm-kitchen/greek-salad.webp`: **Farmstand Greek Salad** (Feta, olives, cucumber). Tomato, cucumber, red onion, kalamata olives and feta with oregano vinaigrette.

## Green Fork (`green-fork`), 3 photos

The room: greenhouse conservatory: white iron and glass, lush plants, terracotta, a salad bar. (Big bowls and bright salads for dinner. Opens in the evening, so check back later.)

**Style for every Green Fork photo:** a light terrazzo tabletop; served on wide shallow handmade bowls in a sage-green glaze; soft, bright diffused greenhouse daylight; background: blurred lush green plants and terracotta pots; higher view, about 60°; mood: bright, green, healthy.

- `dishes/green-fork/greek-salad.webp`: **Greek Salad** (Feta, olives, cucumber). Tomato, cucumber, red onion, kalamata olives and feta with oregano vinaigrette.
- `dishes/green-fork/caesar-salad.webp`: **Caesar Salad** (Romaine, parmesan, croutons). Crisp romaine, shaved parmesan, garlic croutons and a creamy anchovy Caesar dressing.
- `dishes/green-fork/caprese-panini.webp`: **Greenhouse Caprese Panini** (Mozzarella, tomato, pesto). Fresh mozzarella, ripe tomato and basil and pine nut pesto pressed in ciabatta.
