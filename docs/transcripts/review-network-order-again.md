# Review network scenarios and Order again PR

_2026-12-08 03:16 to 2026-12-08 03:24 UTC_

**Maxwell** (quoted by the coordinator):

> Spin up a review on M2 part 3: Home screen.
>
> Going forward, let's spin up a review for each PR once we publish it.

**Maxwell** (quoted by the coordinator):

> Add replies to the comments telling which commit addressed the issue (and continue this pattern going forward).

_Coordinator note:_

> Do an independent code review of PR 15 in mdhirsch13/claude-customer-food-app (M4 part 5, last of M4: Demo Mode scenarios offline, order timeout with "Check again" that finds the order without duplicating it, restaurant cancels after 30s; plus Order again on finished orders refilling the cart). Maxwell asked for an independent review of every PR once published, and wants every fix replied to under its review comment naming the fixing commit (both attached). Follow the pattern of earlier review threads: check against docs/SPEC.md and Designs/ PNGs, phone sizes (320px, iPhone) and desktop, accessibility, correctness (idempotency on Check again, Order again with sold-out/changed items or a different restaurant in cart), and platform risks. Report findings by severity (high/medium/small) briefly, then post a decision card asking whether to post the findings as PR comments and push fixes. If approved, push one small fix commit per finding on the PR branch and reply under each comment with its commit (the PR-author thread won't fix them; it verifies after your push). Stack: npm workspaces, React19+Vite, Hono+better-sqlite3, zod shared package, TanStack Query, CSS Modules.

_Message from another session:_

> Review network scenarios and Order again PR

_Checklist:_

```
Review PR 15 (network scenarios + Order again)

✱ Read the PR, spec and designs
○ Review correctness, layout, accessibility
○ Report findings and ask about posting/fixing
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
/channel_private/project-workflow.md  (8039 bytes, updated 2026-12-08T03:16:00.590030+00:00)
  How Maxwell wants the food app built, where files live, and architecture choices
/channel_private/windows-setup-notes.md  (814 bytes, updated 2026-12-07T22:10:48.258833+00:00)
  Windows/OneDrive risks … [59 more chars]
```

</details>

`Bash`

```
cd /home/user && ls; gh api repos/mdhirsch13/claude-customer-food-app/pulls/15 --jq '{title,head:.head.ref,base:.base.ref,body,state}'
```

<details><summary>result</summary>

```
claude-customer-food-app
{"base":"main","body":"## M4 part 5: the network scenarios, a restaurant cancelling, and Order again\n\nThis finishes M4. Demo Mode now covers every scenario in SPEC §8.1. Three of them were left for this PR:\n\n- **Offline** (played out by the app itself): every request fails before it is sent, and the offline banner shows. Screens you've already loaded still show. Place … [4830 more chars]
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
[updated: 2026-12-08T03:16:00.590030+00:00] [version: b0c5055f25a6] (pass as if_version on your next memory_write to this path)
---
name: Project workflow and setup
description: How Maxwell wants the food app built, where files live, and architecture choices
---
- Take-home: mobile web food-ordering app; reviewers judge LLM usage (transcripts), architecture, phone UX.
- Work in milestones (M1 spec … [7766 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin feature/m4-5-network-cancel-reorder main && git checkout -q -B review FETCH_HEAD 2>&1; git checkout -q origin/feature/m4-5-network-cancel-reorder 2>&1; git log --oneline origin/main..HEAD; git diff --stat origin/main...HEAD
```

<details><summary>result</summary>

```
99b22c8 docs: README and SPEC for the network scenarios, cancel and Order again
12c8a3a feat(web): Order again, and the Restaurant cancels scenario in the panel
ae9f7a7 feat(web): offline and timeout Demo Mode scenarios, with Check again
3a0f364 feat(server): restaurant_cancels Demo Mode scenario
 README.md                                          | 10 +--
 apps/server/src/http/demo.ts … [1483 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git diff origin/main...HEAD -- apps packages | head -1500
```

<details><summary>result</summary>

```
(output truncated: the command printed 40.3KB; only the start was returned, and a saved copy of this result holds only that start. The command's whole output is in the file /root/.claude/projects/-home-user/5f69ffa1-1c8e-4721-b611-5ee3918f26e8/tool-results/b38cjkckd.txt. If the file is gone, run the command again with head, tail or grep, if that is safe.)
diff --git a/apps/server/src/http/demo.ts … [29600 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git diff origin/main...HEAD -- apps/web/src/features/orders/OrderStatusScreen.tsx apps/web/src/features/orders/useOrderAgain.tsx apps/web/src/features/orders/useOrderAgain.module.css apps/web/src/lib/demoMode.ts packages docs; cat apps/web/src/features/cart/usePlaceOrder.ts | sed -n 45,200p
```

<details><summary>result</summary>

```
diff --git a/apps/web/src/features/orders/OrderStatusScreen.tsx b/apps/web/src/features/orders/OrderStatusScreen.tsx
index b6abba7..4b68a2e 100644
--- a/apps/web/src/features/orders/OrderStatusScreen.tsx
+++ b/apps/web/src/features/orders/OrderStatusScreen.tsx
@@ -3,6 +3,7 @@ import { useQuery } from '@tanstack/react-query';
 import { Link, useParams } from 'react-router';
 import { orderQuery } f … [16376 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -rn "networkMode\|retry\|new QueryClient\|onlineManager" apps/web/src --include=*.ts --include=*.tsx | grep -v test | head -20; echo ---; cat apps/web/src/features/cart/useCart.ts* | head -80; echo ---; grep -n "cancel" apps/web/src/features/orders/orderStatusText.ts apps/server/src/services/demoScenarios.ts apps/server/src/http/demo.ts
```

<details><summary>result</summary>

```
apps/web/src/ui/StatusPanel.tsx:42:/** Picks copy for network, not-found and server errors, with a retry button. */
apps/web/src/api/queryClient.ts:5:  return new QueryClient({
apps/web/src/api/queryClient.ts:12:        retry: (failureCount, error) =>
apps/web/src/api/orders.ts:46: * Sends the order. Pass the same key to retry an attempt: the server then
apps/web/src/features/cart/usePlaceOrder.ts … [2445 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && cat apps/web/src/api/queryClient.ts; cat apps/server/src/services/demoScenarios.ts | head -60; sed -n 1,80p apps/server/src/http/demo.ts; sed -n 1,90p apps/web/src/features/cart/PlaceOrder.tsx
```

<details><summary>result</summary>

```
import { QueryClient } from '@tanstack/react-query';
import { ApiRequestError } from './client';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // The catalog barely changes during a session (SPEC §7).
        staleTime: 5 * 60_000,
        // Retry network blips and server errors only. A 404, a 422 or a response that
        // fai … [7845 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -rn "isError\|query.error\|\.error)" apps/web/src --include=*.tsx | grep -v test | head -30
```

<details><summary>result</summary>

```
apps/web/src/features/orders/OrderStatusScreen.tsx:34:          <OrderDetails order={order} reconnecting={query.isError} />
apps/web/src/features/orders/OrderStatusScreen.tsx:35:        ) : query.isError ? (
apps/web/src/features/orders/OrderStatusScreen.tsx:37:            error={query.error}
apps/web/src/features/orders/OrdersScreen.tsx:46:        ) : query.isError ? (
apps/web/src/features/order … [1645 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && node -v && npm ci >/tmp/ci.log 2>&1; tail -3 /tmp/ci.log; cat package.json | grep -A15 '"scripts"'; ls Designs | head -40
```

<details><summary>result</summary>

```
v22.23.5
npm notice Changelog: https://github.com/npm/cli/releases/tag/v12.2.3
npm notice To update run: npm install -g npm@12.2.3
npm notice
  "scripts": {
    "dev": "concurrently -n api,web -c blue,magenta \"npm run dev -w @food/server\" \"npm run dev -w @food/web\"",
    "dev:phone": "concurrently -n api,web -c blue,magenta \"npm run dev -w @food/server\" \"npm run dev -w @food/web -- --host\" … [692 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && (npm run db:reset >/tmp/db.log 2>&1; npm run dev >/tmp/dev.log 2>&1 &) ; sleep 12; tail -5 /tmp/dev.log; grep -n "port\|proxy" apps/web/vite.config.ts | head
```

<details><summary>result</summary>

```
[web]   VITE v8.4.1  ready in 169 ms
[web] 
[web]   ➜  Local:   http://localhost:5173/
[web]   ➜  Network: use --host to expose
[api] API listening on http://localhost:3001
2:import react from '@vitejs/plugin-react';
3:import { defineConfig } from 'vite';
7:export default defineConfig({
10:    port: 5173,
12:    proxy: { '/api': API_URL, '/images': API_URL },
```

</details>

`Bash`

```
mkdir -p /tmp/rv && cat > /tmp/rv/offline.js <<'EOF'
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ ...devices['iPhone 13'] })).newPage();
  await p.goto('http://localhost:5173/');
  await p.getByText('Open Restaurants').first().waitFor();
  await p.waitForTimeout(1000);
  await p.screenshot({ path: '/tmp/rv/home-before.png' });
  await p.getByRole('button', { name: /menu/i }).first().click();
  await p.getByRole('button', { name: /Demo Mode/i }).first().click();
  await p.getByRole('radio', { nam … [277 more chars]
```

<details><summary>result</summary>

```
DELIVER TO
Viome Lab office
, change delivery address
Hey Viome, Good Morning!
Search dishes, restaurants
All Categories
See All
You're offline
Check your connection and try again.
Try again
Open Restaurants
See All
You're offline
Check your connection and try again.
Try again
Shell cwd was reset to /home/user
```

</details>

`Bash`

```
curl -s localhost:3001/api/restaurants?openOnly=true | head -c 400; echo; grep -rn "path:" /home/user/claude-customer-food-app/apps/web/src/app/routes.tsx 2>/dev/null | head -20 || grep -rln "createBrowserRouter" /home/user/claude-customer-food-app/apps/web/src
```

<details><summary>result</summary>

```
{"restaurants":[{"id":"the-golden-coop","name":"The Golden Coop","image":{"url":null,"alt":"Inside The Golden Coop"},"cuisines":["Sandwich","Chicken","Drinks"],"rating":4.9,"ratingCount":1502,"deliveryFeeCents":0,"deliveryMinutes":{"min":20,"max":25},"priceLevel":2,"isOpen":true,"opensAt":null},{"id":"pansi-restaurant","name":"Pansi Restaurant","image":{"url":null,"alt":"Inside Pansi Restaurant"},
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -rn "path: '" apps/web/src --include=*.tsx | grep -v test | head; curl -s localhost:3001/api/restaurants/pansi-restaurant | head -c 600
```

<details><summary>result</summary>

```
apps/web/src/app/router.tsx:22:      { path: '/', handle: browse, element: <HomeScreen /> },
apps/web/src/app/router.tsx:23:      { path: '/search', handle: browse, element: <SearchScreen /> },
apps/web/src/app/router.tsx:24:      { path: '/results', handle: browse, element: <ResultsScreen /> },
apps/web/src/app/router.tsx:25:      { path: '/categories', handle: browse, element: <CategoriesScreen … [1166 more chars]
```

</details>

`Bash`

```
cat > /tmp/rv/flow.js <<'EOF'
const { chromium, devices } = require('playwright');
const dev = process.argv[2] === 'small' ? { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true } : devices['iPhone 13'];
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext(dev);
  const p = await ctx.newPage();
  await p.goto('http://localhost:5173/dishes/pansi-restaurant--margherita-pizza');
  await p.getByRole('button', { name: /Add to cart/i }).first().click();
  await p.waitForTimeout(800);
  await p.goto('http://localhost:5173/cart');
  const place = p.ge … [523 more chars]
```

<details><summary>result</summary>

```
REAL OFFLINE: [ "You're offline. Some info may be out of date." ]
URL after back online: http://localhost:5173/orders/7ded5bea-fd7d-451f-8888-7c933f4d0246
Shell cwd was reset to /home/user
```

</details>

`Read`

```
/tmp/rv/real-offline.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Bash`

```
cat > /tmp/rv/timeout.js <<'EOF'
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  const orders = async () => (await p.evaluate(async () => {
    const id = localStorage.getItem('food.clientId') ?? Object.entries(localStorage).find(([k]) => /client/i.test(k))?.[1];
    const r = await fetch('/api/orders', { headers: { 'X-Client-Id': id.replace(/"/g,'') } }); return (await r.json()).orders?.length; … [1169 more chars]
```

<details><summary>result</summary>

```
orders after timeout 1
after reload+place http://localhost:5173/cart 1
after check again http://localhost:5173/orders/c1a1ba75-1a07-416b-b8b3-995e7be40d26 1
[ 'food.cart', 'food.demo.v1', 'food.clientId.v1' ]
Shell cwd was reset to /home/user
```

</details>

`Read`

```
/tmp/rv/timeout-320.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Bash`

```
cat > /tmp/rv/again.js <<'EOF'
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto('http://localhost:5173/dishes/pansi-restaurant--margherita-pizza');
  await p.getByRole('button', { name: /Add to cart/i }).first().click();
  await p.waitForTimeout(500);
  await p.evaluate(() => localStorage.setItem('food.demo.v1', JSON.stringify({ scenario: 'restaurant_cancels', latencyMs: 0 })));
  await p.goto … [1289 more chars]
```

<details><summary>result</summary>

```
focused: Keep current cart
http://localhost:5173/cart
Shell cwd was reset to /home/user
```

</details>

`Read`

```
/tmp/rv/cancelled-320.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Read`

```
/tmp/rv/replace-320.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Read`

```
/tmp/rv/cart-after-320.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Bash`

```
cat > /tmp/rv/desk.js <<'EOF'
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  await p.goto('http://localhost:5173/dishes/pansi-restaurant--margherita-pizza');
  await p.evaluate(() => localStorage.setItem('food.demo.v1', JSON.stringify({ scenario: 'offline', latencyMs: 0 })));
  await p.reload(); await p.waitForTimeout(5000);
  await p.screenshot({ path: '/tmp/rv/desk-offline.png' });
  await b.close();
})();
EOF
cd /tmp/rv && node desk.js
```

<details><summary>result</summary>

```
Shell cwd was reset to /home/user
```

</details>

`Read`

```
/tmp/rv/desk-offline.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && npm run check 2>&1 | grep -E "Tests|error|✗|FAIL" | head
```

<details><summary>result</summary>

```
Tests  6 passed (6)
      Tests  73 passed (73)
      Tests  88 passed (88)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -rn "fulfillment" packages/shared/src/orders.ts | head -3; grep -rln "food.fulfillment.v1" apps/web/src | head
```

<details><summary>result</summary>

```
packages/shared/src/orders.ts:60:  fulfillment: Fulfillment,
packages/shared/src/orders.ts:68:  /** Every step for this fulfillment, in order, for the tracker. */
apps/web/src/features/cart/useFulfillment.ts
apps/web/src/features/cart/CartScreen.test.tsx
```

</details>

_Checklist:_

```
Review PR 15 (network scenarios + Order again)

✓ Read the PR, spec and designs
✓ Review correctness, layout, accessibility (320px, iPhone 13, desktop; check passes)
✱ Report findings and ask about posting/fixing
○ Post PR comments, push one fix per finding, reply with commits
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude asks Maxwell (decision card):** Post these 4 findings on PR 15 and push a fix for each?

> - Post and fix all 4: I comment on PR 15, push one small commit per finding to its branch, and reply under each comment with its commit.
> - Post comments only: I comment on PR 15 and push nothing.
> - Fix only the 2 high ones: I comment and fix the two offline bugs, and leave the other two as comments.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","note":"Card posted in this thread. Keep working; end the turn with post_message or no_reply_needed as usual. The choice reaches you later as a wake. If the person answers in words instead of tapping, or the question stops mattering, close the card with close_decision (message_id below), naming the option you took."}
```

</details>

**Claude → Maxwell:**

> I reviewed [PR 15](https://github.com/mdhirsch13/claude-customer-food-app/pull/15) and found 2 high, 1 medium and 1 small issue. `npm run check` passes, and Check again creates no duplicate order (I tested it, including after a reload). Order again works at 320px, with focus starting on Keep current cart.
>
> **High**
> 1. **Demo Offline erases screens that had already loaded.** If you turn it on from Home, the categories and the restaurants both change to "You're offline" errors within a few seconds. Turning it on refreshes every screen, and each refresh fails. The fix is to tell the data layer the app is offline, which is how real offline already behaves.
> 2. **Place order never finishes when the phone is really offline.** It shows "Placing order…" with no end, and the 8s timeout never starts. The order is then placed without a word as soon as the connection comes back. I saw this with the browser set to offline. The fix is a one-line setting on that request.
>
> **Medium**
> 3. **After a timeout, there are two buttons that do the same thing.** You get Check again and also the main "Place order · $21.98" button. Both resend the same order, but the main one looks like it places a second order. The main button should say Check again.
>
> **Small**
> 4. **Order again doesn't keep how the order was received.** A Pick up order refills a cart that may be set to Delivery.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin feature/m4-5-network-cancel-reorder && git log --oneline -1 FETCH_HEAD && cat apps/web/src/lib/useLocalStorage.ts && grep -rn "createQueryClient" apps/web/src --include=*.tsx | head -3; cat apps/web/src/features/cart/useFulfillment.ts
```

<details><summary>result</summary>

```
99b22c8 docs: README and SPEC for the network scenarios, cancel and Order again
import { useCallback, useMemo, useSyncExternalStore } from 'react';

/**
 * Client state persisted to localStorage (SPEC §7), shared by every component
 * using the same key and kept in sync across tabs.
 */
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

func … [2405 more chars]
```

</details>

**Maxwell:**

> Chose "Post and fix all 4" on the decision card asking "Post these 4 findings on PR 15 and push a fix for each?"

`Bash`

```
cd /home/user/claude-customer-food-app && git checkout -q -B claude/project-thread-z7jn0a FETCH_HEAD && cat apps/web/src/app/App.tsx && sed -n 1,40p apps/web/src/features/demo/DemoModeSheet.tsx && grep -n "onlineManager" -r node_modules/@tanstack/query-core/build/modern/onlineManager.js | head -3; sed -n 1,60p node_modules/@tanstack/query-core/build/modern/onlineManager.js
```

<details><summary>result</summary>

```
import { QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { RouterProvider } from 'react-router';
import { createQueryClient } from '../api/queryClient';
import { router } from './router';

export function App() {
  const [queryClient] = useState(createQueryClient);
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={r … [3776 more chars]
```

</details>

**Claude → Maxwell:**

> Thanks. I'll post the 4 comments on PR 15 now, then push one fix commit for each and reply under every comment with its commit.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sha=$(git rev-parse HEAD) && cat > /tmp/rv/post.py <<'EOF'
import json,subprocess,sys
sha=sys.argv[1]
F="\n\n---\n_Generated by [Claude Code]([claude.ai link])_"
cs=[
("apps/web/src/lib/demoMode.ts", "**High: Demo Offline erases screens that had already loaded.** If you turn Offline on from Home's side menu, the categories and the open restaurants both change to \"You're offline\" errors a few seconds later (I checked on an iPhone 13 viewport). The sheet invalidates every query. TanStack's `onlineManager` still thinks the app is online, so each r … [2467 more chars]
```

<details><summary>result</summary>

```
apps/web/src/features/cart/usePlaceOrder.ts gh: Validation Failed (HTTP 422)
 {"message":"Validation Failed","errors":[{"resource":"PullRequestReviewComment","code":"custom","field":"pull_request_review_thread.line","message":"could not be resolved"}],"documentation_url":"https://docs.github.com/rest/pulls/comments#create-a-review-comment-for-a-pull-request","status":"422"}
apps/web/src/features/c … [458 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -n "You're offline" apps/web/src/features/cart/usePlaceOrder.ts; grep -n "{failure.retry}" apps/web/src/features/cart/PlaceOrder.tsx; python3 - <<'EOF'
import re
s=open('/tmp/rv/post.py').read()
s=s.replace('cs=[\n("apps/web/src/lib/demoMode.ts"','cs=[\n("SKIP"').replace('("apps/web/src/features/orders/useOrderAgain.tsx"','("SKIP"')
s=s.replace('for path,body in cs:\n','LINES={"apps/web/src/features/cart/usePlaceOrder.ts":"22","apps/web/src/features/cart/PlaceOrder.tsx":"61"}\nfor path,body in cs:\n    if path=="SKIP": continue\n').replace('"line= … [117 more chars]
```

<details><summary>result</summary>

```
22:      return { message: "You're offline. Your cart is saved.", retry: 'Try again' };
61:              {failure.retry}
{"apps/web/src/features/cart/usePlaceOrder.ts": 4835492805, "apps/web/src/features/cart/PlaceOrder.tsx": 4835492919}
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 1,30p apps/web/src/features/demo/DemoModeSheet.test.tsx && grep -n "import\|useLocalStorage(" apps/web/src/lib/demoMode.ts && grep -rn "OfflineBanner\b" apps/web/src --include=*.tsx | grep -v test | head -3
```

<details><summary>result</summary>

```
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiRequestError, apiGet } from '../../api/client';
import { demoHeaders } from '../../lib/demoMode';
import { DemoModeSheet } from './DemoMo … [851 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && cat > apps/web/src/features/demo/useDemoOffline.ts <<'EOF'
import { onlineManager } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useDemoMode } from '../../lib/demoMode';

/**
 * Demo Mode's `offline` (SPEC §8.1) tells TanStack Query the app is offline,
 * as losing the connection would. Queries then pause and keep their data, so
 * screens already loaded still show instead of turning into error states.
 */
export function useDemoOffline() {
  const [settings] = useDemoMode();
  const demoOffline = settings.scenario === 'off … [2158 more chars]
```

<details><summary>result</summary>

```
Test Files  1 passed (1)
      Tests  6 passed (6)
   Start at  03:22:00
   Duration  786ms (environment 39%, tests 28%, import 15%, setup 9%, transform 9%)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/web/src/features/cart/usePlaceOrder.ts'
s=open(p).read()
old="    mutationFn: ({ body, key }) => placeOrder(body, key),\n"
assert old in s
s=s.replace(old, old+"    // Send even when the device looks offline: a paused order would spin with no answer,\n    // then be placed unseen once the connection returns. A failed send says \"You're offline\".\n    networkMode: 'always',\n")
open(p,'w').write(s)
EOF
grep -n "it('" apps/web/src/features/cart/PlaceOrder.test.tsx | head; sed -n 1,80p apps/web/src/features/cart/PlaceOrder.test. … [35 more chars]
```

<details><summary>result</summary>

```
92:  it('sends the quoted total, then empties the cart and opens the status page', async () => {
113:  it('shows the total on the button and stays disabled until the quote allows it', async () => {
121:  it('retries a failed attempt with the same key, so it cannot order twice', async () => {
137:  it('asks the customer to check a changed total, with a fresh quote and a new key', async () => {
163: … [1140 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 1,12p apps/web/src/features/cart/PlaceOrder.test.tsx | head -3; sed -n 121,136p apps/web/src/features/cart/PlaceOrder.test.tsx
```

<details><summary>result</summary>

```
import type { PlaceOrderRequest, QuoteRequest } from '@food/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
  it('retries a failed attempt with the same key, so it cannot order twice', async () => {
    const user = userEvent.setup();
    const { orders } = serve([failure(503, 'SIMULA … [552 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/web/src/features/cart/PlaceOrder.test.tsx'
s=open(p).read()
s=s.replace("import { QueryClient, QueryClientProvider } from '@tanstack/react-query';","import { onlineManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';",1)
anchor="  it('Demo timeout:"
add='''  it('says the device is offline instead of waiting for the connection to return', async () => {
    const user = userEvent.setup();
    serve([
      () => {
        throw new TypeError('Failed to fetch');
      },
    ]);
    renderCheckout();
    cons … [630 more chars]
```

<details><summary>result</summary>

```
Test Files  1 passed (1)
      Tests  8 passed (8)
   Start at  03:22:13
   Duration  1.11s (tests 45%, environment 30%, import 10%, transform 9%, setup 6%)

     × says the device is offline instead of waiting for the connection to return 1026ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
      Tests  1 failed | 7 passed (8)
 M apps/web/src/app/App.tsx
 M apps/web/src/features/cart/PlaceOrder.test.tsx
 M apps … [140 more chars]
```

</details>

`Bash`

```
cd /tmp/rv && node offline.js | grep -c "You're offline"; sed -i "s/await ctx.setOffline(true);/if (process.argv[3]==='demo') { await p.evaluate(() => { localStorage.setItem('food.demo.v1', JSON.stringify({ scenario: 'offline', latencyMs: 0 })); window.dispatchEvent(new StorageEvent('storage')); }); await p.waitForTimeout(300); } else await ctx.setOffline(true);/" flow.js && node flow.js x real && node flow.js x demo
```

<details><summary>result</summary>

```
0
REAL OFFLINE: [
  "You're offline. Some info may be out of date.",
  "You're offline. Your cart is saved."
]
URL after back online: http://localhost:5173/cart
REAL OFFLINE: [
  "You're offline. Some info may be out of date.",
  "You're offline. Your cart is saved."
]
URL after back online: http://localhost:5173/cart
Shell cwd was reset to /home/user
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && npx prettier --write apps/web/src/features/demo apps/web/src/features/cart apps/web/src/app >/dev/null && T=$'\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: [session link]' && git add apps/web/src/app/App.tsx apps/web/src/features/demo && git commit -q -m "fix(web): Demo Offline pauses queries, so loaded screens keep their data$T" && git add apps/web/src/features/cart && git commit -q -m "fix(web): Place order answers \"You're offline\" instead of pausing$T" && git log --oneline -3
```

<details><summary>result</summary>

```
c6664a8 fix(web): Place order answers "You're offline" instead of pausing
fa02921 fix(web): Demo Offline pauses queries, so loaded screens keep their data
99b22c8 docs: README and SPEC for the network scenarios, cancel and Order again
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/web/src/features/cart/usePlaceOrder.ts'
s=open(p).read()
old="""  retry: string | null;
}"""
assert old in s
s=s.replace(old,"""  retry: string | null;
  /** The order may exist: the main button checks for it rather than offering to place it. */
  unsure?: boolean;
}""",1)
old="""        retry: 'Check again',
      };"""
assert old in s
s=s.replace(old,"""        retry: 'Check again',
        unsure: true,
      };""")
open(p,'w').write(s)
p='apps/web/src/features/cart/PlaceOrder.tsx'
s=open(p).read()
old="          {failure.r … [1192 more chars]
```

<details><summary>result</summary>

```
Tests  39 passed (39)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && T=$'\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: [session link]' && git add -A apps/web/src/features/cart && git commit -q -m "fix(web): after a timeout, the main button is Check again$T" && grep -n "export function fakeOrder" -A12 apps/web/src/test/fakeOrder.ts; grep -n "Order again fills" -A25 apps/web/src/features/orders/OrderStatusScreen.test.tsx | tail -8
```

<details><summary>result</summary>

```
7:export function fakeOrder(
8-  status: OrderStatus = 'confirmed',
9-  overrides: Partial<Order> = {},
10-): Order {
11-  const reached = status === 'cancelled' ? 1 : STEPS.indexOf(status as (typeof STEPS)[number]) + 1;
12-  const at = (i: number) => `2026-12-08T18:0${i}:00.000Z`;
13-  const timeline =
14-    status === 'cancelled'
15-      ? [
16-          { status: 'confirmed' as const, at: at( … [485 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 70,92p apps/web/src/features/orders/OrderStatusScreen.test.tsx
```

<details><summary>result</summary>

```
).toBeInTheDocument();
  });

  it('Order again fills the cart with the order and opens it', async () => {
    const user = userEvent.setup();
    renderStatus(() => Response.json({ order: fakeOrder('cancelled') }));
    await user.click(await screen.findByRole('button', { name: 'Order again' }));

    expect(await screen.findByText('Cart')).toBeInTheDocument();
    expect(savedCart()).toMatchObje … [351 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/web/src/features/orders/useOrderAgain.tsx'
s=open(p).read()
s=s.replace("import { useCart } from '../cart/useCart';\n","import { useCart } from '../cart/useCart';\nimport { useFulfillment } from '../cart/useFulfillment';\n")
old="  const { cart, dispatch } = useCart();\n"
s=s.replace(old, old+"  const [, setFulfillment] = useFulfillment();\n")
old="    setFailed(!saved);\n    if (saved) navigate('/cart');"
assert old in s
s=s.replace(old,"""    setFailed(!saved);
    if (!saved) return;
    // Received the same way too; the ca … [1276 more chars]
```

<details><summary>result</summary>

```
15:  addressLabel: z.string().trim().min(1).max(80).nullable(),
61:  addressLabel: z.string().nullable(),
      Tests  11 passed (11)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && T=$'\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: [session link]' && git add -A apps/web/src/features/orders && git commit -q -m "fix(web): Order again keeps Delivery or Pick up from the order$T" && npm run check 2>&1 | grep -E "Tests |error|warn" | head; npm run build 2>&1 | tail -2; cd /tmp/rv && node timeout.js >/dev/null 2>&1; echo done
```

<details><summary>result</summary>

```
Tests  6 passed (6)
      Tests  73 passed (73)
      Tests  90 passed (90)
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 327ms
done
Shell cwd was reset to /home/user
```

</details>

`Read`

```
/tmp/rv/timeout-320.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin feature/m4-5-network-cancel-reorder && git log --oneline HEAD..FETCH_HEAD; git push -q origin HEAD:feature/m4-5-network-cancel-reorder 2>&1 | tail -2; git log --oneline -4 --format="%H %s"
```

<details><summary>result</summary>

```
e0a2b831126f51addedae3e18254263501c3a5b2 fix(web): Order again keeps Delivery or Pick up from the order
59d5205e6dc661e50103ef931e50759add713b80 fix(web): after a timeout, the main button is Check again
c6664a8bb96b77e710eb429e35f88cb4cd849d3b fix(web): Place order answers "You're offline" instead of pausing
fa02921dd732dcd0e3100973c50d061385f3d714 fix(web): Demo Offline pauses queries, so loaded … [23 more chars]
```

</details>

`Bash`

```
R=repos/mdhirsch13/claude-customer-food-app; U=https://github.com/mdhirsch13/claude-customer-food-app/commit; F=$'\n\n---\n_Generated by [Claude Code]([claude.ai link])_'
rep(){ gh api $R/pulls/15/comments/$1/replies -f body="$2$F" --jq .id; }
rep 4835491320 "Fixed in [fa02921]($U/fa02921dd732dcd0e3100973c50d061385f3d714): the new \`useDemoOffline\` (called in \`App\`) tells \`onlineManager\` the app is offline while the scenario is on. Home keeps its categories and restaurants when Offline is turned on, and there's a test."
rep 4835492805 "Fixed in [c6664a8]($U/c6664a8bb96b77e710eb429e3 … [727 more chars]
```

<details><summary>result</summary>

```
4835512599
4835512715
4835512846
4835512992
```

</details>

_Checklist:_

```
Review PR 15 (network scenarios + Order again)

✓ Read the PR, spec and designs
✓ Review correctness, layout, accessibility (320px, iPhone 13, desktop; check passes)
✓ Report findings and ask about posting/fixing
✓ Post PR comments, push one fix per finding, reply with commits
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude → Maxwell:**

> All 4 fixes are pushed to [PR 15](https://github.com/mdhirsch13/claude-customer-food-app/pull/15). Each is its own commit, and I replied under each comment with the commit that fixed it.
>
> - **Demo Offline:** Home now keeps its content when you turn it on.
> - **Place order when really offline:** it now shows "You're offline. Your cart is saved." Nothing gets placed when the connection comes back.
> - **After a timeout:** there's one button now, Check again.
> - **Order again:** it keeps Delivery or Pick up from the original order.
>
> `npm run check` (90 web tests) and `npm run build` both pass. I also checked the offline and timeout fixes in a phone-sized browser.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

**Claude:** I've pushed fixes for all 4 review findings to PR 15. Each fix is its own commit, and I replied under each PR comment with the commit that fixed it. All checks pass: 6 shared, 73 server and 90 web tests, and the build. Check again still creates no duplicate order, including after a reload.

- **Demo Offline (high):** turning it on no longer wipes screens that had already loaded. I tested it on Home: the categories and restaurants used to turn into "You're offline" errors, and now they stay.
- **Place order on a really offline phone (high):** before, it spun on "Placing order…" with no end, then placed the order without a word once the connection came back. Now it says "You're offline. Your cart is saved." The new test for this fails without the fix.
- **After a timeout (medium):** "Place order · $21.98" used to show next to Check again, which looked like it would place a second order. Now Check again is the only button.
- **Order again (small):** it now keeps Delivery or Pick up from the original order instead of using whatever the cart was last set to.

I checked the offline and timeout fixes in a phone-sized browser (320px). The PR author's thread still needs to check the fixes and update the PR description before you review and merge.
