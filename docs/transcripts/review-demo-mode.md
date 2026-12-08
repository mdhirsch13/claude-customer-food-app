# Review Demo Mode PR

_2026-12-08 02:53 to 2026-12-08 03:00 UTC_

**Maxwell** (quoted by the coordinator):

> Spin up a review on M2 part 3: Home screen.
>
> Going forward, let's spin up a review for each PR once we publish it.

**Maxwell** (quoted by the coordinator):

> Add replies to the comments telling which commit addressed the issue (and continue this pattern going forward).

_Coordinator note:_

> Do an independent code review of PR 14 in mdhirsch13/claude-customer-food-app (M4 part 4: Demo Mode panel opened from the Home menu, 8 server-side scenarios like failures/sold out/price changed, a slow-network setting, and a persistent pill while on). Maxwell asked for an independent review of every PR once published, and wants every fix replied to under its review comment naming the fixing commit (both attached). Follow the pattern of earlier review threads: check against docs/SPEC.md and Designs/ PNGs, phone sizes (320px, iPhone) and desktop, accessibility, correctness (scenario scoping per client, no leakage into normal use, server safety), and platform risks. Report findings by severity (high/medium/small) briefly, then post a decision card asking whether to post the findings as PR comments and push fixes. If approved, push one small fix commit per finding on the PR branch and reply under each comment with its commit (the PR-author thread won't fix them; it verifies after your push). Stack: npm workspaces, React19+Vite, Hono+better-sqlite3, zod shared package, TanStack Query, CSS Modules.

_Message from another session:_

> Review Demo Mode PR

_Checklist:_

```
Review Demo Mode PR

✱ Read PR 14 diff, spec and designs
○ Check correctness, scoping and server safety
○ Check layout at 320px, iPhone and desktop, plus accessibility
○ Report findings and ask about posting fixes
```

<details><summary>result</summary>

```
Status updated.
```

</details>

`memory_list`

```
{
 "include_preview": true,
 "path_prefix": "/channel_private/"
}
```

<details><summary>result</summary>

```
/channel_private/MEMORY.md  (258 bytes, updated 2026-12-07T22:07:49.686819+00:00)
  Project memory index
/channel_private/project-workflow.md  (7594 bytes, updated 2026-12-08T02:53:16.226506+00:00)
  How Maxwell wants the food app built, where files live, and architecture choices
/channel_private/windows-setup-notes.md  (814 bytes, updated 2026-12-07T22:10:48.258833+00:00)
  Windows/OneDrive risks … [59 more chars]
```

</details>

`Bash`

```
cd /home/user && ls; git -C claude-customer-food-app status 2>/dev/null | head -3; gh api repos/mdhirsch13/claude-customer-food-app/pulls/14 --jq '.title, .head.ref, .base.ref, .state, .body' | head -80
```

<details><summary>result</summary>

```
claude-customer-food-app
On branch claude/project-thread-8b8qh8
nothing to commit, working tree clean
M4 part 4: Demo Mode and the server-side failure scenarios
feature/m4-4-demo-mode
main
open
<!-- claude-projects-attribution: {"github_login":"mdhirsch13"} -->
_Requested by **Maxwell** · [project thread]([project thread link] … [5737 more chars]
```

</details>

`memory_read`

```
{
 "path": "/channel_private/project-workflow.md"
}
```

<details><summary>result</summary>

```
[updated: 2026-12-08T02:53:16.226506+00:00] [version: f63fb5b9c97a] (pass as if_version on your next memory_write to this path)
---
name: Project workflow and setup
description: How Maxwell wants the food app built, where files live, and architecture choices
---
- Take-home: mobile web food-ordering app; reviewers judge LLM usage (transcripts), architecture, phone UX.
- Work in milestones (M1 spec … [7321 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin feature/m4-4-demo-mode main && git checkout -q -B review-pr14 FETCH_HEAD 2>/dev/null; git checkout -q -B pr14 origin/feature/m4-4-demo-mode && git log --oneline origin/main..HEAD && git diff --stat origin/main...HEAD
```

<details><summary>result</summary>

```
079823f docs: explain Demo Mode and record how its scenarios behave
d03b1c9 style(web): give the Demo pill its own row above the screen
5a46186 feat(web): add the Demo Mode panel
8dc9778 feat(server): play out Demo Mode scenarios from request headers
dfd5a4c feat(shared): add the Demo Mode headers and scenarios
 README.md                                          |  15 +-
 apps/server/src/app.ts … [1565 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git diff origin/main...HEAD -- packages apps/server ':!apps/server/src/routes/demoScenarios.test.ts'
```

<details><summary>result</summary>

```
diff --git a/apps/server/src/app.ts b/apps/server/src/app.ts
index 9ac76d2..ee11eba 100644
--- a/apps/server/src/app.ts
+++ b/apps/server/src/app.ts
@@ -2,38 +2,44 @@ import { Hono } from 'hono';
 import type { Db } from './db/connection';
 import { createCatalogRepository } from './db/repositories/catalogRepository';
 import { createOrdersRepository } from './db/repositories/ordersRepository';
+i … [19284 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && wc -l apps/server/src/services/{cartService,orderService}.ts && cat apps/server/src/services/cartService.ts && grep -n "catalog\.\|expected\|price" apps/server/src/services/orderService.ts | head -40
```

<details><summary>result</summary>

```
206 apps/server/src/services/cartService.ts
  157 apps/server/src/services/orderService.ts
  363 total
/**
 * Prices a cart (SPEC §1, §6). The cart lives on the device; this checks it
 * against the catalog as it is now and says what stops it being ordered.
 * Stateless: nothing is stored.
 */
import type {
  ErrorCode,
  LineProblem,
  QuoteItem,
  QuoteLine,
  QuoteRequest,
  QuoteResponse,
} fr … [7887 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git diff origin/main...HEAD -- apps/web docs README.md
```

<details><summary>result</summary>

```
(output truncated: the command printed 30.6KB; only the start was returned, and a saved copy of this result holds only that start. The command's whole output is in the file /root/.claude/projects/-home-user/727b8f24-218f-4b38-afd7-fd2ab3b34ba6/tool-results/bzkhz64i5.txt. If the file is gone, run the command again with head, tail or grep, if that is safe.)
diff --git a/README.md b/README.md
index 6 … [29600 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git diff origin/main...HEAD -- docs | tail -15; grep -n "8.1" -A40 docs/SPEC.md | sed -n '1,80p' | grep -v "^--$" | head -70
```

<details><summary>result</summary>

```
diff --git a/docs/SPEC.md b/docs/SPEC.md
index 52d2458..ec7360f 100644
--- a/docs/SPEC.md
+++ b/docs/SPEC.md
@@ -91,6 +91,7 @@ New questions go here first, then move to the decision log once answered.
 | What a cart quote line says (added 2026-12-08, M3 part 3). §6's quote line has no options and no option problem. | Each quote line also echoes `optionIds` and the current `optionNames`, and `probl … [21740 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && awk '/^### 8.1/,/^## 9/' docs/SPEC.md
```

<details><summary>result</summary>

```
### 8.1 Demo Mode and edge cases

Decided in D6. The reviewers have no kitchen, payment provider or flaky network to trigger failures with, so **Demo Mode** lets them reach each failure on purpose, and the same scenarios drive the automated tests.

**Where:** side menu → **Demo Mode**. A sheet with the controls below and a short note under each one. When any scenario is active, a small "Demo: Rest … [4989 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -n "^  [a-zA-Z]*(\|^    [a-zA-Z]*(\|is_open\|openOnly" apps/server/src/db/repositories/catalogRepository.ts | head -50; grep -n "repo\.\|is_open\|openOnly" apps/server/src/services/catalogService.ts
```

<details><summary>result</summary>

```
29:  is_open: number;
41:  restaurant_is_open: number;
91:  openOnly?: boolean;
107:    (SELECT GROUP_CONCAT(name, ',') FROM (
117:  SELECT d.*, r.name AS restaurant_name, r.is_open AS restaurant_is_open
133:    listCategories(): CategoryRow[] {
139:    findRestaurants(query: RestaurantQuery): RestaurantRow[] {
149:      if (query.openOnly) where.push('r.is_open = 1');
184:        ORDER BY r.is_op … [2080 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 85,130p apps/server/src/db/repositories/catalogRepository.ts; sed -n 195,235p apps/server/src/db/repositories/catalogRepository.ts; sed -n 190,235p apps/server/src/services/catalogService.ts
```

<details><summary>result</summary>

```
}

export interface RestaurantQuery {
  categoryId?: string | null;
  text?: string | null;
  filters?: RestaurantFilters;
  openOnly?: boolean;
  ids?: string[];
}

export interface DishQuery {
  categoryId?: string | null;
  text?: string | null;
  restaurantId?: string;
  /** Only dishes from these restaurants (used to apply restaurant filters to dishes). */
  restaurantIds?: string[];
  popula … [4145 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web/src && grep -rn "unitPriceCents\|priceChanged\|PRICE_CHANGED" --include=*.ts --include=*.tsx . | grep -v test | head -30
```

<details><summary>result</summary>

```
features/orders/OrderStatusScreen.tsx:97:                  {formatCents(item.unitPriceCents * item.quantity)}
features/cart/CartLineItem.tsx:35:  const savedPrice = line.snapshot.unitPriceCents;
features/cart/CartLineItem.tsx:36:  const price = quoted && !problem ? quoted.unitPriceCents : savedPrice;
features/cart/CartLineItem.tsx:37:  const priceChanged = price !== savedPrice;
features/cart/CartL … [752 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web/src && grep -rn "sticky\|position: fixed" --include=*.css . ; grep -rn "z-index" --include=*.css . | head -20; cat app/OfflineBanner* 2>/dev/null | head -40; ls app
```

<details><summary>result</summary>

```
ui/Dialog.module.css:2:  position: fixed;
ui/Dialog.module.css:10:  position: fixed;
app/OfflineBanner.module.css:2:  position: sticky;
features/catalog/HeroActions.module.css:17:  position: fixed;
features/restaurant/RestaurantScreen.module.css:44:  position: sticky;
features/cart/PlaceOrder.module.css:3:  position: sticky;
features/cart/CartResetNotice.module.css:2:  position: sticky;
features/r … [2182 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 40,50p apps/web/src/features/restaurant/RestaurantScreen.module.css; cat apps/web/src/features/catalog/HeroActions.module.css | head -30; node -v; (npm ci >/tmp/ci.log 2>&1 && npm run check >/tmp/check.log 2>&1; echo exit $?; tail -15 /tmp/check.log)
```

<details><summary>result</summary>

```
}

/* Category chips stay reachable while scrolling a long menu. */
.chips {
  position: sticky;
  top: 0;
  z-index: 5;
  display: flex;
  gap: var(--space-3);
  margin: 0 calc(var(--gutter) * -1);
  padding: var(--space-3) var(--gutter);
.actions {
  position: absolute;
  top: calc(var(--space-5) + env(safe-area-inset-top));
  left: var(--gutter);
  right: var(--gutter);
  z-index: 2;
  display: … [981 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && (npm run dev > /tmp/dev.log 2>&1 &) ; sleep 12; tail -5 /tmp/dev.log; curl -s localhost:5173/api/restaurants?open=true | head -c 300
```

<details><summary>result</summary>

```
[web] 
[web]   ➜  Local:   http://localhost:5173/
[web]   ➜  Network: use --host to expose
[api] Seeded a fresh database at /home/user/claude-customer-food-app/apps/server/data/food.db
[api] API listening on http://localhost:3001
{"restaurants":[{"id":"the-golden-coop","name":"The Golden Coop","image":{"url":null,"alt":"Inside The Golden Coop"},"cuisines":["Sandwich","Chicken","Drinks"],"rating":4 … [130 more chars]
```

</details>

`Bash`

```
mkdir -p /tmp/rv && cat > /tmp/rv/shots.js <<'EOF'
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const run = async (name, ctxOpts, fn) => {
    const ctx = await b.newContext(ctxOpts);
    const p = await ctx.newPage();
    p.on('console', m => m.type()==='error' && console.log(name, 'console:', m.text()));
    await p.goto('http://localhost:5173/');
    await p.evaluate(() => localStorage.setItem('food.demo.v1', JSON.stringify({scenario:'delivery_unavailable', latencyMs:1500})));
    await fn(p, ctx);
    await ctx.close();
  };
  f … [1177 more chars]
```

<details><summary>result</summary>

```
320-home.png
320-offline.png
320-panel.png
320-rest-scrolled.png
320-rest-top.png
desk-home.png
desk-offline.png
desk-panel.png
desk-rest-scrolled.png
desk-rest-top.png
iphone-home.png
iphone-offline.png
iphone-panel.png
iphone-rest-scrolled.png
iphone-rest-top.png
shots.js
Shell cwd was reset to /home/user
```

</details>

`Read`

```
/tmp/rv/320-rest-scrolled.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Read`

```
/tmp/rv/320-offline.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Read`

```
/tmp/rv/320-rest-top.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Read`

```
/tmp/rv/iphone-rest-scrolled.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Read`

```
/tmp/rv/320-panel.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Bash`

```
cat > /tmp/rv/chips.js <<'EOF'
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({viewport:{width:390,height:500}}); const p = await ctx.newPage();
  await p.goto('http://localhost:5173/');
  await p.evaluate(() => localStorage.setItem('food.demo.v1', JSON.stringify({scenario:'item_sold_out', latencyMs:0})));
  await p.goto('http://localhost:5173/restaurants/the-golden-coop'); await p.waitForTimeout(1500);
  await p.evaluate(()=>window.scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(400);
  await p.sc … [1016 more chars]
```

<details><summary>result</summary>

```
after arrow: Prices went upPrices in your cart rise 10%. Ordering at the old total is refused. {"scenario":"price_changed","latencyMs":0}
tabindexes 0:true -1:false -1:false 0:true -1:false -1:false -1:false -1:false -1:false 0:true -1:false -1:false -1:false -1:false -1:false
focus after close: demo-pill
/home/user/claude-customer-food-app/apps/web/src/features/cart/CartResetNotice.module.css-1-. … [1818 more chars]
```

</details>

`Read`

```
/tmp/rv/chips.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web/src && grep -rn "<h1" --include=*.tsx . | grep -v test | head; grep -rn "retry" --include=*.ts --include=*.tsx app lib api | head; grep -rn "onCloseAutoFocus" --include=*.tsx . | grep -v test
```

<details><summary>result</summary>

```
features/not-found/NotFoundScreen.tsx:9:      <h1 className="visually-hidden">Page not found</h1>
app/AppShell.tsx:27: * screen's <h1>, so screen-reader and keyboard users land at the top of the
features/orders/OrderStatusScreen.tsx:28:        title={<h1 className={styles.title}>{order ? `Order ${order.shortCode}` : 'Order'}</h1>}
features/orders/OrdersScreen.tsx:21:      <ScreenHeader title={<h1 … [1114 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web/src && sed -n 20,55p app/AppShell.tsx; sed -n 28,50p features/address/AddressSheet.tsx; cat api/queryClient.ts
```

<details><summary>result</summary>

```
heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  return true;
}

/**
 * Wraps every screen. On client-side navigation it moves focus to the new
 * screen's <h1>, so screen-reader and keyboard users land at the top of the
 * new content instead of on a link that no longer exists (SPEC §9). Screens
 * still loading show a skeleton without an h1, so we wait for it to appear.
 */
exp … [2342 more chars]
```

</details>

`Bash`

```
cat > /tmp/rv/focus.js <<'EOF'
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:390,height:800}})).newPage();
  await p.goto('http://localhost:5173/'); await p.waitForTimeout(1500);
  await p.getByRole('button', {name:/menu/i}).first().click(); await p.waitForTimeout(400);
  await p.getByRole('button', {name:/Demo Mode/}).click(); await p.waitForTimeout(500);
  console.log('focus on open:', await p.evaluate(()=>document.activeElement.outerHTML.slice(0,120)));
  await p.keyboard.press('Escape'); … [207 more chars]
```

<details><summary>result</summary>

```
focus on open: <button type="button" aria-label="Close" class="_button_avma8_1 _soft_avma8_18 _close_430yw_32"><svg width="20" height="
focus after close (demo off): <body style="">
    <div id="root"><a class="_skipLink_ayif2_13" href="#main">Skip to content</a><div role="status"></di
Shell cwd was reset to /home/user
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web/src && grep -n "returnFocusRef" -r . | head; grep -n "SideMenu\|menuButton\|aria-label=\"Menu\|Open menu" features/home/*.tsx | head
```

<details><summary>result</summary>

```
features/cart/CartSheet.tsx:51:  const returnFocusRef = useRef<HTMLElement | null>(null);
features/cart/CartSheet.tsx:55:    returnFocusRef.current = focused instanceof HTMLElement ? focused : null;
features/cart/CartSheet.tsx:73:    const target = returnFocusRef.current;
features/cart/CheckoutOptions.tsx:102:        returnFocusRef={changeButtonRef}
features/home/HomeHeader.tsx:48:        returnFo … [825 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -n "it(\|describe(" apps/server/src/routes/demoScenarios.test.ts
```

<details><summary>result</summary>

```
78:describe('Demo Mode scenarios', () => {
79:  it('changes nothing when Demo Mode is off', async () => {
85:  it('ignores a scenario it does not know', async () => {
90:  it('catalog_error: browsing fails, while the cart still works', async () => {
98:  it('all_closed: no restaurant is open anywhere', async () => {
110:  it("restaurant_closed: the cart's restaurant closes, but browsing doesn't ch … [585 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 75,110p apps/server/src/services/orderService.ts
```

<details><summary>result</summary>

```
*/
    place(
      clientId: string,
      idempotencyKey: string,
      request: PlaceOrderRequest,
    ): { order: Order; created: boolean } {
      const existing = orders.findByIdempotencyKey(clientId, idempotencyKey);
      if (existing) return { order: toOrder(existing), created: false };

      // Checked first, so an unknown restaurant is a 404, as in the quote, not MIXED_RESTAURANTS. … [1051 more chars]
```

</details>

`Read`

```
/tmp/rv/desk-rest-top.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web/src && grep -rln "food.fulfillment" . ; grep -rn "setFulfillment\|switched\|offersDelivery" features/cart/*.tsx features/cart/*.ts | grep -v test | head -20
```

<details><summary>result</summary>

```
features/cart/useFulfillment.ts
features/cart/CartScreen.test.tsx
features/cart/CheckoutOptions.tsx:26:  /** Why the choice was switched for the customer, if it was. */
features/cart/CheckoutOptions.tsx:33:    delivery: restaurant?.offersDelivery ?? true,
features/cart/CartScreen.tsx:41:  const offered = { delivery: offers.offersDelivery, pickup: offers.offersPickup };
features/cart/CartScreen.tsx … [494 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web/src && sed -n 30,80p features/cart/CartScreen.tsx
```

<details><summary>result</summary>

```
quantity,
    })),
  };
}

/** The saved choice, unless the restaurant doesn't offer it and offers the other. */
function availableFulfillment(
  saved: Fulfillment,
  offers: QuoteResponse['restaurant'] | null,
): Fulfillment {
  if (!offers) return saved;
  const offered = { delivery: offers.offersDelivery, pickup: offers.offersPickup };
  const other: Fulfillment = saved === 'delivery' ? 'picku … [1937 more chars]
```

</details>

_Checklist:_

```
Review Demo Mode PR

✓ Read PR 14 diff, spec and designs
✓ Check correctness, scoping and server safety
✓ Check layout at 320px, iPhone and desktop, plus accessibility
✓ Report findings and ask about posting fixes
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude asks Maxwell (decision card):** Post these 5 findings on PR 14 and push one fix commit each?

> - Post and fix all 5: I comment each finding on PR 14, push one small commit per fix, and reply under each comment with its commit.
> - Fix only the 2 medium: I post all 5 as comments but push fixes only for the pill overlap and lost focus.
> - Post comments only: I post the 5 findings on PR 14 and push no code.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","note":"Card posted in this thread. Keep working; end the turn with post_message or no_reply_needed as usual. The choice reaches you later as a wake. If the person answers in words instead of tapping, or the question stops mattering, close the card with close_decision (message_id below), naming the option you took."}
```

</details>

**Claude → Maxwell:**

> I found nothing high in PR 14. The server design holds up: scenarios stay per request, nothing is written, DEMO_MODE off ignores the headers, and an unknown scenario or delay is dropped. `npm run check` passes (158 tests). I checked at 320px, iPhone 13 and 1280px.
>
> **Medium**
> 1. **The pill covers the offline banner.** Both stick to the top of the screen, so the pill sits on the banner's text. The same thing happens with the "cart was reset" notice. Once you scroll, it also floats over page text and the restaurant's sticky category chips. My fix keeps the pill in its own row at the top, and it scrolls away with the page.
> 2. **Focus is lost when the sheet closes and no pill shows.** This happens when you open it from the menu with Demo Mode off, or after Reset all. Focus falls back to the screen's title, but the title can't take focus on first load, so focus lands on the page body.
>
> **Small**
> 3. A retry under "Server error" answers 503 "Nothing was charged" even when that retry's order already exists, because the check runs before the order is looked up.
> 4. Only `DEMO_MODE=false` switches the headers off. `0`, `FALSE` or `off` leave them on with no warning.
> 5. When a scenario and a delay are both on, the side menu names only the scenario. The pill names both.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git checkout -q -B feature/m4-4-demo-mode origin/feature/m4-4-demo-mode && python3 - <<'EOF'
p='apps/web/src/features/demo/DemoPill.module.css'
s=open(p).read()
s=s.replace("""/* Takes a slim row above the screen, so it never covers the header, and stays
   in view while the page scrolls. */
.wrap {
  position: sticky;
  top: 0;
  z-index: 40;
  display: flex;""","""/* Takes a slim row above the screen and scrolls away with it. Sticky, it sat on
   the offline banner and the cart reset notice, and over the page once scrolled. */
.wrap {
  display: flex … [46 more chars]
```

<details><summary>result</summary>

```
apps/web/src/features/demo/DemoPill.module.css | 7 ++-----
 1 file changed, 2 insertions(+), 5 deletions(-)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -qam "fix(web): keep the Demo pill off the offline banner and the page

The pill stuck to the top of the screen, so it sat on the offline banner
and the cart reset notice, and floated over page text and the restaurant's
category chips once scrolled. It now keeps its own row and scrolls away.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && git log --oneline -1
```

<details><summary>result</summary>

```
758ba5c fix(web): keep the Demo pill off the offline banner and the page
```

</details>

**Claude:** Now fix 2 (focus fallback).

`Edit`

```
/home/user/claude-customer-food-app/apps/web/src/features/demo/DemoModeSheet.tsx
--- old
event.preventDefault();
  const target =
    document.getElementById('demo-pill') ?? document.querySelector<HTMLElement>('main h1');
  target?.focus();
}
+++ new
event.preventDefault();
  const pill = document.getElementById('demo-pill');
  if (pill) {
    pill.focus();
    return;
  }
  // A heading only takes focus with a tabindex; without one, focus would land on the body.
  const heading = document.querySelector<HTMLElement>('main h1');
  if (!heading) r … [52 more chars]
```

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 1,30p apps/web/src/features/demo/DemoModeSheet.test.tsx | head -5; grep -n "Reset all" apps/web/src/features/demo/DemoModeSheet.test.tsx
```

<details><summary>result</summary>

```
The file /home/user/claude-customer-food-app/apps/web/src/features/demo/DemoModeSheet.tsx has been updated successfully.
```

</details>

<details><summary>result</summary>

```
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiGet } from '../../api/client';
28:  it('saves a scenario and a delay, shows the pill, and Reset all turns both off', async () => {
46: … [69 more chars]
```

</details>

**Claude:** Add a test for it.

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/web/src/features/demo/DemoModeSheet.test.tsx'
s=open(p).read()
s=s.replace("""function renderDemo() {
  const queryClient = new QueryClient();
  render(
    <QueryClientProvider client={queryClient}>
      <DemoPill />
      <DemoModeSheet />
    </QueryClientProvider>,
  );
}""","""function renderDemo() {
  const queryClient = new QueryClient();
  render(
    <QueryClientProvider client={queryClient}>
      <DemoPill />
      <main>
        <h1>Home</h1>
      </main>
      <DemoModeSheet />
    </QueryClientProvider>,
  );
} … [504 more chars]
```

<details><summary>result</summary>

```
Test Files  1 passed (1)
      Tests  4 passed (4)
   Start at  02:58:06
   Duration  765ms (environment 39%, tests 25%, import 14%, transform 13%, setup 9%)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git stash push -q apps/web/src/features/demo/DemoModeSheet.tsx && npx vitest run --root apps/web src/features/demo 2>&1 | grep -E "Tests|✗|FAIL" | head -3; git stash pop -q && git status --short
```

<details><summary>result</summary>

```
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  src/features/demo/DemoModeSheet.test.tsx > Demo Mode > returns focus to the screen title when it closes with Demo Mode off
      Tests  1 failed | 3 passed (4)
 M apps/web/src/features/demo/DemoModeSheet.test.tsx
 M apps/web/src/features/demo/DemoModeSheet.tsx
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -qam "fix(web): return focus to the screen title when the Demo sheet closes

With no Demo pill to go back to, focus went to the screen's h1, which can't
take focus without a tabindex, so it fell to the body. Give the heading
tabindex=-1 first, as the screen change does.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && git log --oneline -1; grep -n "findByIdempotencyKey\|^    [a-z][a-zA-Z]*(" apps/ser … [91 more chars]
```

<details><summary>result</summary>

```
5bceb12 fix(web): return focus to the screen title when the Demo sheet closes
apps/server/src/db/repositories/ordersRepository.ts:113:    findByIdempotencyKey(clientId: string, key: string): OrderRow | undefined {
apps/server/src/db/repositories/ordersRepository.ts:120:    get(clientId: string, id: string): OrderRow | undefined {
apps/server/src/db/repositories/ordersRepository.ts:126:    list(cli … [607 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 140,157p apps/server/src/services/orderService.ts; sed -n 165,195p apps/server/src/routes/demoScenarios.test.ts; sed -n 1,77p apps/server/src/routes/demoScenarios.test.ts | grep -n "function\|const " | head -20
```

<details><summary>result</summary>

```
});
      return { order: toOrder(orders.get(clientId, id)!), created: true };
    },

    get(clientId: string, id: string): Order {
      const row = orders.get(clientId, id);
      if (!row) throw notFound('Order');
      return toOrder(row);
    },

    /** Newest first. */
    list(clientId: string): Order[] {
      return toOrders(orders.list(clientId));
    },
  };
}

export type OrderServi … [1781 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 40,77p apps/server/src/routes/demoScenarios.test.ts
```

<details><summary>result</summary>

```
};
});

const demo = (scenario: ServerScenario | null) =>
  scenario ? { 'X-Demo-Scenario': scenario } : ({} as Record<string, string>);

const get = (path: string, scenario: ServerScenario | null) =>
  app.request(path, { headers: demo(scenario) });

const post = (path: string, body: unknown, headers: Record<string, string>) =>
  app.request(path, {
    method: 'POST',
    headers: { 'Content-Typ … [719 more chars]
```

</details>

**Claude:** Implement fix 3 with a test.

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/server/src/services/orderService.ts'
s=open(p).read()
s=s.replace("""    get(clientId: string, id: string): Order {""","""    /** True when this key already placed an order, so a retry returns it. */
    wasPlaced(clientId: string, idempotencyKey: string): boolean {
      return orders.findByIdempotencyKey(clientId, idempotencyKey) !== undefined;
    },

    get(clientId: string, id: string): Order {""",1)
open(p,'w').write(s)

p='apps/server/src/routes/orderRoutes.ts'
s=open(p).read()
old="""      const { services, scenario } … [1407 more chars]
```

<details><summary>result</summary>

```
39:      const clientId = uuidHeader(c, CLIENT_ID_HEADER);
40:      const key = uuidHeader(c, IDEMPOTENCY_KEY_HEADER);
47:      if (!services.orders.wasPlaced(clientId, key)) failOrderIfAsked(scenario);
48:      const { order, created } = services.orders.place(clientId, key, request);
50:      // 200, not 201, when the key was already used: this is the order placed before.
import {
  ApiErrorBody, … [372 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -i 's/^  DishResponse,$/  DishResponse,\n  OrderResponse,/' apps/server/src/routes/demoScenarios.test.ts && npx vitest run --root apps/server src/routes/demoScenarios.test.ts 2>&1 | tail -5 && git stash push -q apps/server/src/routes/orderRoutes.ts && npx vitest run --root apps/server src/routes/demoScenarios.test.ts 2>&1 | grep -E "Tests " ; git stash pop -q; git status --short
```

<details><summary>result</summary>

```
Test Files  1 passed (1)
      Tests  12 passed (12)
   Start at  02:58:30
   Duration  1.79s (tests 92%, import 4%, transform 4%)

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
      Tests  1 failed | 11 passed (12)
 M apps/server/src/routes/demoScenarios.test.ts
 M apps/server/src/routes/orderRoutes.ts
 M apps/server/src/services/orderService.ts
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -qam "fix(server): return an order that exists before playing out server_error

A retry with the key of an order that was already placed got a 503 saying
nothing was charged. The key is now looked up first, so the retry returns
the order, as it would without Demo Mode.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && git log --oneline -1
```

<details><summary>result</summary>

```
47de3db fix(server): return an order that exists before playing out server_error
```

</details>

**Claude:** Fix 4 (DEMO_MODE parsing).

`Bash`

```
cd /home/user/claude-customer-food-app && grep -rn "DEMO_MODE" README.md docs/SPEC.md apps/server/src | grep -v test
```

<details><summary>result</summary>

```
README.md:49:While anything is on, a "Demo: …" pill shows at the top of every screen. Tap it to change or **Reset all**. Settings stay on this device only, and they reach the server as headers, so they never affect anyone else. To make the server ignore them, start it with `DEMO_MODE=false`.
docs/SPEC.md:348:**Common headers:** `X-Client-Id: <uuid>` on order endpoints. `X-Demo-Scenario: <name>` an … [611 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/server/src/config.ts'
s=open(p).read()
s=s.replace("""  /** Honour Demo Mode headers (SPEC §8.1). On unless DEMO_MODE=false. */
  demoMode: process.env.DEMO_MODE !== 'false',""","""  /** Honour Demo Mode headers (SPEC §8.1). On unless DEMO_MODE is false, 0, off or no. */
  demoMode: !['false', '0', 'off', 'no'].includes(
    (process.env.DEMO_MODE ?? '').trim().toLowerCase(),
  ),""")
open(p,'w').write(s)
p='README.md'
s=open(p).read()
s=s.replace("start it with `DEMO_MODE=false`.","start it with `DEMO_MODE=false` (`0` or `off … [272 more chars]
```

<details><summary>result</summary>

```
Checking formatting...
All matched files use Prettier code style!
"false" false
"FALSE" false
"0" false
"Off" false
"" true
"true" true
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -qam "fix(server): turn Demo Mode off for DEMO_MODE=0, off or FALSE too

Only the exact text 'false' switched it off, so DEMO_MODE=0 or FALSE left
the headers working with no sign of it.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && git log --oneline -1
```

<details><summary>result</summary>

```
073c690 fix(server): turn Demo Mode off for DEMO_MODE=0, off or FALSE too
```

</details>

**Claude:** Fix 5: shared summary for side menu and pill.

**Maxwell:**

> Chose "Post and fix all 5" on the decision card asking "Post these 5 findings on PR 14 and push one fix commit each?"

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/web/src/features/demo/scenarios.ts'
s=open(p).read()
s=s.replace("import type { ServerScenario } from '@food/shared';","import type { ServerScenario } from '@food/shared';\nimport type { DemoSettings } from '../../lib/demoMode';")
s+="""
/** What is on, such as "Restaurant closed · 5s delay", for the pill and the side menu. */
export function demoSummary(settings: DemoSettings): string {
  return [
    settings.scenario ? scenarioLabel(settings.scenario) : null,
    settings.latencyMs > 0 ? `${settings.latencyMs / 1000}s delay … [1088 more chars]
```

<details><summary>result</summary>

```
(Bash completed with no output)
```

</details>

_Checklist:_

```
Fix Demo Mode PR findings

✱ Commit one fix per finding (4 of 5 done)
○ Run the full check and re-check the screens
○ Post the 5 comments on PR 14, push, and reply under each with its commit
```

<details><summary>result</summary>

```
Status updated.
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && npx prettier --write apps/web/src/features/demo apps/web/src/features/home/SideMenu.tsx >/dev/null && git diff --stat && git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -qam "fix(web): name both the scenario and the delay in the side menu

With both on, the menu named only the scenario while the pill named both.
They now share one summary.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && git log --oneline -6 && npm run check > /tmp/check2.log 2>&1 … [61 more chars]
```

<details><summary>result</summary>

```
apps/web/src/features/demo/DemoPill.tsx |  8 ++------
 apps/web/src/features/demo/scenarios.ts | 11 +++++++++++
 apps/web/src/features/home/SideMenu.tsx |  8 ++------
 3 files changed, 15 insertions(+), 12 deletions(-)
c6e35bc fix(web): name both the scenario and the delay in the side menu
073c690 fix(server): turn Demo Mode off for DEMO_MODE=0, off or FALSE too
47de3db fix(server): return an orde … [271 more chars]
```

</details>

`Bash`

```
grep -nE "error|Error|✗|FAIL|warn" /tmp/check2.log | head -20; tail -20 /tmp/check2.log
```

<details><summary>result</summary>

```
30:[warn] apps/server/src/routes/demoScenarios.test.ts
31:[warn] Code style issues found in the above file. Run Prettier with --write to fix.


> @food/server@0.0.0 typecheck
> tsc -p .


> @food/web@0.0.0 typecheck
> tsc -p .


> lint
> eslint .


> format:check
> prettier --check .

Checking formatting...
[warn] apps/server/src/routes/demoScenarios.test.ts
[warn] Code style issues found in the a … [44 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && npx prettier --write apps/server/src/routes/demoScenarios.test.ts >/dev/null && git diff --stat && git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -qa --fixup 47de3db && GIT_SEQUENCE_EDITOR=true git -c user.name="Claude" -c user.email="noreply@anthropic.com" rebase -q -i --autosquash 079823f && git log --oneline -6 && npm run check > /tmp/check2.log 2>&1; echo exit $?; grep -E "Tests " /tmp/check2.log
```

<details><summary>result</summary>

```
apps/server/src/routes/demoScenarios.test.ts | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
5b254b1 fix(web): name both the scenario and the delay in the side menu
23dfc59 fix(server): turn Demo Mode off for DEMO_MODE=0, off or FALSE too
07607df fix(server): return an order that exists before playing out server_error
5bceb12 fix(web): return focus to the screen title when the Demo sheet clo … [233 more chars]
```

</details>

**Claude:** Re-check the screens (dev server hot-reloads), then fetch the branch for new commits before pushing.

`Bash`

```
cd /tmp && node /tmp/rv/shots.js && node /tmp/rv/chips.js && node /tmp/rv/focus.js; cd /home/user/claude-customer-food-app && git fetch -q origin feature/m4-4-demo-mode && git log --oneline HEAD..origin/feature/m4-4-demo-mode
```

`Read`

```
/tmp/rv/320-offline.png
```

`Read`

```
/tmp/rv/chips.png
```

<details><summary>result</summary>

```
after arrow: Prices went upPrices in your cart rise 10%. Ordering at the old total is refused. {"scenario":"price_changed","latencyMs":0}
tabindexes 0:true -1:false -1:false 0:true -1:false -1:false -1:false -1:false -1:false 0:true -1:false -1:false -1:false -1:false -1:false
focus after close: demo-pill
focus on open: <button type="button" aria-label="Close" class="_button_avma8_1 _soft_avma8_18 … [163 more chars]
```

</details>

<details><summary>result</summary>

```
[image]
```

</details>

<details><summary>result</summary>

```
[image]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && for f in apps/web/src/features/demo/DemoPill.module.css:"position: sticky" apps/web/src/features/demo/DemoModeSheet.tsx:"target?.focus" apps/server/src/routes/orderRoutes.ts:"failOrderIfAsked(scenario)" apps/server/src/config.ts:"demoMode: process" apps/web/src/features/home/SideMenu.tsx:"const demoDetail"; do file=${f%%:*}; pat=${f#*:}; echo "$file $(git show 079823f:$file | grep -nF "$pat" | cut -d: -f1)"; done
```

<details><summary>result</summary>

```
apps/web/src/features/demo/DemoPill.module.css 4
apps/web/src/features/demo/DemoModeSheet.tsx 18
apps/server/src/routes/orderRoutes.ts 46
apps/server/src/config.ts 10
apps/web/src/features/home/SideMenu.tsx 23
```

</details>

`Bash`

```
cd /tmp/rv && python3 - <<'EOF'
import json
F="\n\n---\n_Generated by [Claude Code]([claude.ai link])_"
c=[
("apps/web/src/features/demo/DemoPill.module.css",4,"**Medium: the pill covers the offline banner and the cart reset notice.** All three stick to `top: 0`, and the pill (z-index 40) sits on the banner's text. Seen at 320px with the device offline. Once the page scrolls, the pill also floats over page text and the restaurant's sticky category chips, which brings back the overlap the previous commit set out to fix.\n\nFix: drop `position: sticky` so the pill keeps its own row at the … [2390 more chars]
```

<details><summary>result</summary>

```
6233611968
https://github.com/mdhirsch13/claude-customer-food-app/pull/14#pullrequestreview-6233611968
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin feature/m4-4-demo-mode && git log --oneline HEAD..origin/feature/m4-4-demo-mode; git push -q origin feature/m4-4-demo-mode 2>&1 | tail -2; git log --oneline -5 --format="%H %s"; gh api repos/mdhirsch13/claude-customer-food-app/pulls/14/reviews/6233611968/comments --jq '.[] | "\(.id) \(.path)"'
```

<details><summary>result</summary>

```
5b254b128a2b5482acf3ea7a17f5e53047a29480 fix(web): name both the scenario and the delay in the side menu
23dfc59cdc83558f698f59afaa5f466d2382c31b fix(server): turn Demo Mode off for DEMO_MODE=0, off or FALSE too
07607df5c420c2072f02fc19cac230425091abfe fix(server): return an order that exists before playing out server_error
5bceb1211418fb1930e15342d1c2c2008f0adddb fix(web): return focus to the scr … [393 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git ls-remote origin feature/m4-4-demo-mode; R=https://github.com/mdhirsch13/claude-customer-food-app/commit; F=$'\n\n---\n_Generated by [Claude Code]([claude.ai link])_'
reply(){ gh api repos/mdhirsch13/claude-customer-food-app/pulls/14/comments/$1/replies -f body="$2$F" --jq .html_url; }
reply 4835343444 "Fixed in [758ba5c]($R/758ba5cafcad0dd2f023b281e4f9a9719c08de3c): the pill keeps its own row and scrolls away with the page, so it no longer sits on the offline banner, the reset notice or the chips."
reply 4835343454 "Fixed in [5bceb12]($R/5bc … [645 more chars]
```

<details><summary>result</summary>

```
5b254b128a2b5482acf3ea7a17f5e53047a29480	refs/heads/feature/m4-4-demo-mode
https://github.com/mdhirsch13/claude-customer-food-app/pull/14#discussion_r4835345333
https://github.com/mdhirsch13/claude-customer-food-app/pull/14#discussion_r4835345492
https://github.com/mdhirsch13/claude-customer-food-app/pull/14#discussion_r4835345655
https://github.com/mdhirsch13/claude-customer-food-app/pull/14#disc … [104 more chars]
```

</details>

`message_thread`

```
{
 "text": "Review of PR 14 is done. I pushed 5 fix commits on feature/m4-4-demo-mode (758ba5c..5b254b1) and replied under each review comment with its commit. npm run check passes (6 shared, 72 API, 82 web tests). One fix changes the media: the Demo pill is no longer sticky, so it keeps its own row at the top and scrolls away with the page. The pill-home and panel screenshots look the same at scroll-top, but the PR body text \"stays in view\" claims, if any, need updating. Over to you to verify.",
 "thread_id": "cmsg_…"
}
```

`Bash`

```
pkill -f "npm run dev" ; pkill -f vite; pkill -f tsx; true
```

<details><summary>result</summary>

```
{"thread_id":"cmsg_…","session_id":"cse_…","message_ids":[],"status":"delivered — received by the thread session, not yet acted on"}
```

</details>

<details><summary>result</summary>

```
(Bash completed with no output)
```

</details>

_Checklist:_

```
Fix Demo Mode PR findings

✓ Commit one fix per finding (5 of 5)
✓ Run the full check and re-check the screens
✓ Post the 5 comments on PR 14, push, and reply under each with its commit
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude → Maxwell:**

> All 5 fixes are pushed to [PR 14](https://github.com/mdhirsch13/claude-customer-food-app/pull/14), one commit each, and each [review comment](https://github.com/mdhirsch13/claude-customer-food-app/pull/14#pullrequestreview-6233611968) has a reply naming its commit. `npm run check` passes with 160 tests, 2 of them new. The Playwright re-check passed too: the offline banner is readable again, and focus returns to the screen title when the sheet closes. The PR's author thread will verify next and update the PR body. The Demo pill now scrolls away with the page instead of staying pinned to the top.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>
