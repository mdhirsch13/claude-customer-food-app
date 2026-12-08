# Customer Food App: Specification

Status: D1 to D16 decided, none open · Last updated 2026-12-08

This document is the single source of truth for what we are building and why. Code should follow it; when the code needs to diverge, update this file in the same change.

Contents

1. [Gaps and Decisions](#1-gaps-and-decisions) (open questions first, then the decision log)
2. [Design review](#2-design-review)
3. [Architecture](#3-architecture)
4. [Screens and flows](#4-screens-and-flows)
5. [Data model](#5-data-model)
6. [API](#6-api)
7. [Server state vs client state](#7-server-state-vs-client-state)
8. [States: loading, empty, error](#8-states-loading-empty-error) and [Demo Mode / edge cases](#81-demo-mode-and-edge-cases)
9. [Accessibility](#9-accessibility)
10. [Desktop-width layout](#10-desktop-width-layout)
11. [Motion](#11-motion)
12. [Seed data](#12-seed-data)
13. [Milestone plan](#13-milestone-plan)

---

## 1. Gaps and Decisions

Each entry names the gap, the default, and why. **D-** items are the ones Maxwell decides; everything else goes ahead with the stated default unless overruled. Changes to decided items are added to the [decision log](#decision-log) with a date rather than edited silently.

### Open questions for Maxwell

New questions go here first, then move to the decision log once answered.

| # | Question | Proposed default | Why |
|---|----------|------------------|-----|
| | _None open. D10 was answered by D14._ | | |

### Decision log

| # | Decision | Decided | Detail |
|---|----------|---------|--------|
| D1 | **Second restaurant: ask first, then clear the cart.** | 2026-12-07 | One restaurant per cart. Adding from another restaurant opens a confirm dialog: "Start a new order? Your cart has items from *Rose Garden*. Adding this will clear them." **Start new order** clears the cart and adds the item; **Keep current cart** (default focus) cancels. Reason: matches mainstream delivery apps, keeps one order = one restaurant = one delivery fee and ETA. |
| D2 | **Use the deeper brand orange for text and text-bearing buttons.** | 2026-12-07 | The design orange `#FF7622` is 2.67:1 on white and fails WCAG AA. Tokens: `--color-brand` `#FF7622` for icons, badges, selected-chip fills and decoration; `--color-brand-strong` `#C2410C` (5.18:1) for orange text and as the fill of buttons with white text; secondary grey text `#6B7085` (4.9:1) instead of `#A0A5BA` (2.45:1). |
| D3 | **Fully responsive app.** | 2026-12-07 | Designed mobile-first but intentionally for every width, not a stretched phone or a centered phone column. Breakpoints and layout in [§10](#10-desktop-width-layout). |
| D4 | **Quick add "+" adds the dish with its defaults.** | 2026-12-07 | Default size, quantity 1, and any options selected by default (see D8), then the cart bottom-sheet animation plays. Tapping the card body opens details. If a dish has no valid default (required choice with no default), "+" opens details instead. |
| D5 | **Absolute price per size; cards show "from" the cheapest size.** | 2026-12-07 | Only some dishes have sizes: pizzas (10″/14″/16″) and fountain sodas (S/M/L). Burgers, sides and fixed-size drinks (cans, bottles) have a single price and no size selector. Card price for sized dishes reads "from $X". |
| D6 | **Demo Mode control panel, covering the order edge cases.** | 2026-12-07 | Full scenario list in [§8.1](#81-demo-mode-and-edge-cases). |
| D7 | ~~AI-generated images instead of stock photos.~~ Superseded by D9. | 2026-12-07 | AI generation was chosen first, but no image model is available in the build environment, so D9 reverts to the original proposal. |
| D8 | **Dishes can have add-on options.** | 2026-12-07 | Option groups per dish, e.g. "Extras" (multi-select, "Bacon +$2.00") or "Spice level" (single-select, one default). Shown on the dish screen under Size. Quick add (D4) includes default options; a dish whose required group has no default opens details instead. Cart lines are identified by dish + size + options. Tables in [§5](#5-data-model). Built in M3. |
| D9 | ~~**Royalty-free food photos, bundled in the repo.**~~ Superseded by D14. | 2026-12-07 | Real photos from Unsplash or Pexels (both licences allow free use without attribution; we credit them anyway in `assets/CREDITS.md`). About 14 restaurant heroes, 24 dishes and 8 category images, resized to WebP at 400w and 800w (~3 to 4 MB total) and served as static files. No hotlinking. Picked to avoid real brand logos or recognisable faces. |
| D10 | ~~**Get the D9 photos from the stock photo sites.**~~ Superseded by D14. | 2026-12-07 | The cloud build environment could not reach Unsplash, Pexels or Openverse, so D9's photos could not be fetched there. Until a photo source was settled, the app showed illustrated placeholders. D14 then replaced stock photos with AI-generated ones. |
| D11 | **Build the desktop top bar (§10) in M5.** | 2026-12-07 | At 1024px and wider, §10's persistent top bar (logo, address, inline search with a suggestions popover, Orders, Cart) is built in M5, once Search (M2 part 4) and Orders (M4) exist for it to hold. Until then, wider screens keep the phone header with a 3-column restaurant grid. |
| D12 | **Make the "Start a new order?" buttons the same size, with Keep as the primary (M5).** | 2026-12-08 | In the D1 dialog, **Keep current cart** becomes the filled primary button, since it is the safe default and already has focus. **Start new order** becomes the outlined secondary. Both get the same height and type style. Today the primary variant is 62px and uppercase while the secondary is 44px in sentence case, so the button that clears the cart is the loudest one. Asked by Maxwell after M3 part 2; built in M5 with the rest of the polish. |
| D13 | **Animate the order step that is underway (M5).** | 2026-12-08 | On the order status tracker, the next step not yet reached (Preparing after Confirmed, then On the way or Ready for pickup) shows an in-progress animation, such as a pulsing ring on its circle and a line filling toward it, so the customer can see work is happening between steps. Done steps stay ticked; the animation stops on a terminal status. With reduced motion it is a static highlighted ring instead. Asked by Maxwell after M4 part 2; built in M5 with the rest of the motion work. |
| D14 | **Ship AI-generated menu photos.** | 2026-12-07 | Supersedes D9 and closes D10. Google Antigravity (gemini-3.1-flash-image) generated all eight category images and four restaurant interiors. OpenAI image generation in Codex supplied the other ten interiors and all 33 dish photos. See the image credits for file attribution. |
| D15 | **Give each restaurant its own dish photos, in its own style.** | 2026-12-08 | With one shared photo per dish, every restaurant's menu looked like the same kitchen. Each restaurant gets its own photo of every dish it sells (`dishes/<restaurant>/<slug>.webp`), styled after its dining room: alike within a restaurant, different between restaurants. The shared per-dish photos were then removed, and a seed test checks that every dish on every menu has its own. Asked by Maxwell after D14. Dog Days Stand also gets a Seattle Dog, shown in its carousel. |
| D16 | **Give every dish a unique name, and list allergens as the allergen.** | 2026-12-08 | No two restaurants share a dish name, so a search result, cart line or order names one restaurant's dish: one restaurant keeps each recipe's name and the others get their own (`dishNames` in the seed data); a restaurant whose photo differs from the recipe gets its own description (`dishDescriptions`). An ingredient that carries a major allergen is listed as that allergen (Wheat, Milk, Egg, Peanut, Sesame and so on), not as the food (Bun, Dough, Cheese). Asked by Maxwell after D15. |
| D17 | **Complete the search field inline from the first letter.** | 2026-12-08 | As in the Step 2 mock, typing "b" shows "B**urger**" with the untyped letters in grey after the caret. A new `GET /api/typeahead` returns names that start with the text: categories, then restaurants, then dishes. Like a browser's address bar, Enter searches the completed name (so "b" then Enter opens the Burger category), and Tab, → or End, or a tap on the grey letters, fills it in. Escape, or deleting a letter, hides it until the next letter, so the typed text can still be searched as typed; text that already is a whole name gets no completion. It shows only while the field has focus with the caret at the end, the text fits the field; while an IME composes, its keys are left to it (the grey letters still show, since Android keyboards compose every word). Live suggestions still start at 2 letters. Asked by Maxwell after PR 26. |
| D18 | **Show a restaurant's whole menu, with chips that follow the scroll.** | 2026-12-08 | The Restaurant page lists every category's dishes, one section each ("Burger (4)", then "Pizza (2)"...), instead of one category at a time. The sticky chips become in-page links: tapping one scrolls its section to just below them and moves focus to its heading, and as the page scrolls the chip of the section being read is highlighted (`aria-current`) and kept in view. A tapped chip stays highlighted until the person scrolls again, since a short last section may never reach the top. The `?menu=` parameter is gone; Back restores the scroll position instead, and a link to a section (`#menu-pizza`, or an old `?menu=pizza`) opens at that section. Asked by Maxwell after PR 26. |
| D19 | **Photo rules: no drinks beside the food, plain buns, every named ingredient visible.** | 2026-12-08 | A dish photo shows only the dish, its plate or basket and the restaurant's table: no glass, cup, bottle or other drink, so a photo never suggests a drink comes with the order. Buns are plain and unseeded unless the description names seeds, and every ingredient the description names is visible, with no food it doesn't name. Two re-shoot rounds brought the photos in line: 12 (Burger Bistro's style and two seeded buns), then 36 (drinks); the prompts are in `docs/prompts/`. Asked by Maxwell in the reviews of PR 26. |

### Decided defaults (go ahead unless overruled)

**Commerce and cart**

| Gap | Default | Why |
|-----|---------|-----|
| No cart screen is designed. The design only notes "bottom sheet (cart) expands bottom to top when user adds food item". | Adding an item slides up a **cart sheet** from the bottom: item just added, cart line count, subtotal, **View cart** button. It auto-collapses into a slim persistent **cart bar** ("2 items · $64.00 · View cart") pinned to the bottom of browse screens. The header cart icon with badge also opens the full cart. | Satisfies the annotated animation, confirms the add without navigating away, and gives an always-visible path to checkout on a phone. |
| No checkout is designed. | The **Cart screen** is also the checkout: line items with quantity steppers and remove, Delivery / Pick up toggle (only options the restaurant offers), address (the "Deliver to" address), payment shown as "Pay on delivery" (no real payment), price breakdown (subtotal, delivery fee, total), **Place order** button. | One screen keeps the flow short on a phone. Real payment is out of scope. |
| Placing an order twice (double tap, retry after timeout). | The client generates an `Idempotency-Key` per checkout attempt. The server returns the existing order for a repeated key. The button disables and shows a spinner while submitting. | Safe retries without duplicate orders. A small detail that reviewers notice. |
| Cart goes stale (price changed, item sold out since it was added). | Opening the cart calls `POST /api/cart/quote`. Lines that are now sold out are shown greyed with "Sold out, remove to continue", and price changes are highlighted. **Place order** is disabled until the problems are resolved. The server re-validates on submit anyway. | Server is the authority on price and availability. The client never trusts its own cached prices for the total. |
| Sold-out dishes. | Shown in lists (not hidden) with a "Sold out" badge, dimmed image, and the "+" replaced by a disabled state. The details screen shows "Sold out" in place of **Add to cart**. Excluded from "Popular" rails. | Hiding items makes menus look inconsistent between visits. Showing them sets expectations. |
| Closed restaurants. | Home "Open Restaurants" lists only open ones. Search results and category results show closed ones after open ones with a "Closed · Opens 5:00 PM" label. Their dishes cannot be added ("+" disabled). | Matches the "Open Restaurants" heading literally while keeping search complete. |
| Order failure UX. | Every case is listed in [§8.1](#81-demo-mode-and-edge-cases). On 409, the cart stays intact, a banner at the top of the cart explains what went wrong in plain language with the affected lines highlighted. On 5xx or network failure: "We couldn't place your order. Nothing was charged." with **Try again** (same idempotency key). | The customer never loses their cart and always knows whether an order exists. |
| Quantity limits. | 1 to 20 per line, enforced client and server side. | Prevents silly states, and the stepper needs bounds. |

**After ordering**

| Gap | Default | Why |
|-----|---------|-----|
| What the customer sees after placing an order. | Navigate to **Order status** (`/orders/:id`): confirmation header, a 4-step tracker (Confirmed → Preparing → On the way → Delivered; for pickup: Confirmed → Preparing → Ready for pickup → Picked up), ETA, items and total. The page polls every 5s until a terminal status. Cart is cleared. | Gives closure and something to watch. |
| How status advances with no real kitchen. | Status is **derived from elapsed time** since `placed_at` on each read, using a compressed demo timeline (≈ 30s per step, done in ~2 minutes). No background jobs. | Deterministic, testable with an injected clock, no workers or websockets to explain. |
| Order history. | **Orders** screen (`/orders`), reached from the side menu and from the status page: active orders first, then past orders, each with restaurant, date, item summary, total and status pill. Empty state links back to Home. | Required by the brief, and reuses the order-card component. |
| Who the customer is (no auth in designs). | No login. The app is for the demo user "Viome", as in the greeting. Each browser gets a random `clientId` (UUID in localStorage) sent as `X-Client-Id`; orders are scoped to it. | Reviewers each see only their own orders without an auth system to build or review. |

**Browse, search and filters**

| Gap | Default | Why |
|-----|---------|-----|
| What happens when you submit a search. The design arrows go from the search field to the "Burgers" screen. | One **Results** screen serves both category browsing and text search: `/results?category=burger` or `/results?q=spicy`. Header pill shows the category (with dropdown to switch) or the query. Sections: "Popular {X}" (dishes) and "Open Restaurants" (restaurants). Typing a known category name and submitting routes to the category view. | Matches the design flow and avoids two near-identical screens. |
| Search as you type. | The Search screen shows Recent Keywords, Suggested Restaurants, and Popular Fast Food when the box is empty. Once the user types 2+ characters (debounced 250ms), suggestions update live (restaurants + dishes, up to 5 each). Enter or tapping "See all results" opens Results. | Live suggestions are expected on mobile, and the empty-state content matches the mock. |
| Recent keywords. | Stored client-side, last 8, de-duplicated, most recent first, each removable. "Clear" link. | Per-device by nature, so no server table is needed. |
| Search or filters with no results. | Friendly empty state: illustration, "No results for 'sushi'", suggestions ("Check the spelling", "Try a category"), category chips to jump to, and if filters are active, a **Clear filters** button with the count of results available without filters. | A dead end becomes a next step. |
| What filters apply to. Filters are restaurant attributes (offers, delivery time, price level, rating), but the screen also shows dishes. | Filters narrow **restaurants**. The dishes section shows only dishes from matching restaurants. Active filters appear as removable chips under the header, and the filter icon shows a count badge. Filters live in the URL. | Consistent mental model, and the back button and sharing work. |
| Filter semantics. | Offers: multi-select, AND ("Delivery" + "Offer" = both). Delivery time: single-select maximum (≤15, ≤20, ≤30 min), tap again to clear. Pricing: multi-select ($, $$, $$$). Rating: tap the Nth star for "N stars & up". **Filter** applies; ✕ discards changes. A **Reset** link clears all. | The mock shows single-selected delivery time and price; multi-select price is more useful and costs nothing. |
| The Filter mock shows "Restaurant View" behind the sheet, but the arrow comes from the Results filter icon. | Filters are available on the Results screen only. On the Restaurant screen, the menu chips jump between the menu's sections (D18). | The mock's backdrop looks like a copy-paste leftover. |
| Results section names and the filtered empty state (added 2026-12-07, M2 part 4). The rows above say "Open Restaurants" and always show category chips when empty. | The restaurant section is titled **Restaurants**, because search and category results list closed restaurants too (see "Closed restaurants"). When filters are on and clearing them would bring results back, the empty state shows **Clear filters** and drops the category chips; otherwise it shows the category chips as with no filters. | The heading stays literally true, and each empty state offers the one next step that works. |
| Where the cart state lives (added 2026-12-08, M3 part 1). §3 and §7 say `CartContext` with `useReducer`. | The same pure reducer runs over the shared localStorage store (`useLocalStorage`, built on `useSyncExternalStore`) through a `useCart()` hook, with no context provider. The stored cart is checked with a zod schema and has a `version`; anything else is discarded. | One copy of the cart for every screen and browser tab, with no provider to mount, and the reducer stays easy to unit-test. |
| What a cart quote line says (added 2026-12-08, M3 part 3). §6's quote line has no options and no option problem. | Each quote line also echoes `optionIds` and the current `optionNames`, and `problem` can be `OPTION_UNAVAILABLE` (an option was removed, is unavailable, or the choices break the group's rules). The restaurant block adds `opensAt`, and each problem adds `lineIndex` (null for the restaurant). Lines with a problem count 0 toward the subtotal, and no delivery fee is charged when no line can be ordered. Cart limits (20 of a line, 50 lines) live in `@food/shared`, so the device cart and the API agree. | The cart shows options on every line, so the quote must name them for the client to refresh names and flag a stale option, not just a stale dish. `opensAt` lets the closed banner say when it reopens (§8.1). |
| What an order says and refuses (added 2026-12-08, M4 part 1). §6's order items have no options, and the 409s name `details.dishIds`. | Order items also carry `sizeId`, `optionIds` and the `optionNames` snapshot, so the status page can show options and **Order again** can refill a cart (`order_items` gains `size_id`). A 409 uses the code of the quote's first problem and puts every problem, with its `lineIndex`, in `details.problems`, the same shape the cart already shows. `PRICE_CHANGED` puts the current total in `details.totalCents`. Delivery without an address is 422 `VALIDATION`. A refused attempt stores nothing, so its idempotency key can be used again. History returns the newest 50. | The cart already flags lines by position from the quote, so the order's refusal reuses that instead of a second format. |
| How checkout hands over to the order (added 2026-12-08, M4 part 2). | The status page **replaces** the cart in history, so Back from it returns to where the customer was before the cart, not to an empty cart. Place order works only on a quote for the exact cart and fulfillment on screen, and its label carries that total. The client id falls back to a UUID built from `crypto.getRandomValues` where `crypto.randomUUID` is missing (it needs HTTPS or localhost, so a phone on `npm run dev:phone` lacks it). | Back to an empty cart is a dead end. The fallback keeps phone testing on the LAN working. |
| How Demo Mode scenarios behave (added 2026-12-08, M4 part 4). §8.1 lists them without saying which requests they touch. | Each scenario wraps the catalog repository for one request (`services/demoScenarios.ts`). `catalog_error` and `all_closed` touch browsing. The cart scenarios (`restaurant_closed`, `item_sold_out`, `price_changed`, `option_unavailable`, `delivery_unavailable`) touch only the quote and the order, so the menu still looks normal and the cart is where things go wrong. `option_unavailable` marks the first line's first option, or its size when it has no options. `delivery_unavailable` switches the cart to Pick up with the existing notice, and the button shows the pickup total, rather than asking for a separate confirmation. The pill takes its own row at the top instead of sitting in each header. `offline`, `timeout` and `restaurant_cancels` arrive in M4 part 5. | Overlaying the repository keeps services unaware of Demo Mode, and the scenarios hit exactly the rules a real failure would. |
| How the network scenarios and Order again behave (added 2026-12-08, M4 part 5). §8.1 says the client aborts after 8s, and that Order again refills the cart. | Place order waits at most 8s for every order, not only in Demo Mode, and then says "We're not sure your order went through." with **Check again**, which resends the same idempotency key. Demo `timeout` drops the answer to the first send of each attempt only (the server has placed the order by then), so Check again finds it. `offline` fails every request in the client before it is sent and shows the offline banner. `restaurant_cancels` is stored on the order (`cancel_at_step` = `preparing`), so the order stays cancelled after the scenario is turned off. **Order again** shows on every finished order (cancelled, delivered or picked up), not only a cancelled one. It replaces the cart, asking first when the cart has items, as in D1, and the cart's quote shows today's prices. `option_unavailable` now picks the first option in the cart, or else the first size, rather than only the first line's (Maxwell, 2026-12-08), so a cart that starts with a plain item still shows the scenario. | A timeout is the one failure where the outcome is unknown, so the retry has to be a lookup rather than a second order. Re-ordering a delivered meal is the common case in delivery apps. |
| How the motion is built (added 2026-12-08, M5 part 2). §3 picks the `motion` library for the card-to-dish "expand" and the eased sheets, and §11 says the cart sheet eases out. | No animation library. The expand uses the browser's View Transitions through React Router's `<Link viewTransition>`: only the card being opened carries `view-transition-name: dish-image`, and the dish page's hero carries the same name. The card passes its picture in location state, so the page shows it while the dish loads. It eases out over 320ms rather than using a spring. Same-document view transitions now ship in Chrome, Edge, Safari 18+ (iOS 18+) and Firefox, which answers §3's worry about iOS Safari; anywhere they don't, the page just opens. Everything else stays CSS keyframes, and dialogs, sheets and the side menu now ease out on close. Under reduced motion a `--motion` token (1, or 0) scales every keyframe's movement, so the same keyframes become fades of at most 150ms. The "Added to cart" sheet still disappears at once when it closes: it unmounts on dismiss, and an exit would need it kept mounted. The cart badge bumps whenever its count changes, the first item included, but today it sits only in the Home, Search and Categories headers, where nothing is added, so the bump shows once the desktop top bar (D11) carries the cart. | No new dependency, and there's no JavaScript animation on the main thread. The one effect that needed a library is native in the browsers reviewers will use. |
| How the desktop top bar is built (added 2026-12-08, M5 part 3). §10 lists logo, address, search, Orders and Cart. | From 1024px the bar also holds the menu button, since the side menu is the only way into Demo Mode (D6) and Home's own header hides there. The address and cart buttons are the same ones as on the phone, and Home's header, its search link and the Search and Categories cart buttons hide from 1024px, so nothing shows twice. Typing two letters in the bar's search opens a popover with the Search screen's live suggestions. Enter or "See all" opens Results, Escape returns to the field, and leaving the field closes it. On `/search` the bar leaves its field out. The bar sticks together with the offline banner and the cart reset notice, and its height is published as `--sticky-top`, so the restaurant's category chips and the dish hero stick below it. The rest of §10's desktop layout is not built: the dish page opens as a page (two columns), not a centered modal, and the cart opens as the `/cart` page, not a right-side drawer. | One shared component rather than desktop variants of each screen, as §10 asks. The popover is a list of links reached by Tab, not an arrow-key combobox, which keeps it simple and still fully usable from the keyboard. |
| What the accessibility audit found (added 2026-12-08, M5 part 4). D2 sets secondary grey text to `#6B7085`, and §9 asks for WCAG 2.2 AA. | Playwright runs axe (WCAG 2.2 A and AA) on every screen and every dialog, sheet and overlay, at iPhone 13 size and at 1280px (`npm run e2e`). It found one issue: `#6B7085` is 4.47:1 on the grey surface (`--surface-2`), under 4.5:1, so `--muted` is now `#63687C` (5.0:1 there, 5.5:1 on white). Checking by hand found three more, now fixed: a button focused while scrolled under the offline banner sat behind it (WCAG 2.4.11), so the banners stick in one wrapper and `scroll-padding-top` keeps focus below them; closing a dialog opened from a plain button (the side menu) left focus on the page, so `Dialog` returns focus to whatever opened it; and the hidden desktop top bar still loaded the category list on phones, so it now renders only from 1024px. Lighthouse wasn't run here; the axe rules are the ones Lighthouse's accessibility score uses. | Repeatable checks in the test suite, rather than a one-off report, so later changes can't quietly break them. |
| Where HTTP ends and the rules begin, and what a reused idempotency key means (added 2026-12-08, after the codebase review). §3 says services never see HTTP, but they threw errors carrying HTTP statuses. §1 says a repeated key returns the existing order, without saying what happens when the repeat is a different order. | Services throw `ServiceError`, which carries only an `ErrorCode`; `http/errors.ts` maps each code to its status (422, 404, 409, 503, 500). Routes and Demo Mode keep `ApiError` for errors about HTTP itself (a bad header or body, an unknown endpoint, a simulated outage). Each order stores a SHA-256 of the request its key placed. A retry with the same request still returns the first order; a different request with the same key gets 422 `IDEMPOTENCY_KEY_REUSED` and places nothing. | Status codes stay in one table, and services can be read and tested without HTTP. Answering a different order with the first one would hide a client bug and show the customer an order they didn't ask for; this is what the IETF Idempotency-Key draft and Stripe do. |
| How a chosen option reads outside the dish page (added 2026-12-08, after the codebase review). On a cart line and in an order, a burger's Doneness choice showed as a bare "Medium", which reads like a size. | A choice from a single-choice group names its group: "Doneness: Medium", "Crust: Classic", "Sauce: Honey garlic". Extras from a multi-choice group stay bare ("Bacon"). One helper in `@food/shared` (`choiceLabel`) builds the label for the cart snapshot, the quote's `optionNames` and the order's snapshot, so all three agree. The dish page is unchanged: there the group heading already says what the choice is. | The group's heading is gone once the choice leaves the dish page, so the label has to carry it. |
| Security headers and request size (added 2026-12-08, after the codebase review). The SPEC said nothing about either. | Every response, pages, photos and API alike, gets a Content Security Policy allowing only this origin (`style-src` also allows inline styles, which Radix adds to lock scrolling under a dialog), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` with `frame-ancestors 'none'`, `Referrer-Policy: strict-origin-when-cross-origin` and a `Permissions-Policy` turning off camera, microphone, location and payment (Hono's `secureHeaders`, no new dependency). HSTS is left to the host that terminates HTTPS. API request bodies over 64 KB get 413 `VALIDATION` before they are read (the largest valid cart is under 12 KB). Reseeding (on `db:reset`, or when the schema or menu data changes) also deletes every order; the README says so. | Cheap defence if the app is deployed, and a reviewer opening devtools sees a server that was hardened on purpose. Old orders would point at dishes that may no longer exist. |
| The "Added to cart" sheet eases out (added 2026-12-08, after the codebase review). §11 says it slides away with an ease-in, but the M5 part 2 row left it disappearing at once, because it unmounts on dismiss. | When it closes (after 4s, Close or Escape), the store forgets the add at once, so the cart bar and the next add don't wait, and the sheet keeps a copy of itself on screen that slides back down over `--duration-exit` (200ms, the same as the dialogs; §11 now says so) with `--ease-in`, then is removed. The copy is `inert` and `aria-hidden`, so for the keyboard and screen readers the sheet is closed immediately and focus has already gone back to the button that added. Reduced motion makes it a 150ms fade. A newer add, or leaving the screen, replaces it without the exit. | The sheet now arrives and leaves the way §11 and the design's "bottom sheet … with easing" note describe, with no animation library and no delay to anything else. |
| How the desktop dish modal and cart drawer are built (added 2026-12-08, after the codebase review). §10 asks for them; the M5 part 3 row left both as pages. | From 1024px, a link to a dish (cards, search suggestions) or to the cart (cart button, cart bar, View cart) records the screen it was clicked on in its history state (`app/overlay.ts`). The app shell keeps that screen on display, rendered for its own URL, and shows the new route over it in a Radix dialog (`RouteOverlay`): the dish as a centered two-column card up to 1040px wide, the cart as a 400px drawer from the right. Each keeps its own URL, so Back, Forward and sharing work. Escape, a click outside and the screen's own Back button close it with its exit animation, then history goes back; focus starts at the screen's heading and returns to the link that opened it. Add to cart closes the dish modal, so the "Added to cart" sheet shows on the menu underneath. View cart from inside a dish opens the drawer over the page, not over the dish. A deep link, a reload, a phone, or a window narrowed below 1024px opens the same URL as a page. | One screen component each for page and overlay, as §10 asks. The menu keeps its scroll position and filters while the customer looks at a dish, which is the reason for a modal on a wide screen. Keeping the URL means the overlay is never a dead end for Back or a shared link. |
| Where focus stops below the sticky bars (added 2026-12-08, after the Figma fixes). The M5 part 4 row keeps focus below the banners with the page's `scroll-padding-top`. | Every element in `main` gets `scroll-margin-top` of the sticky height instead. With the window's padding, typing in the desktop top bar's search field scrolled the page up on every key, because the browser kept trying to bring the caret below a padding that the sticky bar itself sits in. Focus and in-page jumps still stop below the banners and the top bar. | Keeps WCAG 2.4.11 without moving the page while someone types; an e2e test types in the top bar while scrolled down and checks the page stays put. |
| "See All" on categories and restaurants. | Categories → **All categories** grid screen. Open Restaurants → Results with no category and no query (all open restaurants, filterable). | Reuses existing screens. |
| Hamburger menu on Home. | Side drawer: Orders, Delivery address, Demo Mode (D6), About this demo. | The icon needs to do something. These are the only extra destinations. |
| "Deliver to: Viome Lab office ▾". | Opens a sheet with 3 seeded addresses (Viome Lab office, Home, Gym), selection persisted client-side and used at checkout. No address entry form. | Makes the control real without building address management. |
| "⋯" on Restaurant and Dish screens. | Opens a small menu with **Share** (Web Share API, falling back to copying the link with a toast). | Low-cost and useful. Removing the button would deviate from the design. |
| Dish details "+" button next to the name (in addition to Add to cart). | **Remove it** and keep the single Add to cart CTA. (Repurposing it as a favourite toggle would add a feature nobody asked for.) | Two add buttons on one screen confuse users and screen readers. Flagging because it is a visible deviation from the mock. |
| Restaurant screen dish cards show a *different* restaurant name as subtitle ("Spicy Restaurant" under Burger Bistro). | On the Restaurant screen, the card subtitle is a short dish tagline. Elsewhere it is the restaurant name. | The mock's subtitle is placeholder text. |
| Ingredient "(Alergy)" labels. | Ingredients have an `is_allergen` flag. Allergens show the "Allergen" caption and are announced to screen readers ("Onion, allergen"). | Matches the design and fixes the spelling. |
| Typos in the mock ("Resturants", "Ingridents", "Pappers", "Alergy", "Chiken", "Riche"). | Corrected in the app. | Obvious copy errors. |
| Greeting "Good Afternoon". | Time-of-day greeting from the device clock: morning before 12:00, afternoon 12:00 to 17:59, evening after. | Small touch of polish that the mock implies. |
| Dish prices in the mock ($40 to $94 for a burger). | Seed with realistic prices ($6 to $28). | Unrealistic prices would undermine the "feels real" goal. |
| Currency and money. | USD, stored as integer cents, formatted with `Intl.NumberFormat`. | Avoids floating-point money bugs. |
| Delivery fee "Free". | Restaurants have `delivery_fee_cents`; 0 renders as "Free". Pickup has no fee. | Design shows "Free", and the data allows variety. |


### Where the build differs from this document, and which way is better (2026-12-08)

After the codebase review, Maxwell asked for each place where the code differs from the body of this document to be weighed rather than silently patched. In every case the built approach is the better one, so the body now follows the code, and the rows above keep the reasoning. Smaller divergences are weighed only in their Decided defaults rows above: options on quote and order lines, the 8s wait on every order, Order again on every finished order, and the menu button in the desktop top bar.

| Topic | This document first said | Built | Why the built way wins |
|-------|--------------------------|-------|------------------------|
| Cart state | `CartContext` with `useReducer` | `useCart()`: the same pure reducer over a versioned localStorage store (`useSyncExternalStore`) | One cart for every screen and browser tab, no provider to mount, and invalid stored data is discarded by a schema rather than trusted. |
| Motion | The `motion` library | View Transitions through React Router, plus CSS keyframes and a `--motion` token | No dependency, works with route changes, and reduced motion is one token. Browsers without View Transitions simply navigate. |
| Demo scenarios | Apply to the **next** request | Apply to every request while they are on | A reviewer can repeat a failure as often as they like, and the pill always shows what is on. |
| Delivery unavailable | Place order asks to confirm pickup | Switches to Pick up with a notice; the button shows the pickup total | One notice instead of a dialog in the middle of checkout; the notice, next to the Delivery / Pick up choice, is the confirmation. The total on the button changes only when delivery has a fee, so at a restaurant with free delivery the button looks the same: a follow-up in [§14](#14-future-improvements) names the mode on the button. |
| Sold out on submit | 409 with `details.dishIds` | 409 with `details.problems`, each naming its `lineIndex` | One cart can hold the same dish twice with different options, so a dish id cannot say which line is wrong. |
| Server errors | Services throw HTTP errors | Services throw `ServiceError` with a code; `http/errors.ts` maps codes to statuses | The rules can be tested and reused without HTTP, and every status lives in one table. |

### Performance pass (2026-12-08)

After M5, Maxwell's Lighthouse run led to five small PRs (#21 to #25), built without new runtime dependencies:

- **Caching and compression:** files under `/assets` carry a content hash and are cached for a year; the app page is `no-cache`. The build writes Brotli and gzip copies, and the server sends the smallest one the browser accepts.
- **First paint on phones:** Home's header is not part of the fade-in cascade, so the first frame always paints something (a screen that starts fully transparent gives Lighthouse no First Contentful Paint).
- **Route splitting:** every screen but Home is a lazy chunk, fetched while the browser is idle. A failed chunk (offline, or an old tab after a deploy) shows a `RouteError` screen with Reload inside the app shell, not a stack trace.
- **Opening a dish:** `DishLink` prefetches the dish's data and decodes its picture when a mouse rests on it for 80 ms, or at once on a press or keyboard focus (a finger's touch doesn't count as a hover), and the dish route waits up to 400 ms for its data so the view transition lands on the real page rather than a skeleton.
- **Source maps:** published without source text, under hashed names, and only when `APP_ENV` is not `production`.

What was considered and not built (inline critical CSS, `zod/mini`, prerendering Home) is in [§14](#14-future-improvements).

---

## 2. Design review

**Source:** the 6 PNG frames and the overall flow in `designs/`. The Figma link could not be read by automated tools (Figma blocks crawlers), so this review is from the PNGs. Anything only visible in Figma (exact type scale, spacing tokens, component variants) is approximated below and should be checked against Figma once.

### Frames and flow

```
Home ──(search box)──▶ Search ──(submit "Burger")──▶ Results (Burgers) ──(filter icon)──▶ Filters sheet
                                                         │
                                                         └──(dish/restaurant card)──▶ Restaurant ──(dish card)──▶ Dish details ──(Add to cart)──▶ cart sheet
```

| Frame | What it shows | Notes |
|-------|---------------|-------|
| Step 1 Home | Deliver-to address, cart badge, greeting, search box, category chips (All, Hot Dog, Burger...), Open Restaurants list with rating, delivery fee, time. | Annotation: content cascades in. Selected chip is yellow (`#FFD27C`-ish) here but orange elsewhere. I'll use orange everywhere for consistency (flag if Figma intends yellow). |
| Step 2 Search | Back, title, cart, search field with clear button, Recent Keywords chips, Suggested Restaurants list, Popular Fast Food cards. | |
| Step 3 Results ("Burgers") | Back, category dropdown pill, search and filter buttons, Popular Burgers 2-column grid with "+" buttons, Open Restaurants. | |
| Step 4 Restaurant | Image carousel with dots, back and ⋯, rating/fee/time row, name, description, menu category chips, "Burger (10)" grid. | |
| Step 5 Dish details | Image, name, "+" button, description, rating/fee/time, Size selector, Ingredients with allergen notes, price + quantity stepper, Add to cart. | Annotations: card expands from center out on open; cart bottom sheet expands bottom-to-top with easing on add. |
| Step 6 Filters | Modal over dimmed content: Offers, Deliver time, Pricing, Rating, Filter button, close ✕. | |

### Visual language (approximated from PNGs)

- **Colours:** orange `#FF7622` (primary), dark navy `#181C2E` (cart button, stepper), light grey surface `#F0F5FA` (search box, back buttons, bottom panel), placeholder grey `#98A8B8`, secondary text `#A0A5BA`, peach `#FFEBE4` (ingredient circles).
- **Shape:** large radii (≈ 24px cards, 16px images, full-pill chips), soft drop shadows on dish cards, 44 to 48px circular icon buttons.
- **Type:** a geometric sans (looks like Sen). I'll use **Sen** from Google Fonts, self-hosted via `@fontsource/sen`, with system-ui fallback. To confirm against Figma.

### Issues found

1. No cart, checkout, order confirmation, or order history screens. Defaults in §1.
2. No loading, empty, or error states anywhere. Defaults in §8.
3. Contrast failures on the brand orange and grey text (D2).
4. Several tap targets are drawn below 44×44px: the "+" on dish cards (~32px), the stepper buttons (~24px), and the search clear ✕ (~20px). Fix by keeping the visual size and padding the hit area to 44px.
5. Placeholder/inconsistent copy: pizza description on a burger, inch sizes on a burger, mismatched card vs detail price, wrong restaurant subtitles, typos.
6. Filter frame shows the wrong screen behind it.
7. Two add buttons on the dish screen.

---

## 3. Architecture

### Verdict on "TS monorepo + SQLite"

**Agree, with constraints.** TypeScript end to end lets the API contract live in one shared package used by both the server and the client, which is the single biggest readability and correctness win for a reviewer. SQLite is the right database for a demo: zero setup, one file, real SQL, real constraints, trivially reset from seed.

Where I'd push back on the usual shape of a "TS monorepo":

- **No Turborepo/Nx/Lerna.** With three packages, plain **npm workspaces** are enough. A build orchestrator adds config a reviewer must read and buys nothing at this size.
- **Not Next.js.** A single Next.js app would be fewer packages, but it blurs the front end / back end / database split the brief asks for, and its server-component model adds concepts unrelated to the problem. A small SPA plus a small API server is easier to read and to explain.
- **No ORM.** Seven tables and a dozen queries read best as plain SQL in a repository module. An ORM is one more API for reviewers to know.

### Layout

> **2026-12-08:** updated to the layout as built, including the ⋯ menu, security headers and desktop overlays from the codebase review. There are no ADRs (decisions go in the [decision log](#decision-log)), no migrations (the database is rebuilt from seed when the schema or menu data changes, §12), and three route files grouped by area rather than one per resource.

```
.
├── apps/
│   ├── web/              React SPA (Vite)
│   │   └── src/
│   │       ├── app/          router, layout shell, desktop overlays, offline banner, top bar
│   │       ├── features/     home/, search/, results/, categories/, catalog/, restaurant/, dish/,
│   │       │                 cart/, orders/, address/, demo/, not-found/
│   │       │                 each: screen components + hooks + feature-local components
│   │       ├── ui/           design-system primitives: Button, Chip, IconButton, Dialog, Menu, Skeleton, ...
│   │       ├── api/          typed fetch client + TanStack Query hooks
│   │       ├── lib/          small hooks and helpers (localStorage store, recent searches, addresses)
│   │       └── styles/       tokens.css (colours, spacing, radii, motion), global.css
│   ├── e2e/              Playwright flows and axe scans, phone and desktop
│   └── server/           HTTP API (Hono on Node)
│       └── src/
│           ├── routes/       catalog, cart and orders: parse input, call a service, shape the response
│           ├── services/     business rules: search, pricing, order validation, status timeline, Demo Mode overlays
│           ├── db/           connection, schema.sql, repositories (SQL lives here)
│           ├── http/         errors and status codes, Demo Mode headers, security headers, static files
│           ├── photos/       card-size photo copies (sharp, run by hand)
│           └── seed/         seed data + seed script
├── packages/
│   └── shared/           zod schemas + inferred TS types for every API request/response, money helpers
├── docs/
│   ├── SPEC.md           this file, with the decision log
│   └── prompts/          the prompts that made the menu photos (D14, D15, D19)
├── designs/              the design PNGs
└── CLAUDE.md             conventions for working in this repo
```

Dependency rule: `web → shared`, `server → shared`, never `web ↔ server`. Inside the server: `routes → services → db`. Routes do HTTP only (parse, call a service, shape the response), services hold rules and never see HTTP, repositories hold SQL and nothing else.

### Runtime choices and why

| Concern | Choice | Why (and the alternative considered) |
|---------|--------|--------------------------------------|
| Runtime | **Node 24 LTS** | Current LTS. Pinned via `.nvmrc` and `engines`. |
| Package manager | **npm workspaces** | Ships with Node; no extra tool for reviewers to install. (pnpm is faster but adds a step.) |
| Language | **TypeScript, `strict`** | Shared types across the wire. |
| Front end | **React 19 + Vite** | Most widely-read stack, fast dev server, no framework magic. |
| Routing | **React Router** (data router from `createBrowserRouter`; each screen but Home is a lazy chunk; one loader) | URL-driven screens, so back button, deep links and filters-in-URL work. The data router is needed for `<ScrollRestoration>` and lazy routes; data loading stays in TanStack Query. (2026-12-08: the dish route has a loader that waits up to 400ms for the dish, through the same query cache, so the card-to-dish transition captures the page with its content; see "Performance pass" at the end of [§1](#1-gaps-and-decisions).) |
| Server state | **TanStack Query** | Caching, deduping, retries, loading/error states and polling (order status) without hand-rolled effects. |
| Client state | **A pure reducer over a shared localStorage store** (`useLocalStorage` on `useSyncExternalStore`) through a `useCart()` hook. No context provider, no state library. (2026-12-08: was "React context + `useReducer`"; changed in M3 part 1, see the log.) | The only shared client state is the cart and a few preferences. A reducer is easy to unit-test and read. (Zustand would be fine too, but isn't needed.) |
| Styling | **CSS Modules + CSS custom properties** (design tokens) | Zero runtime, no dependency (built into Vite), styles sit next to components, tokens make D2/D3 changes one-line. (Tailwind is quicker to write but makes markup harder to skim for reviewers unfamiliar with it.) |
| Motion | ~~**Motion** (`motion`, formerly Framer Motion)~~ **View Transitions + CSS keyframes**, no library (2026-12-08, M5 part 2: see "How the motion is built" in the log). Original reasoning kept below. | The designs call for a shared-element "expand from center" transition and an eased bottom sheet. Motion's `layoutId` and spring/ease presets do this in a few lines and respect `prefers-reduced-motion`. (The native View Transitions API is an option but cross-browser behaviour on iOS Safari is less predictable for the expand-from-card effect.) |
| Accessible primitives | **Radix UI** (`@radix-ui/react-dialog` only; the radio group and the ⋯ menu are hand-built) | Focus trap, scroll lock, Escape handling, and ARIA for the filter dialog, cart sheet and confirm dialog are easy to get subtly wrong by hand. |
| HTTP server | **Hono** on `@hono/node-server` | Small, TypeScript-first, web-standard `Request`/`Response`, and `app.request()` lets tests hit routes without opening a port. (Express is more familiar but untyped. Fastify is excellent but heavier than needed.) |
| Validation | **zod** (in `packages/shared`) | One schema = runtime validation on the server + static types on the client. |
| Database | **SQLite via `better-sqlite3`** | Synchronous, fast, mature, prebuilt binaries for Windows/macOS/Linux. The built-in `node:sqlite` would remove the dependency, but it is not yet stable in Node 24 LTS (it reaches stable in Node 27), so it would print experimental warnings. Worth revisiting later. |
| Tests | **Vitest** (unit + API), **Testing Library** (components), **Playwright** with axe (end-to-end flows and accessibility scans, at phone and desktop width) | Vitest shares Vite's config. Playwright gives a reviewer-runnable proof that the main flows work on a phone-sized screen. |
| Lint/format | ESLint (typescript-eslint) + Prettier | Standard; keeps diffs clean. |
| Dev runner | **`concurrently`** (dev dependency) | One `npm run dev` starts API and web together, on Windows too. |
| Image pipeline | **`sharp`** (dev dependency, script only) | Makes the card-size copies of the AI-generated photos (D14, D15): `npm run photos:copies`. Runs by hand, never at runtime; a test fails when a copy is out of date. (Was: crop and convert stock photos, D9.) |

In production mode (`npm run build && npm start`), the server serves the built SPA and the API from one port, so the app runs as a single process. The Vite dev server proxies `/api` to the API in development.

### Configuration

All settings are environment variables with working defaults, so `npm install && npm run dev` needs none.

| Variable | Read by | Default | Purpose |
|----------|---------|---------|---------|
| `PORT` | server | `3001` | Port the API (and, in production, the built app) listens on. |
| `DATABASE_FILE` | server | `apps/server/data/food.db` | SQLite file; `:memory:` for the e2e run. |
| `DEMO_MODE` | server | on | Set to `false`, `0`, `off` or `no` to ignore the `X-Demo-*` headers. |
| `API_URL` | web dev server | `http://localhost:3001` | Where Vite proxies `/api` in development. |
| `APP_ENV` | web build | unset | `production` builds publish no source maps. |
| `PLAYWRIGHT_CHROMIUM_PATH` | e2e | unset | Use an installed Chromium instead of Playwright's own. |
| `CI` | e2e | unset | Set by CI: forbids `test.only`, retries a failed test once, and always starts a fresh server. |
| `AXE_DETAIL` | e2e | unset | Adds axe's message (such as the contrast it measured) to each element in a failed accessibility scan. |

### Request flow example: Place order

```
CartScreen → usePlaceOrder() (TanStack mutation)
  → POST /api/orders  {restaurantId, fulfillment, items[], expectedTotalCents}  headers: X-Client-Id, Idempotency-Key
    → routes/orderRoutes.ts         parse with PlaceOrderRequest (zod) → 422 on invalid
    → services/orderService.ts      price with the cart quote: open, sold out, options, total → ServiceError
                                    (http/errors.ts maps its code to 409, 404 or 422)
                                    insert order + items in one transaction
    → db/repositories/ordersRepository.ts   SQL
  ← 201 Order
→ clear cart → navigate /orders/:id
```

---

## 4. Screens and flows

### Route map

| Route | Screen | Design frame |
|-------|--------|--------------|
| `/` | Home | Step 1 |
| `/search` | Search (keywords, suggestions) | Step 2 |
| `/results?category=&q=&<filters>` | Results (category or query) | Step 3 |
| `/results?...&filters=open` | Filters dialog over Results | Step 6 |
| `/categories` | All categories | not designed |
| `/restaurants/:restaurantId#menu-<categorySlug>` | Restaurant (the hash opens at that menu section, D18) | Step 4 |
| `/dishes/:dishId` | Dish details | Step 5 |
| `/cart` | Cart and checkout | not designed |
| `/orders` | Order history | not designed |
| `/orders/:orderId` | Order status | not designed |
| `*` | Not found | not designed |

Overlays without their own route: cart sheet (after add), menu drawer, address sheet, second-restaurant confirm dialog, share menu.

### Screens

**Home** `/`
- Header: menu button, "Deliver to" + address (opens address sheet), cart button with count badge.
- Greeting "Hey Viome, Good {time of day}!".
- Search box (a button styled as a field) → `/search`, focusing the input.
- All Categories: horizontal chip scroller; "All" selected. Choosing a category goes to `/results?category=x`. "See all" → `/categories`.
- Open Restaurants: vertical list of restaurant cards (image, name, cuisine tags, rating, delivery fee, time) → `/restaurants/:id`. "See all" → `/results`.
- Cart bar pinned at bottom when the cart is not empty.

**Search** `/search`
- Back, title, cart button. Autofocused input with clear button.
- Empty query: Recent Keywords (chips, tap to search), Suggested Restaurants (top-rated 3), Popular Fast Food (popular dishes rail).
- Typing: live suggestions (restaurants and dishes) and "See all results for 'x'".
- From the first letter, the field completes the best matching name inline, the rest in grey (D17). Enter searches the completed name; Tab, →, End or a tap fills it in.
- Submit → `/results?q=x` (or `?category=x` if the query is exactly a category name), and the keyword is saved to recents.

**Results** `/results`
- Back, category pill with dropdown (or query text), search button (→ `/search` prefilled), filter button with active-count badge.
- Active filter chips row (removable).
- "Popular {Category}" dish grid (2 columns on phone). Card: image, name, restaurant, price (or "from"), "+" quick add (D4).
- "Open Restaurants" list.
- Filters dialog (Step 6) as described in §1.

**Restaurant** `/restaurants/:id`
- Swipeable image carousel with dot indicators (also arrow keys and visible buttons on desktop), back, ⋯ (share).
- Rating, delivery fee, delivery time, name, description, open/closed state.
- Menu category chips (sticky on scroll), selection reflected in `?menu=`; "{Category} ({count})" heading, dish grid.
- Since D18: every category shows at once, each under its own "{Category} ({count})" heading. The chips scroll to a section and highlight the one being read; there is no `?menu=`, and `#menu-<categorySlug>` opens at that section.

**Dish details** `/dishes/:id`
- Opens with the "expand from card" transition when navigated from a card; plain fade on direct load.
- Image, back, ⋯ (share), name, description, rating/fee/time (of its restaurant), restaurant link, size selector (radio group, only for sized dishes), option groups if any (D8), ingredients with allergen flags.
- Bottom panel: price (updates with size × qty), quantity stepper, **Add to cart** (or "Sold out" / "Restaurant closed").
- On add: D1 check, then cart sheet slides up; stay on the screen.

**Cart & checkout** `/cart`
- Restaurant name (link), line items (image, name, size, unit price, stepper, remove), Delivery / Pick up segmented control, address row, payment row ("Pay on delivery"), breakdown, **Place order**.
- Empty state: "Your cart is empty" + **Browse restaurants**.
- Since 2026-12-08 (asked by Maxwell): the restaurant link always sits on its own line under "Your order · N items". Side by side, reaching 10 items wrapped it and moved every line down just as the person was tapping + or remove.

**Order status** `/orders/:id`
- "Order placed" header with order number, status tracker, ETA, restaurant, items, totals, **Back to home**, link to Orders.

**Orders** `/orders`
- Active orders section, past orders section. Tap → status page.

### Key flows

1. **Browse to order (happy path):** Home → category chip → Results → dish "+" → cart sheet → View cart → Place order → Order status.
2. **Search path (as designed):** Home → Search → type "burger" → Results → Restaurant → dish → Add to cart.
3. **Second restaurant:** cart has Rose Garden items → add from Burger Bistro → confirm dialog (D1).
4. **Stale cart:** item becomes sold out → open cart → line flagged → remove → Place order.
5. **Failure:** Demo Mode → "Restaurant closed" → open cart → banner, Place order disabled → turn off → Place order → success. Same for each scenario in §8.1.
6. **Filters to empty:** Results → Filters (≤15 min, $$$, 5★) → empty state → Clear filters.

---

## 5. Data model

SQLite, `PRAGMA foreign_keys = ON`, WAL mode. Money in integer cents. Timestamps as ISO-8601 UTC text. IDs are short text slugs for catalog rows (readable URLs and seed data) and UUIDs for orders.

```
categories 1──* restaurant_categories *──1 restaurants 1──* restaurant_images
     1                                        1
     │                                        │
     *                                        *
   dishes *─────────────────────────────────1 (restaurant_id)
     1  1
     │  └──* dish_ingredients *──1 ingredients
     *
 dish_sizes   dish_option_groups 1──* dish_options   (dish 1──* groups; D8)

orders 1──* order_items      (order_items keep snapshots; FK to dishes for reference only)
```

| Table | Key fields | Notes |
|-------|-----------|-------|
| `categories` | `id` (slug, PK), `name`, `icon_url`, `sort_order` | Burger, Pizza, Hot Dog, Sandwich, ... |
| `restaurants` | `id` (slug, PK), `name`, `description`, `rating` (REAL 0 to 5), `rating_count`, `price_level` (1 to 3), `delivery_fee_cents`, `delivery_min_minutes`, `delivery_max_minutes`, `offers_delivery`, `offers_pickup`, `has_offer`, `accepts_online_payment` (all 0/1), `is_open` (0/1), `opens_at` (text, for "Opens 5:00 PM") | Delivery time filter compares `delivery_max_minutes`. |
| `restaurant_images` | `restaurant_id` FK, `position`, `url`, `alt` | PK (`restaurant_id`, `position`). |
| `restaurant_categories` | `restaurant_id` FK, `category_id` FK | Drives cuisine tags and category filtering. PK on both. |
| `dishes` | `id` (slug, PK), `restaurant_id` FK, `category_id` FK, `name`, `tagline`, `description`, `image_url`, `base_price_cents`, `rating`, `is_popular` (0/1), `is_sold_out` (0/1) | `base_price_cents` is used when the dish has no sizes. |
| `dish_sizes` | `id` PK, `dish_id` FK, `label` ("10″", "M"), `price_cents`, `is_default`, `sort_order` | Exactly one default per dish (checked in seed and service tests). |
| `ingredients` | `id` (slug, PK), `name`, `icon` | |
| `dish_ingredients` | `dish_id` FK, `ingredient_id` FK, `is_allergen` (0/1), `sort_order` | Allergen flag per dish, since "contains onion" matters per recipe. |
| `dish_option_groups` | `id` PK, `dish_id` FK, `name` ("Extras"), `selection` (`single`/`multi`), `is_required` (0/1), `max_selected`, `sort_order` | A required single-select group should have exactly one default. |
| `dish_options` | `id` PK, `group_id` FK, `name` ("Bacon"), `price_cents` (added to the line), `is_default` (0/1), `is_available` (0/1), `sort_order` | |
| `orders` | `id` (UUID, PK), `client_id`, `idempotency_key` (UNIQUE with `client_id`), `request_hash` (SHA-256 of the request the key first placed), `restaurant_id` FK, `fulfillment` (`delivery`/`pickup`), `address_label`, `subtotal_cents`, `delivery_fee_cents`, `total_cents`, `placed_at`, `cancel_at_step` (null, set by the Demo Mode `restaurant_cancels` scenario) | Index on (`client_id`, `placed_at` DESC). Status is derived from `placed_at` (§1), not stored; `cancel_at_step` makes the derived timeline end in `cancelled`. |
| `order_items` | `id` PK, `order_id` FK, `dish_id` FK, `size_id` (added M4 part 1, for **Order again**), `dish_name`, `size_label`, `unit_price_cents`, `quantity` | Name, size and price are snapshotted so history stays correct if the menu changes. `unit_price_cents` includes options. |
| `order_item_options` | `order_item_id` FK, `option_id`, `option_name`, `price_cents` | Snapshot of chosen options. |

Not stored on the server: cart, recent keywords, selected address, demo toggles (client state, §7).

Indexes beyond PKs: `dishes(restaurant_id)`, `dishes(category_id)`, `restaurant_categories(category_id)`, `orders(client_id, placed_at)`. Text search uses `LIKE` on name/description/tags; FTS5 is unnecessary at ~15 restaurants and ~120 dishes.

---

## 6. API

Base path `/api`. JSON in and out. All shapes are zod schemas in `packages/shared`, and the TypeScript types below are inferred from them.

**Common headers:** `X-Client-Id: <uuid>` on order endpoints. `X-Demo-Scenario: <name>` and `X-Demo-Latency: <ms>` honoured only when `DEMO_MODE=true` (see [§8.1](#81-demo-mode-and-edge-cases)).

**Error shape (all non-2xx):**

```ts
type ApiError = {
  error: {
    code: 'VALIDATION' | 'NOT_FOUND' | 'ITEM_SOLD_OUT' | 'RESTAURANT_CLOSED' | 'PRICE_CHANGED'
        | 'OPTION_UNAVAILABLE' | 'MIXED_RESTAURANTS' | 'IDEMPOTENCY_KEY_REUSED' | 'FULFILLMENT_UNAVAILABLE'
        | 'SIMULATED_FAILURE' | 'INTERNAL';
    message: string;            // safe to show to the user
    details?: unknown;          // e.g. { dishIds: [...] } or zod issues
  };
};
```

> **2026-12-07:** the types below were updated to match the contract as built in `packages/shared/src/catalog.ts`: one `image: { url, alt }` object instead of `imageUrl`/`imageAlt` (the URL is null until the photo is installed, D10), `imageUrl` for categories, and the new fields `minPriceCents`, `canQuickAdd` (D4) and `optionGroups` (D8). The zod schemas are the source of truth.

**Shared summary types:**

```ts
type Money = { cents: number };               // formatted on the client

type Image = { url: string | null; alt: string }; // url null → show the illustrated placeholder

type RestaurantSummary = {
  id: string; name: string; image: Image;
  cuisines: string[];                         // category names, e.g. ["Burger","Chicken"]
  rating: number; ratingCount: number;
  deliveryFeeCents: number;                   // 0 → "Free"
  deliveryMinutes: { min: number; max: number };
  priceLevel: 1 | 2 | 3;
  isOpen: boolean; opensAt: string | null;
};

type DishSummary = {
  id: string; name: string; tagline: string; image: Image;
  restaurant: { id: string; name: string; isOpen: boolean };
  priceCents: number;                         // default size price, or base price
  fromPrice: boolean;                         // true if sizes have different prices
  minPriceCents: number;                      // cheapest size, shown as "from $X" (D5)
  defaultSizeId: number | null;
  canQuickAdd: boolean;                       // false → "+" opens details (D4)
  isSoldOut: boolean;
};

type RestaurantFilters = {
  offers?: ('delivery' | 'pickup' | 'offer' | 'online_payment')[];
  maxDeliveryMinutes?: 15 | 20 | 30;
  price?: (1 | 2 | 3)[];
  minRating?: 1 | 2 | 3 | 4 | 5;
};
```

### Catalog

| Method & path | Query | Response 200 |
|---|---|---|
| `GET /api/categories` | none | `{ categories: { id, name, imageUrl: string \| null }[] }` |
| `GET /api/restaurants` | `category?`, `open?` (bool), filters | `{ restaurants: RestaurantSummary[] }` (open first, then rating desc) |
| `GET /api/restaurants/:id` | none | `{ restaurant: RestaurantSummary & { description: string; images: Image[]; offers: {...flags} }, menu: { category: { id, name }, dishes: DishSummary[] }[] }` · 404 |
| `GET /api/dishes/:id` | none | `{ dish: DishSummary & { description: string; rating: number; sizes: { id, label, priceCents, isDefault }[]; optionGroups: { id, name, selection: 'single' \| 'multi', isRequired, maxSelected, options: { id, name, priceCents, isDefault, isAvailable }[] }[]; ingredients: { id, name, icon, isAllergen }[]; restaurant: RestaurantSummary } }` · 404 |
| `GET /api/search` | `q?`, `category?`, filters, `limit?` (default 20, max 50) | `{ dishes: DishSummary[]; restaurants: RestaurantSummary[]; totalWithoutFilters: number }` |
| `GET /api/typeahead` | `q` (1 to 80 characters), `limit?` (default 5, max 10) | `{ suggestions: { text: string; kind: 'category' \| 'restaurant' \| 'dish' }[] }`: names starting with `q` (ignoring case), categories first, then restaurants by rating, then dishes popular first; each name once (D17) |
| `GET /api/popular-dishes` | `category?`, `limit?` | `{ dishes: DishSummary[] }` |

Filters in query strings: `offers=delivery,offer&maxDeliveryMinutes=20&price=2,3&minRating=4`. Invalid values → 422 `VALIDATION`.

`totalWithoutFilters` powers the empty state's "Clear filters to see 12 results".

### Cart quote

`POST /api/cart/quote`. Stateless: the server prices the client's cart without storing it.

> **2026-12-08:** updated to match the contract as built in `packages/shared/src/cart.ts` (M3 part 3): lines echo `optionIds` and the current `optionNames`, `problem` can be `OPTION_UNAVAILABLE`, the restaurant block adds `opensAt`, and each problem carries `lineIndex`. Lines with a problem count 0, and there is no delivery fee when no line can be ordered. The zod schemas are the source of truth.

```ts
// request
{ restaurantId: string; fulfillment: 'delivery' | 'pickup';
  items: { dishId: string; sizeId: number | null; optionIds: number[]; quantity: number }[] }   // 1..50 lines, qty 1..20

// response 200
{ lines: { dishId; sizeId; optionIds: number[];
           name; sizeLabel: string | null; optionNames: string[]; imageUrl;
           unitPriceCents; quantity;
           lineTotalCents;                    // 0 when the line has a problem
           problem: null | 'SOLD_OUT' | 'SIZE_UNAVAILABLE' | 'OPTION_UNAVAILABLE' | 'NOT_FOUND' }[];
  subtotalCents;                              // lines without a problem only
  deliveryFeeCents;                           // 0 for pickup, or when no line can be ordered
  totalCents;
  restaurant: { id; name; isOpen; opensAt: string | null; offersDelivery; offersPickup };
  canPlaceOrder: boolean;                     // true when problems is empty
  problems: { code: ApiError['error']['code']; message: string;
              lineIndex: number | null }[] }  // null: about the restaurant, not a line
```

### Orders

`POST /api/orders`. Headers: `X-Client-Id`, `Idempotency-Key` (UUID).

> **2026-12-08:** updated to match the contract as built in `packages/shared/src/orders.ts` (M4 part 1): items carry `sizeId`, `optionIds` and the `optionNames` snapshot, and a 409 puts every quote problem in `details.problems` (`PRICE_CHANGED` puts the current total in `details.totalCents`). An unknown restaurant is 404. The zod schemas are the source of truth.

```ts
// request: same as quote, plus
{ ...QuoteRequest; addressLabel: string | null; expectedTotalCents: number }

// 201 (or 200 when the idempotency key was already used: returns the original order)
{ order: Order }

// 409 ITEM_SOLD_OUT | RESTAURANT_CLOSED | OPTION_UNAVAILABLE | FULFILLMENT_UNAVAILABLE
//     details: { problems: { code; message; lineIndex: number | null }[] }  // code = first problem's
// 409 PRICE_CHANGED (expectedTotalCents ≠ computed)  details: { totalCents }
// 404 NOT_FOUND (unknown restaurant)
// 422 VALIDATION | MIXED_RESTAURANTS
// 422 IDEMPOTENCY_KEY_REUSED (the key already placed a different order; added 2026-12-08)
// 503 SIMULATED_FAILURE (Demo Mode)
```

```ts
type OrderStatus = 'confirmed' | 'preparing' | 'on_the_way' | 'ready_for_pickup' | 'delivered' | 'picked_up' | 'cancelled';

type Order = {
  id: string; shortCode: string;                // e.g. "#4F2A", for display
  restaurant: { id; name; imageUrl };
  fulfillment: 'delivery' | 'pickup'; addressLabel: string | null;
  items: { dishId; sizeId: number | null; optionIds: number[];   // enough to refill a cart
           name; sizeLabel: string | null; optionNames: string[];  // snapshots
           unitPriceCents; quantity }[];                         // unit price includes options
  subtotalCents; deliveryFeeCents; totalCents;
  placedAt: string;
  status: OrderStatus;
  timeline: { status: OrderStatus; at: string | null; done: boolean }[];  // for the tracker
  estimatedReadyAt: string;
  isActive: boolean;
};
```

| Method & path | Response 200 |
|---|---|
| `GET /api/orders` | `{ orders: Order[] }` for the `X-Client-Id`, newest first |
| `GET /api/orders/:id` | `{ order: Order }` · 404 if not found **or** belongs to another client id |

### Static

`GET /images/*` serves bundled images with cache headers. The API names each photo with a version from its content (`?v=<hash>`), so a replaced photo gets a new URL: versioned URLs are cached for a year (immutable), and a bare URL for an hour. (2026-12-08: before, every URL was cached for an hour, so a re-shot photo didn't show until the cached copy expired.) `GET /api/health` returns `{ ok: true }`.

---

## 7. Server state vs client state

| State | Owner | Where it lives | Notes |
|-------|-------|----------------|-------|
| Categories, restaurants, dishes, menus | Server | SQLite → TanStack Query cache | `staleTime` 5 min; catalog barely changes. |
| Search and results | Server | Query cache keyed by `{q, category, filters}` | `keepPreviousData` so the grid doesn't flash while filters change. |
| Cart prices and availability | Server (authoritative) | `POST /cart/quote` result | Refetched on cart open and on cart change (debounced). |
| Orders and status | Server | Query cache; status page polls every 5s while `isActive` | Polling stops at terminal status and when the tab is hidden. |
| **Cart contents** (restaurantId, lines: dishId, sizeId, optionIds, qty, plus display snapshot). Two adds with the same dish, size and options merge into one line; anything different is a new line. | Client | `useCart()`: a pure reducer over a versioned localStorage store, shared by every screen and tab (see Decided defaults) | Snapshot (name, image, price) is for instant rendering only; never used for the charged total. |
| Recent keywords | Client | localStorage | Last 8. |
| Selected delivery address | Client | localStorage | From a fixed list of 3. |
| `clientId` | Client | localStorage | UUID generated on first visit. |
| Demo Mode scenario and latency | Client | localStorage, sent as headers | See §8.1. |
| Active filters, category, query, restaurant menu tab | URL | Query string | Shareable, back-button friendly, survives reload. |
| Dish screen size and quantity | Component | `useState` | Reset on leaving. |
| Sheet/dialog open state | Component or URL | `useState`; filters dialog uses `?filters=open` so Back closes it | Back closing an overlay is what phone users expect. |

---

## 8. States: loading, empty, error

General rules:
- **Loading** uses skeletons shaped like the final content (no full-screen spinners). Skeletons appear only after 150ms to avoid flicker on fast loads. Buttons that submit show an inline spinner and disable.
- **Errors** use one `ErrorState` component: icon, plain-language title, short explanation, **Try again** (refetches), and a secondary "Go home" where relevant. Network vs 404 vs 5xx get different copy. Errors in one section of a screen don't blank the whole screen.
- **Offline**: a slim banner "You're offline. Some info may be out of date." when `navigator.onLine` is false; cached data still shows.
- 404 routes and unknown ids get a Not Found screen with a link home.

| Screen | Loading | Empty | Error |
|--------|---------|-------|-------|
| Home | Skeleton chips + 2 restaurant card skeletons; greeting and search render immediately | "No restaurants are open right now" + next opening time + link to browse all | Per-section error with retry (categories and restaurants load independently) |
| Search | Suggestions show a small inline spinner under the field; empty-query content uses skeleton rows | No recents: section hidden. No suggestions: "No matches for 'x'. Press Enter to search anyway." | Inline "Couldn't load suggestions" + retry; typing still works |
| Results | 4 dish card + 2 restaurant skeletons; previous results stay visible (dimmed) while refetching | No results (with or without filters), per §1 | Full-content error with retry; header and filter controls stay usable |
| Filters dialog | n/a (static options) | n/a | n/a |
| Restaurant | Image block + text line skeletons + dish grid skeleton | Menu category with no dishes: hidden from chips. Restaurant with no dishes: "Menu coming soon". | 404: "This restaurant doesn't exist anymore" + home. Other: retry |
| Dish details | Image + text skeletons; Add to cart disabled | n/a. No ingredients → section hidden; no sizes → selector hidden | 404 / retry as above |
| Cart sheet | n/a (renders from local cart instantly) | n/a | n/a |
| Cart & checkout | Lines render from local snapshot immediately; totals show skeleton until quote returns; Place order disabled until quote returns | "Your cart is empty" + Browse | Quote failed: "Couldn't confirm prices" + retry, Place order disabled. Order failure per §1 |
| Order status | Header + tracker skeleton | n/a | 404 "Order not found" + link to Orders; polling errors keep last known status with "Reconnecting..." |
| Orders | 3 order card skeletons | "No orders yet" + Browse restaurants | Retry |
| All categories | Grid skeleton | n/a | Retry |

### 8.1 Demo Mode and edge cases

Decided in D6. The reviewers have no kitchen, payment provider or flaky network to trigger failures with, so **Demo Mode** lets them reach each failure on purpose, and the same scenarios drive the automated tests.

**Where:** side menu → **Demo Mode**. A sheet with the controls below and a short note under each one. When any scenario is active, a small "Demo: Restaurant closed" pill shows in the header so a tester never forgets it is on. **Reset all** turns everything off. Settings persist in localStorage.

**How it works:**
- The client sends `X-Demo-Scenario: <name>` and `X-Demo-Latency: <ms>` headers. The server honours them only when `DEMO_MODE=true` (on by default in this demo; off would make the headers no-ops).
- Server-side scenarios are applied by one module, `services/demoScenarios.ts`, which **overlays** the data for that request (for example, it reports the cart's restaurant as closed). It never writes to the database, so one reviewer's scenario can't affect another's session and nothing needs cleaning up.
- Network scenarios (offline, timeout) are simulated in the client's fetch wrapper, because a server can't fake its own unreachability.
- Order scenarios apply to every quote and order request while they are on, until the customer turns them off. "Restaurant cancels" applies to orders placed while it is on.

**Scenarios**

| Group | Scenario (`X-Demo-Scenario`) | What the server/client does | What the customer sees |
|-------|------------------------------|-----------------------------|------------------------|
| Network | Slow network (latency 1.5s / 5s) | Server delays every response | Skeletons, disabled submit with spinner; nothing double-submits |
| Network | `offline` (client) | Fetch wrapper rejects immediately as a network error | Offline banner; cached screens still work; Place order shows "You're offline. Your cart is saved." |
| Network | `timeout` (client) | Order request is sent but the client aborts after 8s without reading the response; the order **is** created | "We're not sure your order went through." **Check again** retries with the same idempotency key and finds the existing order, so no duplicate. This is the case idempotency exists for. |
| Browse | `catalog_error` | Catalog endpoints return 500 | Per-section error states with Try again |
| Browse | `all_closed` | All restaurants reported closed | Home "No restaurants are open right now" empty state; "+" disabled everywhere |
| Ordering | `restaurant_closed` | Cart's restaurant reported closed on quote and order | Cart banner: "*Burger Bistro* just closed. It opens again at 5:00 PM." Place order disabled; cart kept |
| Ordering | `item_sold_out` | First cart line reported sold out | Line greyed: "Sold out. Remove it to continue." Place order disabled until removed |
| Ordering | `price_changed` | Prices of cart lines raised 10% | Changed lines show old price struck through and new price; total updated; button reads **Place order · $47.30** so the customer confirms the new total. 409 `PRICE_CHANGED` if they submit the old total |
| Ordering | `option_unavailable` | One selected size/option reported unavailable | Line flagged: "Large is no longer available." Tap opens the dish to choose again |
| Ordering | `delivery_unavailable` | Restaurant reports delivery off, pickup on | Fulfillment switches to Pick up with a notice, and Place order shows the pickup total; there is no separate confirmation (see Decided defaults) |
| Ordering | `server_error` | Order endpoint returns 503 | "We couldn't place your order. Nothing was charged." with **Try again** |
| After order | `restaurant_cancels` | Order status becomes `cancelled` at the "Preparing" step | Status page shows "Burger Bistro cancelled your order. You haven't been charged." with **Order again** (refills the cart from the order) |

**Edge cases handled without Demo Mode** (they can occur naturally and are covered by tests):

| Edge case | Handling |
|-----------|----------|
| Restaurant closes between viewing the menu and checkout | Quote on cart open catches it; the server re-checks on submit (409 `RESTAURANT_CLOSED`) |
| Item sells out between quote and submit | 409 `ITEM_SOLD_OUT` with `details.problems` (each with its `lineIndex`); cart highlights the lines |
| Price changes between quote and submit | Client sends `expectedTotalCents`; mismatch → 409 `PRICE_CHANGED`; client re-quotes and asks to confirm |
| Double tap on Place order | Button disabled while submitting; same idempotency key returns the existing order |
| Response lost after the order was created | Retry with the same idempotency key returns the original order (200) |
| Same idempotency key sent with a different cart | 422 `IDEMPOTENCY_KEY_REUSED`, nothing placed. The client makes a new key whenever the cart or total changes, so only a client bug can send this (added 2026-12-08) |
| Cart contains a dish, size or option that no longer exists | Quote marks the line `NOT_FOUND` (dish), `SIZE_UNAVAILABLE` or `OPTION_UNAVAILABLE`; customer removes it (2026-12-08: size and option problems added in M3 part 3) |
| Cart saved in localStorage from an older app version | Cart storage has a `version`; unknown versions are discarded with a one-time toast "Your cart was reset" |
| Quantity edited to 0 or above 20 | Stepper bounds; server rejects with 422 `VALIDATION` |
| Opening an order that belongs to another browser | 404 (indistinguishable from not found) |
| Deep link to a dish from a closed restaurant | Dish page loads; Add to cart replaced by "Restaurant closed · Opens 5:00 PM" |
| Adding from a second restaurant | D1 confirm dialog |

---

## 9. Accessibility

Target: **WCAG 2.2 AA**, checked with axe in Playwright tests and a manual VoiceOver (iOS) + keyboard pass at the end of each UI milestone.

- **Tap targets:** every interactive element has a hit area of at least **44×44 CSS px** (above the 24px AA minimum, in line with Apple's guideline). Small visuals ("+" 32px, stepper 24px, clear ✕) get padding or an invisible extended hit area. At least 8px between adjacent targets.
- **Contrast:** text 4.5:1, large text and UI component boundaries 3:1. See D2 for the palette changes. Placeholder text meets 4.5:1 too. Selected chips are distinguished by more than colour (fill + bold text + `aria-pressed`/`aria-checked`).
- **Labels:** every icon-only button has an `aria-label` ("Back", "Open menu", "Cart, 2 items", "Add Smokin' Burger to cart", "Increase quantity"). Images have meaningful `alt` text for dishes and restaurants; decorative ones use `alt=""`. Ratings read "Rated 4.7 out of 5". Delivery info reads "Free delivery, 20 minutes".
- **Semantics:** one `h1` per screen, sections with `h2`, lists as `ul`, cards as a single link (no nested interactive elements except the "+" button, placed outside the link). Size selector and delivery-time filter are radio groups; offers and price are checkbox-style toggle buttons; rating uses a radio group labelled "Minimum rating".
- **Focus:** visible focus ring (2px, 3:1 contrast, `:focus-visible` only) on every control. Dialogs and sheets trap focus, close on Escape, and return focus to the trigger. The cart sheet is the exception: it is a non-modal confirmation that doesn't take or trap focus (see the note in §11). On route change, focus moves to the new screen's `h1` and the document title updates ("Burger Bistro · Food App").
- **Announcements:** a polite live region announces "Added Smokin' Burger to cart. 3 items, $42.00", quantity changes, and order status changes.
- **Motion:** honour `prefers-reduced-motion`: cascade, expand and sheet animations collapse to simple fades ≤ 150ms. Carousel never auto-advances.
- **Zoom and text size:** layouts work at 200% zoom and with large system font size; no fixed heights on text containers; `user-scalable` is never disabled.
- **Forms:** search input has a visible label for screen readers ("Search dishes and restaurants"), `type="search"`, `enterkeyhint="search"`.
- **Language and direction:** `lang="en"` on the document.
- **Skip link:** the first Tab on every screen reaches "Skip to content", which moves focus to the screen's main content past the header and top bar.
- **Sticky headers:** the app shell publishes its sticky header's height as `--sticky-top`, so sticky section headers and scroll targets sit below it instead of under it.

> **2026-12-08 (asked by Maxwell after PR 26):** in Filters, the checked rating star no longer gets its own orange ring, which stayed after a tap and isn't in the Step 6 mock. Every star is solid, as in the mock: light grey (`--line-strong`) until chosen, then orange with a `--brand-strong` edge up to the chosen one, so the rating shows by lightness as well as hue (the edge is about 3.6:1 against the grey). Keyboard focus still shows the `:focus-visible` ring.

---

## 10. Desktop-width layout

Decided in D3: fully responsive, designed mobile-first for every width.

| Width | Layout |
|-------|--------|
| < 641px (phone) | As designed. Full-bleed, single column, 2-column dish grid, bottom sheets, cart bar at bottom. |
| 641 to 1023px (tablet) | Same chrome. Dish grids 3 columns, restaurant list becomes a 2-column grid. Filters as centered dialog (max 480px). |
| ≥ 1024px (desktop) | Content centered, max 1120px. Persistent top bar: logo, address, search field (inline, not a separate screen; typing opens a suggestions popover), Orders, Cart. Dish grids 4 columns, restaurants 3 columns. Restaurant hero carousel is shorter (max 360px tall) with prev/next buttons. Dish details become a 2-column layout (image left, options and Add to cart right), opened as a large centered modal over the previous screen when navigated from a card (with its own URL). Cart opens as a right-side drawer (400px); `/cart` as a page is a centered single column (max 640px). Hover states on cards. |

Everything is built mobile-first with CSS grid and `min-width` media queries. No separate desktop components except the top bar. From 641px the cart sheet is a floating card, centered and 640px at most (note in §11).

---

## 11. Motion

All durations and easing curves live in `tokens.css` (and a matching TS constant for Motion).

| Moment | Effect | Spec |
|--------|--------|------|
| Screen content appears (Home, annotated) | Cascade: sections fade + rise 12px, staggered | 40ms stagger, 240ms, ease-out `cubic-bezier(0.2, 0.8, 0.2, 1)`; once per visit, not on back navigation |
| Dish card → details (annotated "expand from center out") | Shared-element: card image expands into the hero image, content fades in | Motion `layoutId`, spring (stiffness 300, damping 30). On direct load: fade only |
| Add to cart (annotated "bottom sheet expands bottom to top, with easing") | Cart sheet slides up from bottom, then auto-collapses into the cart bar after 4s (not while the pointer or focus is on it), or on Close or Escape | 320ms ease-out in, 200ms ease-in out (`--duration-exit`, like the dialogs); cart badge does a small scale bump |
| Filters dialog | Fade backdrop + scale 0.96 → 1 | 200ms |
| Chip selection | Background colour transition | 150ms |
| Reduced motion | All of the above become 150ms opacity fades; no transforms | |

> **2026-12-08:** the cart sheet was built differently from this plan in M3 part 2 (PR #8): it stays **4s** rather than 3s, so the dish name and subtotal can be read, and waits while the pointer or focus is on it. There is **no swipe down**: Close and Escape dismiss it, and every add is also announced in a live region. It is **non-modal**, so it doesn't trap focus or block browsing; closing it returns focus to the button that added. From 641px it is a **centered floating card** instead of a drawer. Until Motion arrives in M5, reduced motion makes the slide near-instant rather than a 150ms fade.

> **2026-12-08 (M5 part 2):** no `motion` library was added, so the "Motion `layoutId`, spring" and "TS constant for Motion" above no longer apply. The card-to-dish expand is a View Transition that eases out over 320ms, durations and easing live only in `tokens.css`, and reduced motion now gives 150ms fades. See "How the motion is built" in the decision log.

> **2026-12-08 (perf, PR #22):** on phones, Home's header (menu, Deliver to, cart) is drawn at once, outside the cascade; only the greeting, search box and sections below it cascade in. When everything on the first frame started at opacity 0, Chrome could record no first contentful paint, and Lighthouse's mobile run failed with NO_FCP. Rule: never fade in everything on a screen's first frame; keep something contentful, such as the header, outside the cascade.

> **2026-12-08 (asked by Maxwell after PR 26):** the cart pill stays on top of the dish picture's expand and its return. It has its own view transition layer (`cart-bar`) above `dish-image`, and coming back to a page with it, it shows solid at once instead of fading in under the picture. On phones the dish's order panel has its own layer too (`dish-order-panel`), and going Back it leaves at once, so it doesn't show above the pill while the page cross-fades.

---

## 12. Seed data

Fictional, generated once and committed as TypeScript fixtures in `apps/server/src/seed/`. `npm run db:reset` rebuilds the database from them. The server also reseeds by itself on start when the schema version or a fingerprint of the seed data changes, which clears orders placed before.

- **8 categories:** Burger, Pizza, Hot Dog, Sandwich, Chicken, Salad, Dessert, Drinks.
- **~14 restaurants** reusing the mock's names (Rose Garden Restaurant, Burger Bistro, Tasty Treat Gallery, Pansi Restaurant, American Spicy Burger Shop, Cafenio Coffee Club, Kaji Firm Kitchen, Kabab Restaurant, Uttora Coffee House...), with varied ratings (3.8 to 4.9), fees (Free to $3.99), times (10 to 45 min), price levels and offer flags so every filter combination has results, and one closed restaurant.
- **~8 to 10 dishes per restaurant**, realistic prices, a name unique across restaurants (D16), up to 7 ingredients each with allergens named as the allergen, sizes only on pizzas (10″/14″/16″) and fountain sodas (S/M/L) per D5, a few option groups on burgers and pizzas (D8), a handful marked popular, **one sold out**.
- **Images (D14):** one AI-generated photo per restaurant (1600×900), one per dish per restaurant (1200×1200, in that restaurant's style, D15), one per category (512×512), credited in `apps/server/public/images/CREDITS.md`. A restaurant's carousel is its photo plus photos of 2 to 4 of its dishes, one from each category it offers and never two from one (asked by Maxwell, 2026-12-08). Dish and restaurant photos also ship as card-size copies (600px and 800px wide), made with `npm run photos:copies`, so cards and thumbnails don't decode the full photo (asked by Maxwell, 2026-12-08, for smoother transitions in mobile Safari).
- **3 delivery addresses** (client-side constant).

---

## 13. Milestone plan

Each milestone ends with a summary, how to check it, and open questions, then stops for review.

| # | Scope | How to check |
|---|-------|--------------|
| **M1** | This spec. No code. D1 to D9 decided 2026-12-07. | Read `docs/SPEC.md`. |
| **M2** | Repo scaffold (workspaces, TS, lint, Vitest), shared zod schemas, SQLite schema + seed, catalog API (`categories`, `restaurants`, `dishes`, `search`) with tests; web shell with tokens, UI primitives, Home, Search, Results, Filters, Restaurant, Dish details (read-only), all loading/empty/error states. | `npm install && npm run dev`, browse on a phone or devtools at 390px; `npm test`. |
| **M3** | Cart: context + persistence, quick add, Add to cart, cart sheet and bar, second-restaurant dialog, cart/checkout screen with quote. | Add items, reload, switch restaurant, see stale-cart handling. |
| **M4** | Orders: place order with idempotency and validation, Demo Mode with every §8.1 scenario, status page with timeline, order history. | Place orders, watch status advance, trigger each failure. |
| **M5** | Polish: motion, desktop layout including the §10 top bar (D11), a11y pass (axe + manual), Playwright mobile flows, README with run instructions and architecture overview, optional deploy. | Playwright report, Lighthouse a11y ≥ 95 on main screens. |

## 14. Future improvements

Not planned for this project. Recorded so the reasoning isn't lost.

**Mobile performance to 100 (2026-12-08).** After the cache, compression and first-paint fixes (PRs #21 and #22) and route splitting, Lighthouse scores 100 on desktop and 92 on mobile. The mobile profile simulates slow 4G and a 4x slower CPU, so nothing paints until the whole script has downloaded and run. In order of effort:

1. **Inline the main stylesheet** (about 9 KB compressed) into `index.html`, so it no longer blocks the first render. Lighthouse estimates up to 300 ms off first paint.
2. **Switch the shared schemas to `zod/mini`.** Zod is about 83 KB of the 525 KB main script, and its schemas are built at startup, part of a 242 ms long task on a slow phone. `zod/mini` keeps the same runtime checks of every API response with a smaller, tree-shakable API, but every schema in `packages/shared` and the server routes that use them must be rewritten.
3. **Prerender Home's first screen at build time**, so a phone paints the header and greeting from the HTML before any JavaScript runs. This is the step most likely to reach 100. It adds a build step and hydration, which a client-only app doesn't have today.

**Name the fulfillment on Place order (2026-12-08).** When `delivery_unavailable` (or a restaurant without delivery) switches the cart to Pick up, the notice is the only sign: at a restaurant with free delivery the button's total doesn't change. The button could read **Place pickup order · $12.40** whenever the cart switched away from the customer's choice, which confirms the change without a dialog.
