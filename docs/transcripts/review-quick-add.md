# Review quick add and cart bar PR

_2026-12-08 00:39 to 2026-12-08 00:52 UTC_

**Maxwell** (quoted by the coordinator):

> Spin up a review on M2 part 3: Home screen.
>
> Going forward, let's spin up a review for each PR once we publish it.

_Coordinator note:_

> Independently review https://github.com/mdhirsch13/claude-customer-food-app/pull/8 (M3 part 2 of 4: cart sheet after each add with 4s auto-dismiss, quick add "+" with D4 defaults, cart bar on browse screens; add-result messages moved into the sheet). Maxwell's standing rule (attached) is a review for every PR. Take-home judged on architecture/readability, mobile UX (test phone + desktop in a browser), accessibility (the auto-dismissing sheet deserves attention: focus, timing, announcements, reduced motion), LLM usage. Check against docs/SPEC.md and Designs/ PNGs. Small semantic demoable commits, PR screenshots/GIFs. Report findings by severity, then ask via a decision card whether to comment and push fixes (his usual: comment, then one commit per fix, all severities). You own the fixes; the build session verifies and retakes media. Fetch before fixing, and list any screenshots your fixes make stale.

_Message from another session:_

> Review quick add and cart bar PR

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
/channel_private/project-workflow.md  (5568 bytes, updated 2026-12-08T00:39:42.800896+00:00)
  How Maxwell wants the food app built, where files live, and architecture choices
/channel_private/windows-setup-notes.md  (814 bytes, updated 2026-12-07T22:10:48.258833+00:00)
  Windows/OneDrive risks … [59 more chars]
```

</details>

_Checklist:_

```
Reviewing PR 8: cart sheet, quick add, cart bar

✱ Read the PR, spec and designs
○ Run the app on phone and desktop sizes
○ Check accessibility of the auto-dismissing sheet
○ Report findings by severity
```

<details><summary>result</summary>

```
Status updated.
```

</details>

`Bash`

```
cd /home/user && ls; git clone -q https://github.com/mdhirsch13/claude-customer-food-app repo 2>&1 | tail -2; cd repo && gh api repos/mdhirsch13/claude-customer-food-app/pulls/8 --jq '.title,.head.ref,.base.ref,.body'
```

<details><summary>result</summary>

```
claude-customer-food-app
M3 part 2: quick add, cart sheet and cart bar
feature/m3-2-quick-add-sheet
main
<!-- claude-projects-attribution: {"github_login":"mdhirsch13"} -->
_Requested by **Maxwell** · [project thread]([project thread link])_

## M3 · Part 2 of 4: Quick add, cart sheet and cart bar

Ad … [5141 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && git fetch -q origin feature/m3-2-quick-add-sheet main && git checkout -q -b review FETCH_HEAD 2>/dev/null || git checkout -q FETCH_HEAD; git log --oneline origin/main..origin/feature/m3-2-quick-add-sheet; git diff --stat origin/main...origin/feature/m3-2-quick-add-sheet; ls Designs docs
```

<details><summary>result</summary>

```
29ef724 feat(web): pin a cart bar to browse screens
4589a5c feat(web): quick add dishes from their cards (D4)
080768c feat(web): slide up a cart sheet after each add
 README.md                                          |   4 +-
 apps/web/src/api/catalog.ts                        |  12 ++-
 apps/web/src/app/AppShell.tsx                      |   4 +
 apps/web/src/app/router.tsx … [1420 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && git diff origin/main...origin/feature/m3-2-quick-add-sheet -- apps/web/src ':!*.test.*' ':!*fixtures*'
```

<details><summary>result</summary>

```
diff --git a/apps/web/src/api/catalog.ts b/apps/web/src/api/catalog.ts
index dd3ba6d..4fdb9c5 100644
--- a/apps/web/src/api/catalog.ts
+++ b/apps/web/src/api/catalog.ts
@@ -10,7 +10,7 @@ import {
   type RestaurantFilters,
 } from '@food/shared';
 import { earliestOpening } from '../lib/opening';
-import { keepPreviousData, useQuery } from '@tanstack/react-query';
+import { keepPreviousData, query … [26432 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && grep -n -i -E "sheet|cart bar|quick add|D4|reduced" docs/SPEC.md | head -50; node -v; cat apps/web/src/features/cart/useAddToCart.tsx | sed -n 60,140p; grep -n "dispatch" -A15 apps/web/src/features/cart/useCart.ts* | head -40
```

<details><summary>result</summary>

```
44:| D4 | **Quick add "+" adds the dish with its defaults.** | 2026-12-07 | Default size, quantity 1, and any options selected by default (see D8), then the cart bottom-sheet animation plays. Tapping the card body opens details. If a dish has no valid default (required choice with no default), "+" opens details instead. |
48:| D8 | **Dishes can have add-on options.** | 2026-12-07 | Option groups p … [7830 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && grep -n "case 'add'" -A25 apps/web/src/features/cart/cart.ts; grep -n "addOutcome" -A15 apps/web/src/features/cart/cart.ts | head -30; grep -n "duration\|reduce" apps/web/src/styles/*.css apps/web/src/**/tokens.css 2>/dev/null | head; grep -rn "badge" apps/web/src --include=*.tsx | head -5
```

<details><summary>result</summary>

```
60:    case 'add': {
61-      const base = cart.restaurant?.id === action.restaurant.id ? cart : EMPTY_CART;
62-      const optionIds = [...action.line.optionIds].sort((a, b) => a - b);
63-      const key = lineKey(action.line.dishId, action.line.sizeId, optionIds);
64-      const existing = base.lines.find((l) => l.key === key);
65-      if (existing) {
66-        return {
67-          ...base,
6 … [2418 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && npm ci --silent 2>&1 | tail -3; npm run check 2>&1 | tail -15; cat package.json | grep -A10 '"scripts"'
```

<details><summary>result</summary>

```
> vitest run


 RUN  v5.1.2 /home/user/repo/apps/web


 Test Files  14 passed (14)
      Tests  47 passed (47)
   Start at  00:41:15
   Duration  3.26s (environment 54%, tests 15%, setup 12%, import 10%, transform 8%)

Environment  jsdom was created 14 times · 4.39s total, 54% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false … [738 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && (npm run dev > /tmp/dev.log 2>&1 &) ; sleep 12; tail -5 /tmp/dev.log; curl -s localhost:5173/api/restaurants | head -c 400; echo; curl -s "localhost:5173/api/dishes/popular?limit=8" | head -c 300
```

<details><summary>result</summary>

```
[web] 
[web]   ➜  Local:   http://localhost:5173/
[web]   ➜  Network: use --host to expose
[api] Seeded a fresh database at /home/user/repo/apps/server/data/food.db
[api] API listening on http://localhost:3001
{"restaurants":[{"id":"the-golden-coop","name":"The Golden Coop","image":{"url":null,"alt":"Inside The Golden Coop"},"cuisines":["Sandwich","Chicken","Drinks"],"rating":4.9,"ratingCount":150 … [269 more chars]
```

</details>

`Bash`

```
mkdir -p /home/user/scripts && cat > /home/user/scripts/a.js <<'EOF'
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  const p = await ctx.newPage();
  const B='http://localhost:5173';
  const state = async (tag) => {
    const sheet = await p.locator('section[aria-label="Cart"]').count();
    const bar = await p.getByRole('link',{name:/items? ·/}).count();
    const cart = await p.evaluate(()=>Object.entries(localStorage).map(([k,v])=>k+':'+v.slice(0,300)).join('\n'));
    c … [1820 more chars]
```

<details><summary>result</summary>

```
Exit code 1
[A back after 5s] sheet=1 bar=0 url=http://localhost:5173/restaurants/pansi-restaurant
   food.cart:{"version":1,"restaurant":{"id":"pansi-restaurant","name":"Pansi Restaurant"},"lines":[{"dishId":"pansi-restaurant--margherita-pizza","sizeId":14,"optionIds":[73],"quantity":1,"snapshot":{"name":"Margherita","imageUrl":null,"sizeLabel":"14″","optionNames":["Classic"],"unitPriceCents":189 … [1287 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && grep -rn "DishGrid\|DishCard" apps/web/src --include=*.tsx | grep -v "^apps/web/src/features/catalog/DishCard" ; grep -n "path\|Route" apps/web/src/features/results/ResultsScreen.tsx | head
```

<details><summary>result</summary>

```
apps/web/src/features/search/SearchSuggestions.tsx:6:import { dishPriceLabel } from '../catalog/DishCard';
apps/web/src/features/restaurant/RestaurantScreen.tsx:9:import { DishGrid } from '../catalog/DishCard';
apps/web/src/features/restaurant/RestaurantScreen.tsx:105:              <DishGrid
apps/web/src/features/results/ResultsScreen.tsx:21:import { DishGrid } from '../catalog/DishCard';
apps/web … [320 more chars]
```

</details>

`Bash`

```
cat > /home/user/scripts/b.js <<'EOF'
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  const p = await ctx.newPage();
  const B='http://localhost:5173';
  const state = async (tag) => {
    const sheet = await p.locator('section[aria-label="Cart"]').count();
    const bar = await p.getByRole('link',{name:/items? ·/}).count();
    const cart = await p.evaluate(()=>{const c=JSON.parse(localStorage['food.cart']||'null'); return c? c.restaurant?.name+' | '+c.lines.map(l=>l.snaps … [1684 more chars]
```

<details><summary>result</summary>

```
buttons 15
🍔 / Smokin' Burger /  / Rose Garden Restaurant /  / $12.99
🍔 / Rockin' Burger /  / Burger Bistro /  / $13.49
🍔 / Mushroom Swiss Burger /  / Kaji Firm Kitchen /  / $14.99
🍔 / Rockin' Burger /  / Kabab Restaurant /  / $13.49
🍔 / Spicy Jalapeño Burger /  / American Spicy Burger Shop /  / $10.99
🍔 / Spicy Jalapeño Burger /  / Burger Bistro /  / $11.99
🍔 / Classic Cheeseburger /  / Rose Gard … [589 more chars]
```

</details>

`Bash`

```
cat > /home/user/scripts/c.js <<'EOF'
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  const p = await ctx.newPage();
  const B='http://localhost:5173';
  const state = async (tag) => {
    const sheet = await p.locator('section[aria-label="Cart"]').innerText().catch(()=>'-');
    const bar = await p.getByRole('link',{name:/items? ·/}).count();
    console.log(`[${tag}] bar=${bar} url=${p.url().replace(B,'')} sheet=${JSON.stringify(sheet)}`);
  };
  await p.goto(B+'/restaura … [1169 more chars]
```

<details><summary>result</summary>

```
[added, settled] bar=1 url=/restaurants/pansi-restaurant sheet="-"
[failed] bar=0 url=/restaurants/pansi-restaurant sheet="🍕\n\nCouldn't add\nPepperoni\n\nCouldn't add Pepperoni. Check your connection and try again.\n\nView cart"
[home via client nav, 10s later] bar=0 url=/ sheet="🍕\n\nCouldn't add\nPepperoni\n\nCouldn't add Pepperoni. Check your connection and try again.\n\nView cart"
tabs from + … [12 more chars]
```

</details>

_Checklist:_

```
Reviewing PR 8: cart sheet, quick add, cart bar

✓ Read the PR, spec and designs
✓ Run the app on phone and desktop sizes
✓ Check accessibility of the auto-dismissing sheet
✓ Report findings by severity
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude → Maxwell:**

> I reviewed [PR 8](https://github.com/mdhirsch13/claude-customer-food-app/pull/8) and found 6 issues: 1 high, 3 medium and 2 low. `npm run check` passes (47 web tests). I reproduced each bug with Playwright on an iPhone 13 viewport against the dev server.
>
> **High**
> 1. **The sheet gets stuck after you tap View cart in it.** Touching or focusing the sheet pauses its timer. Opening the cart removes the sheet before that pause is released, so the timer never restarts. When you go back, the old "Added Margherita" sheet is still there 11 seconds later and the cart bar stays hidden until you close it. This is the spec's happy path (§6: cart sheet → View cart). The cause is in `CartSheet.tsx`.
>
> **Medium**
> 2. **Two quick adds at once skip the "Start a new order?" prompt (D1).** Each "+" checks the cart as it was when you tapped, not after the dish loads. With an empty cart and a slow network, I tapped Smokin' Burger (Rose Garden) and then Rockin' Burger (Burger Bistro) on Results. No prompt appeared and the cart ended up with only the Burger Bistro item, so the first add was silently lost. The cause is in `useQuickAdd.ts`.
> 3. **A failed add follows you to other screens.** "Couldn't add Pepperoni" was still showing on Home, and the cart bar stayed hidden behind it. Closing the sheet on every screen change would fix it.
> 4. **Closing the sheet loses keyboard focus.** After Close or Escape, focus lands on the page body, so keyboard users start again from the top. Spec §570 asks for focus to go back to the control that opened it, here the "+" or the Add to cart button.
>
> **Low**
> 5. **The PR differs from the spec in a few places and doesn't record why.** The sheet stays 4s where the spec says 3s. You can't swipe it down. On desktop it's a centered card, not a drawer. It also doesn't trap focus, though §570 says sheets should. Each choice is reasonable, but each one needs a row in the decision log.
> 6. **Hitting the limit twice in a row is only announced once.** The status message is word for word the same the second time, so screen readers skip it.
>
> The sheet's timing, hover and focus hold, and announcements are otherwise solid. Reduced motion turns the animations off, and the sheet is reachable with Tab before it hides. None of these fixes changes how the screens look, so none of the PR's screenshots or the GIF go out of date.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

**Claude asks Maxwell (decision card):** Post these findings on PR 8 and push fixes?

> - Comment, then fix all 6: I post one review comment per finding, then push one commit per fix to the PR branch after fetching it.
> - Comment and fix high + medium: I post all 6 comments but only push fixes for findings 1 to 4.
> - Comment only: I post the 6 findings as review comments and push no code.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","note":"Card posted in this thread. Keep working; end the turn with post_message or no_reply_needed as usual. The choice reaches you later as a wake. If the person answers in words instead of tapping, or the question stops mattering, close the card with close_decision (message_id below), naming the option you took."}
```

</details>

<details><summary>result</summary>

```
Acknowledged — no reply sent.
```

</details>

**Maxwell:**

> Chose "Comment, then fix all 6" on the decision card asking "Post these findings on PR 8 and push fixes?"

**Claude → Maxwell:**

> Posting the 6 review comments on PR 8 now, then I'll push one fix commit per finding to the PR branch.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

_Checklist:_

```
Fixing PR 8 review findings

✱ Post 6 review comments
○ Fix: sheet stuck after View cart
○ Fix: quick add race skips D1
○ Fix: failed sheet follows to other screens
○ Fix: focus lost on close
○ Fix: log spec deviations
○ Fix: repeated limit message announced
○ Run checks and push
```

<details><summary>result</summary>

```
Status updated.
```

</details>

`Bash`

```
cd /home/user/repo && git fetch -q origin feature/m3-2-quick-add-sheet && git log --oneline -1 FETCH_HEAD && git checkout -q -B feature/m3-2-quick-add-sheet FETCH_HEAD && for f in apps/web/src/features/cart/CartSheet.tsx apps/web/src/features/cart/useQuickAdd.ts apps/web/src/features/cart/cartFeedback.ts; do echo "== $f"; grep -n "onPointerEnter\|const \[heldId\|add(cartAddAction\|const { add, confirmDialog }\|export function showCartFeedback\|onClick={() => dismissCartFeedback\|export const SHEET_MS\|role=\"status\"" $f; done
```

<details><summary>result</summary>

```
29ef724 feat(web): pin a cart bar to browse screens
== apps/web/src/features/cart/CartSheet.tsx
13:export const SHEET_MS = 4000;
28:  const [heldId, setHeldId] = useState<number | null>(null);
45:      <p className="visually-hidden" role="status">
56:          onPointerEnter={() => setHeldId(feedback.id)}
90:              onClick={() => dismissCartFeedback(feedback.id)}
== apps/web/src/features/ca … [235 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && F=$'\n\n---\n_Generated by [Claude Code]([claude.ai link])_' && python3 - "$F" > /tmp/review.json <<'EOF'
import json,sys
F=sys.argv[1]
c=[
("apps/web/src/features/cart/CartSheet.tsx",56,"**High: the sheet gets stuck after View cart.** Tapping or focusing the sheet sets `heldId`, and tapping **View cart** navigates to `/cart`, which unmounts the section before `pointerleave`/`blur` fire. `held` stays true, the timer never restarts, and the feedback is never cleared. Back on the restaurant screen the old \"Added Margherita\" sheet is still up 11s later and the cart b … [2664 more chars]
```

<details><summary>result</summary>

```
https://github.com/mdhirsch13/claude-customer-food-app/pull/8#pullrequestreview-6232232842
```

</details>

`Bash`

```
cd /home/user/repo && cat apps/web/src/lib/useLocalStorage.ts* 2>/dev/null || grep -rln "export function useLocalStorage" apps/web/src | xargs cat; sed -n 1,30p apps/web/src/features/cart/useAddToCart.tsx; ls apps/web/src/features/cart/
```

<details><summary>result</summary>

```
import { useCallback, useMemo, useSyncExternalStore } from 'react';

/**
 * Client state persisted to localStorage (SPEC §7), shared by every component
 * using the same key and kept in sync across tabs.
 */
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEv … [3232 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && cat apps/web/src/features/cart/useQuickAdd.test.tsx apps/web/src/features/cart/CartSheet.test.tsx; grep -n "export" apps/web/src/test/fixtures.ts apps/web/src/test/*.ts* | head -30
```

<details><summary>result</summary>

```
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { pizza } from '../../test/fixtures';
import { DishGrid } from '../catalog/DishCard';
i … [4492 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && sed -n 36,60p docs/SPEC.md | cut -c1-250; grep -n "tabIndex\|mainRef" apps/web/src/app/AppShell.tsx; sed -n 565,605p docs/SPEC.md | cut -c1-200; git log --oneline -8 origin/main -- docs/SPEC.md
```

<details><summary>result</summary>

```
### Decision log

| # | Decision | Decided | Detail |
|---|----------|---------|--------|
| D1 | **Second restaurant: ask first, then clear the cart.** | 2026-12-07 | One restaurant per cart. Adding from another restaurant opens a confirm dialog: "Start a new order? Your cart has items from *Rose Garden*. Adding this will clear them." **S
| D2 | **Use the deeper brand orange for text and text-bear … [6956 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && python3 - <<'EOF'
p='apps/web/src/features/cart/CartSheet.tsx'
s=open(p).read()
s=s.replace("import { useEffect, useState } from 'react';","import { useCallback, useEffect, useState } from 'react';")
s=s.replace("""  const [heldId, setHeldId] = useState<number | null>(null);
""","""  const [heldId, setHeldId] = useState<number | null>(null);
  // Leaving the screen (e.g. View cart) unmounts the sheet before pointerleave
  // or blur can fire, so release the hold on unmount too.
  const releaseHoldOnUnmount = useCallback(() => () => setHeldId(null), []);
""")
s=s.replace(" … [1415 more chars]
```

<details><summary>result</summary>

```
Test Files  1 passed (1)
      Tests  3 passed (3)
   Start at  00:46:12
   Duration  610ms (environment 51%, tests 15%, import 12%, setup 11%, transform 10%, worker 1%)

      Tests  2 passed (2)
```

</details>

`Bash`

```
cd /home/user/repo/apps/web && git stash push -q src/features/cart/CartSheet.tsx && npx vitest run src/features/cart/CartSheet.test.tsx 2>&1 | grep -E "Tests |FAIL" ; git stash pop -q && git status --short
```

<details><summary>result</summary>

```
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  src/features/cart/CartSheet.test.tsx > CartSheet > still goes away after View cart, once the cart screen is open
      Tests  1 failed | 2 passed (3)
 M src/features/cart/CartSheet.test.tsx
 M src/features/cart/CartSheet.tsx
```

</details>

**Claude:** Test fails without the fix and passes with it. Run lint/typecheck, then commit.

`Bash`

```
cd /home/user/repo && npx eslint apps/web/src/features/cart && npx prettier --check apps/web/src/features/cart docs >/dev/null && npm run typecheck -w @food/web 2>&1 | tail -2 && git add -A apps/web && git commit -q -m "fix(web): let the cart sheet go away after View cart

Opening the cart unmounted the sheet before pointerleave or blur fired, so
the hold stayed on and the sheet came back, stuck, on the previous screen,
hiding the cart bar. The hold is now released when the sheet unmounts.

Try it: quick add a dish, tap View cart in the sheet, wait 4s, go back.

Co-Authored-By: Claude Opus 5.5 … [121 more chars]
```

<details><summary>result</summary>

```
> tsc -p .

376622d fix(web): let the cart sheet go away after View cart
```

</details>

**Claude:** Now fix 2: the quick-add race.

`Bash`

```
cd /home/user/repo && python3 - <<'EOF'
p='apps/web/src/features/cart/useAddToCart.tsx'
s=open(p).read()
s=s.replace("import { useRef, useState } from 'react';","import { useLayoutEffect, useRef, useState } from 'react';")
s=s.replace("""  const keepButtonRef = useRef<HTMLButtonElement>(null);
""","""  const keepButtonRef = useRef<HTMLButtonElement>(null);
  // The cart as of now, not as of the render that made `add`: quick add awaits
  // a fetch first, and another add may have landed meanwhile (D1).
  const cartRef = useRef(cart);
  useLayoutEffect(() => {
    cartRef.current = cart;
  });
" … [712 more chars]
```

<details><summary>result</summary>

```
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

export const pizza: … [244 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && python3 - <<'EOF'
p='apps/web/src/features/cart/useQuickAdd.test.tsx'
s=open(p).read()
s=s.replace("""function renderGrid(dish = pizza) {""","""function renderGrid(...dishes: (typeof pizza)[]) {
  if (dishes.length === 0) dishes = [pizza];""")
s=s.replace("<DishGrid dishes={[dish]} />","<DishGrid dishes={dishes} />")
s=s.rstrip()[:-3]+"""
  it('asks before a second restaurant even when both adds are loading (D1)', async () => {
    const burger = {
      ...pizza,
      id: 'b',
      name: 'Burger',
      restaurant: { ...pizza.restaurant, id: 's', name: 'S' },
    }; … [1088 more chars]
```

<details><summary>result</summary>

```
3:import { afterEach } from 'vitest';
5:afterEach(() => {
7:  localStorage.clear();
      Tests  3 passed (3)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  src/features/cart/useQuickAdd.test.tsx > quick add > asks before a second restaurant even when both adds are loading (D1)
      Tests  1 failed | 2 passed (3)
```

</details>

`Bash`

```
cd /home/user/repo && npx eslint apps/web/src/features/cart && npx prettier --check apps/web/src/features/cart >/dev/null && npm run typecheck -w @food/web 2>&1 | grep -i error; npx vitest run --root apps/web src/features 2>&1 | grep "Tests " ; git add -A apps/web && git commit -q -m "fix(web): ask before a second restaurant when quick adds overlap (D1)

Quick add checked the cart as it was when \"+\" was tapped, then awaited the
dish. Two taps on dishes from different restaurants both saw an empty cart,
so the second silently replaced the first. Adds now read the current cart.

Try it: with a … [271 more chars]
```

<details><summary>result</summary>

```
Tests  37 passed (37)
21ea037 fix(web): ask before a second restaurant when quick adds overlap (D1)
```

</details>

`Bash`

```
cd /home/user/repo && python3 - <<'EOF'
p='apps/web/src/features/cart/cartFeedback.ts'
s=open(p).read()
s=s.replace("""function subscribe(""","""/** Hides whatever the sheet shows, e.g. when the customer moves to another screen. */
export function clearCartFeedback() {
  if (current === null) return;
  current = null;
  notify();
}

function subscribe(""")
open(p,'w').write(s)
p='apps/web/src/features/cart/CartSheet.tsx'
s=open(p).read()
s=s.replace("import { dismissCartFeedback, useCartFeedback } from './cartFeedback';","import { clearCartFeedback, dismissCartFeedback, useCartFeedback } from … [1633 more chars]
```

<details><summary>result</summary>

```
Tests  38 passed (38)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  src/features/cart/CartSheet.test.tsx > CartSheet > closes when the customer moves to another screen, even after a failure
      Tests  1 failed | 3 passed (4)
```

</details>

`Bash`

```
cd /home/user/repo && git add -A apps/web && git commit -q -m "fix(web): close the cart sheet when the screen changes

A failed add stays until it's closed, and the feedback store is global, so
\"Couldn't add\" followed the customer to the next screen and hid its cart
bar. Any route change now closes the sheet.

Try it: make a quick add fail (go offline), then open another screen.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && git log --oneline -1; sed -n 22,75p apps/web/src/features/cart/CartSheet.tsx
```

<details><summary>result</summary>

```
957b509 fix(web): close the cart sheet when the screen changes
 */
export function CartSheet() {
  const feedback = useCartFeedback();
  const { cart } = useCart();
  const { pathname } = useLocation();
  // Which sheet the pointer or focus is on; a new add starts unheld.
  const [heldId, setHeldId] = useState<number | null>(null);
  // Leaving the screen (e.g. View cart) unmounts the sheet before … [1804 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && sed -n 8,50p apps/web/src/app/AppShell.tsx
```

<details><summary>result</summary>

```
/** True when focus already sits inside the screen, e.g. Search autofocusing its input. */
function screenHasFocus(main: HTMLElement): boolean {
  const focused = document.activeElement;
  return !!focused && focused !== document.body && main.contains(focused);
}

function focusHeading(main: HTMLElement): boolean {
  const heading = main.querySelector<HTMLElement>('h1');
  if (!heading) return fal … [1312 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && python3 - <<'EOF'
p='apps/web/src/features/cart/CartSheet.tsx'
s=open(p).read()
s=s.replace("import { useCallback, useEffect, useState } from 'react';","import { useCallback, useEffect, useRef, useState } from 'react';")
s=s.replace("""  const count = itemCount(cart);

  const id = feedback?.id;""","""  const count = itemCount(cart);

  const id = feedback?.id;
  // The sheet doesn't take focus, so whatever has it when the sheet opens
  // (the "+" or Add to cart button) is where focus goes back on close (SPEC §9).
  const returnFocusRef = useRef<HTMLElement | null>(null) … [2295 more chars]
```

<details><summary>result</summary>

```
Tests  39 passed (39)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  src/features/cart/CartSheet.test.tsx > CartSheet > gives focus back to the button that added when it closes
      Tests  1 failed | 4 passed (5)
```

</details>

`Bash`

```
cd /home/user/repo && git add -A apps/web && git commit -q -m "fix(web): give focus back when the cart sheet closes

Close and Escape removed the sheet with focus inside it, so keyboard users
landed on <body> and started again from the top. Focus now returns to the
button that added (SPEC §9), or to the screen's heading if that's gone.

Try it: Tab to \"+\", press Enter, Tab into the sheet, press Escape.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && git log --oneline -1
```

<details><summary>result</summary>

```
a7882a0 fix(web): give focus back when the cart sheet closes
```

</details>

`Bash`

```
cd /home/user/repo && python3 - <<'EOF'
p='apps/web/src/features/cart/CartSheet.tsx'
s=open(p).read()
old="""      {/* Mounted all the time, so screen readers announce each new message. */}
      <p className="visually-hidden" role="status">
        {feedback && feedback.status !== 'failed' ? feedback.message : ''}
      </p>
      <p className="visually-hidden" role="alert">
        {feedback?.status === 'failed' ? feedback.message : ''}
      </p>"""
new="""      {/* Mounted all the time, so screen readers announce each new message. */}
      <p className="visually-hidden" role="status"> … [2003 more chars]
```

<details><summary>result</summary>

```
Tests  40 passed (40)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  src/features/cart/CartSheet.test.tsx > CartSheet > announces the same message again when it repeats
      Tests  1 failed | 5 passed (6)
 apps/web/src/features/cart/CartSheet.test.tsx | 14 ++++++++++++++
 apps/web/src/features/cart/CartSheet.tsx      | 20 +++++++++++++++++---
 2 files changed, 31 insertions(+), 3 deletions(-)
```

</details>

`Bash`

```
cd /home/user/repo && git add -A apps/web && git commit -q -m "fix(web): announce a repeated cart message again

At the quantity limit, each extra add produced word-for-word the same
message, so the live region didn't change and screen readers stayed silent.
Every other add now ends with a no-break space, which they don't read.

Try it with a screen reader: add one dish past its limit twice.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && git log --oneline -1
```

<details><summary>result</summary>

```
ef08a1d fix(web): announce a repeated cart message again
```

</details>

`Bash`

```
cd /home/user/repo && grep -n "auto-collapses\|drawer variant\|Dialogs and sheets trap focus\|after 3s or on swipe" docs/SPEC.md | cut -c1-80; grep -n "^> \*\*2026" docs/SPEC.md | cut -c1-120
```

<details><summary>result</summary>

```
58:| No cart screen is designed. The design only notes "bottom sheet (cart) expa
570:- **Focus:** visible focus ring (2px, 3:1 contrast, `:focus-visible` only) o
589:Everything is built mobile-first with CSS grid and `min-width` media queries
601:| Add to cart (annotated "bottom sheet expands bottom to top, with easing") 
358:> **2026-12-07:** the types below were updated to match the contract as … [44 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && python3 - <<'EOF'
p='docs/SPEC.md'
s=open(p).read()
def rep(old,new):
    global s
    assert s.count(old)==1, old
    s=s.replace(old,new)
rep("then auto-collapses into the cart bar after 3s or on swipe down |","then auto-collapses into the cart bar after 4s (not while the pointer or focus is on it), or on Close or Escape |")
rep("Dialogs and sheets trap focus, close on Escape, and return focus to the trigger.","Dialogs and sheets trap focus, close on Escape, and return focus to the trigger. The cart sheet is the exception: it is a non-modal confirmation that doesn't tak … [1538 more chars]
```

<details><summary>result</summary>

```
Checking formatting...
All matched files use Prettier code style!
 docs/SPEC.md | 8 +++++---
 1 file changed, 5 insertions(+), 3 deletions(-)
2caaa26 docs(spec): record how the cart sheet was built
ef08a1d fix(web): announce a repeated cart message again
a7882a0 fix(web): give focus back when the cart sheet closes
957b509 fix(web): close the cart sheet when the screen changes
21ea037 fix(web): ask … [169 more chars]
```

</details>

**Maxwell** (quoted by the coordinator):

> Removing an item shows an update of "Added to cart" with 0 items for 0 dollars. Check for why this may happen. Let's not show "Added to cart" when an item is removed.
>
> This may have happened because I increased the number of orders of this particular item and then hit remove (the garbage can) to remove the entry (and then hit the back arrow to go to the previous page).

_Coordinator note:_

> Maxwell reported a related bug in the build thread (attached): after raising a quantity, removing the line in the cart, then going back, a stale "Added to cart · 0 items · $0" sheet shows. Likely tied to your high finding (stuck sheet after View cart). Please make sure your fixes cover it, and that removing never shows "Added to cart". The build thread will verify.

`Bash`

```
cd /home/user/repo && npm run check 2>&1 | grep -E "Tests |error|warn|Code style" ; cd /home/user && NODE_PATH=$(npm root -g) timeout 80 node scripts/a.js 2>&1 | grep -E "^\[|focus"; NODE_PATH=$(npm root -g) node scripts/b.js 2>&1 | grep -E "^\[|dialog"; NODE_PATH=$(npm root -g) node scripts/c.js
```

<details><summary>result</summary>

```
Tests  6 passed (6)
      Tests  31 passed (31)
      Tests  52 passed (52)
[A back after 5s] sheet=0 bar=1 url=http://localhost:5173/restaurants/pansi-restaurant
[A +6s more] sheet=0 bar=1 url=http://localhost:5173/restaurants/pansi-restaurant
[after close] sheet=0 bar=1 url=http://localhost:5173/restaurants/pansi-restaurant
[B race] sheet=1 bar=0 url=/results?q=burger cart=Rose Garden Restaurant … [429 more chars]
```

</details>

_Checklist:_

```
Fixing PR 8 review findings

✓ Post 6 review comments
✓ Fix: sheet stuck after View cart
✓ Fix: quick add race skips D1
✓ Fix: failed sheet follows to other screens
✓ Fix: focus lost on close
✓ Fix: log spec deviations
✓ Fix: repeated limit message announced
✱ Check the "Added to cart · 0 items" sheet after removing
○ Run checks and push
```

<details><summary>result</summary>

```
Status updated.
```

</details>

`Read`

```
/mnt/user-data/uploads/171b2477-image.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Bash`

```
cat > /home/user/scripts/d.js <<'EOF'
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  const B='http://localhost:5173';
  await p.goto(B+'/restaurants/pansi-restaurant'); await p.waitForLoadState('networkidle');
  await p.getByRole('button',{name:/^Add Margherita/}).first().click();
  await p.locator('section[aria-label="Cart"]').getByRole('link',{name:'View cart'}).click();
  await p.waitForURL('**/cart');
  await p.getByRole('button',{name:/Increase/}).firs … [690 more chars]
```

<details><summary>result</summary>

```
sheet after back: "none" status: ["","","",""]
sheet after back: "🍕\n\nAdded to cart\nMargherita\n\n0 items · $0.00" status: ["","","","Added Margherita to cart. 1 item, $18.99"]
```

</details>

`Bash`

```
cd /home/user/repo && git fetch -q origin feature/m3-2-quick-add-sheet && git log --oneline HEAD..FETCH_HEAD; git push -q origin feature/m3-2-quick-add-sheet 2>&1 | tail -2; git log --oneline -1 origin/feature/m3-2-quick-add-sheet
```

<details><summary>result</summary>

```
2caaa26 docs(spec): record how the cart sheet was built
```

</details>

_Checklist:_

```
Fixing PR 8 review findings

✓ Post 6 review comments
✓ Fix: sheet stuck after View cart
✓ Fix: quick add race skips D1
✓ Fix: failed sheet follows to other screens
✓ Fix: focus lost on close
✓ Fix: log spec deviations
✓ Fix: repeated limit message announced
✓ Check the "Added to cart · 0 items" sheet after removing
✓ Run checks and push
```

<details><summary>result</summary>

```
Status updated.
```

</details>

`message_thread`

```
{
 "text": "The 6 review fixes for PR 8 are on feature/m3-2-quick-add-sheet: 376622d, 21ea037, 957b509, a7882a0, ef08a1d and 2caaa26 (head 2caaa26). npm run check passes with 52 web tests. These also fix Maxwell's \"Added to cart · 0 items\" report. I reproduced it on 29ef724 (add, View cart, increase, remove, Back), and on the new head no sheet appears after Back. Please verify and update the PR body: 5 more tests, and the sheet now closes on any screen change and returns focus on close. None of the existing screenshots or the GIF should be out of date.",
 "thread_id": "cmsg_… … [32 more chars]
```

<details><summary>result</summary>

```
{"thread_id":"cmsg_…","session_id":"cse_…","message_ids":[],"status":"delivered — received by the thread session, not yet acted on"}
```

</details>

**Claude → Maxwell:**

> I pushed all 6 fixes to [PR 8](https://github.com/mdhirsch13/claude-customer-food-app/pull/8), one commit each, and posted the [review comments](https://github.com/mdhirsch13/claude-customer-food-app/pull/8#pullrequestreview-6232232842). `npm run check` passes, now with 52 web tests (5 new ones for these fixes).
>
> The "Added to cart · 0 items · $0.00" sheet you saw had the same cause as the high finding. Opening the cart left the old sheet stuck, so it came back when you pressed Back and showed the now-empty cart. I reproduced your exact steps on the old code. On the new code no sheet appears after Back, because the sheet now closes whenever you change screens. Removing an item never shows "Added to cart" now.
>
> None of the PR's screenshots or the GIF are out of date. The build thread will verify the fixes and update the PR description.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

<details><summary>result</summary>

```
Acknowledged — no reply sent.
```

</details>
