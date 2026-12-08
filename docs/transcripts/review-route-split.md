# Review route splitting PR

_2026-12-08 06:41 to 2026-12-08 06:50 UTC_

**Maxwell** (quoted by the coordinator):

> Spin up a review on M2 part 3: Home screen.
>
> Going forward, let's spin up a review for each PR once we publish it.

**Maxwell** (quoted by the coordinator):

> Add replies to the comments telling which commit addressed the issue (and continue this pattern going forward).

_Coordinator note:_

> Do an independent code review of PR 23 in mdhirsch13/claude-customer-food-app: route-level code splitting (every screen except Home lazy-loaded; Home JS 571→525 KB, CSS 51→27 KB, 173 KB compressed), plus a new SPEC §14 "Future improvements" (inline CSS, zod/mini, prerender Home). Maxwell asked for an independent review of every PR once published, and wants every fix replied to under its review comment naming the fixing commit (both attached). Check: loading/error states for lazy chunks (offline, chunk load failure after a deploy), focus management and view transitions (dish card → dish page) with lazy routes, prefetch opportunities, CSS ordering issues from split CSS, the cart sheet and desktop top bar still working, tests. A separate follow-up PR will fix the first-tap dish transition flash, so note but don't fix that. Report findings by severity briefly, then post a decision card asking whether to post the findings as PR comments and push fixes. If approved, push one small fix commit per finding and reply under each comment with its commit (the PR-author thread verifies after your push).

_Message from another session:_

> Review route splitting PR

_Checklist:_

```
Review route splitting PR

✱ Read the PR and its diff
○ Check lazy-chunk loading, errors, focus and transitions
○ Build and run tests
○ Report findings by severity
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
/channel_private/MEMORY.md  (348 bytes, updated 2026-12-08T06:01:09.658411+00:00)
  Project memory index
/channel_private/perf-pass.md  (2562 bytes, updated 2026-12-08T06:41:34.807755+00:00)
  Plan and status of the post-M5 perf PRs from Maxwell's Lighthouse run
/channel_private/project-workflow.md  (11125 bytes, updated 2026-12-08T05:40:17.540012+00:00)
  How Maxwell wants the food app built, whe … [218 more chars]
```

</details>

`Bash`

```
cd /home/user && ls; gh api repos/mdhirsch13/claude-customer-food-app/pulls/23 --jq '{title,head:.head.ref,base:.base.ref,body,state}'
```

<details><summary>result</summary>

```
claude-customer-food-app
{"base":"main","body":"Part 2 of the performance pass: split the JS bundle by route. Every screen except Home is now its own chunk, loaded the first time its route matches. Also adds SPEC §14 \"Future improvements\" with the remaining steps to a mobile Lighthouse 100, which Maxwell chose to record rather than build.\n\n## Before / after\n\nProduction build, Chromium, measu … [2767 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin feature/perf-2-route-split main && git checkout -q -B review FETCH_HEAD 2>/dev/null; git checkout -q -B pr23 origin/feature/perf-2-route-split && git log --oneline origin/main..HEAD && git diff --stat origin/main...HEAD
```

<details><summary>result</summary>

```
46368ca docs: list the steps to a mobile Lighthouse 100 as future improvements
b80a461 perf(web): load every screen but Home as its own chunk
 apps/web/src/app/router.tsx | 84 +++++++++++++++++++++++++++++++++++----------
 docs/SPEC.md                | 10 ++++++
 2 files changed, 76 insertions(+), 18 deletions(-)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git diff origin/main...HEAD && cat apps/web/src/app/router.tsx
```

<details><summary>result</summary>

```
diff --git a/apps/web/src/app/router.tsx b/apps/web/src/app/router.tsx
index 0a6fb3f..7cef60a 100644
--- a/apps/web/src/app/router.tsx
+++ b/apps/web/src/app/router.tsx
@@ -1,34 +1,82 @@
 /** Route map (SPEC §4). Screens are URL-driven so Back, deep links and filters all work. */
 import { createBrowserRouter } from 'react-router';
-import { CartScreen } from '../features/cart/CartScreen';
-import … [8541 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && ls apps/web/src/app && cat apps/web/src/app/AppShell.tsx && grep -rn "errorElement\|ErrorBoundary\|useNavigation\|useRouteError\|viewTransition\|startViewTransition" apps/web/src | head -40
```

<details><summary>result</summary>

```
App.tsx
AppShell.module.css
AppShell.tsx
OfflineBanner.module.css
OfflineBanner.tsx
TopBar.module.css
TopBar.tsx
router.tsx
import { useEffect, useRef } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router';
import { CartBar } from '../features/cart/CartBar';
import { CartResetNotice } from '../features/cart/CartResetNotice';
import { CartSheet } from '../features/car … [3732 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && ls apps/server/src; grep -rn "serveStatic\|index.html\|assets\|Cache-Control\|immutable" apps/server/src | grep -v test | head -30; cat apps/web/vite.config.ts | head -80
```

<details><summary>result</summary>

```
app.ts
config.ts
db
http
index.ts
routes
seed
services
apps/server/src/http/static.ts:2:import { serveStatic } from '@hono/node-server/serve-static';
apps/server/src/http/static.ts:28:  // (serveStatic's onFound runs after the response is built, too late to add a header.)
apps/server/src/http/static.ts:31:    if (c.res.ok) c.header('Cache-Control', 'public, max-age=3600');
apps/server/src/http/sta … [3141 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && node -v && (npm ci --silent >/tmp/ci.log 2>&1; echo ci $?) && npm run build -w apps/web 2>&1 | tail -40
```

<details><summary>result</summary>

```
v22.23.5
ci 0
dist/assets/sen-latin-700-normal-BHR1dUyN.woff2       11.29 kB
dist/assets/sen-latin-400-normal-B18GOrXJ.woff        15.30 kB
dist/assets/sen-latin-700-normal-DMh0GVfH.woff        15.54 kB
dist/assets/ScreenHeader-BPTsbRh1.css                  0.22 kB │ gzip:   0.15 kB
dist/assets/Chip-Bpdp02My.css                          0.57 kB │ gzip:   0.30 kB
dist/assets/QuantityStepper-CXSpEND … [2610 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web && grep -rn "<Chip\b\|<QuantityStepper\|<ScreenHeader\|<HeroActions" src --include=*.tsx | grep -v test | grep -n "className" ; echo ---; grep -o '__vite__mapDeps([^)]*)' dist/assets/index-*.js | head; grep -o 'const __vite__mapDeps=[^;]*' dist/assets/index-*.js | head -c 3000
```

<details><summary>result</summary>

```
2:src/features/orders/OrdersScreen.tsx:21:      <ScreenHeader title={<h1 className={styles.title}>Orders</h1>} />
---
__vite__mapDeps([0,1,2,3])
__vite__mapDeps([4,1,2,5,6,7])
__vite__mapDeps([8,1,2,9])
__vite__mapDeps([10,5,6,11,1,2,12,13])
__vite__mapDeps([14,11,1,2,12,15,16,5,6,17])
__vite__mapDeps([18,1,2,19,20,15,16,21])
__vite__mapDeps([22,19,1,2,23,24])
__vite__mapDeps([25,19,1,2,23,20,26]) … [1014 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web && grep -rln ":global\|^html\|^body\|^:root" src --include=*.css; echo ---; grep -rn "className?:" src/ui src/features --include=*.tsx | grep -v test | head -20
```

<details><summary>result</summary>

```
src/app/AppShell.module.css
src/styles/tokens.css
src/styles/global.css
---
src/ui/FoodImage.tsx:33:  className?: string;
src/ui/Skeleton.tsx:4:export function Skeleton({ style, className }: { style?: CSSProperties; className?: string }) {
src/features/cart/CartButton.tsx:7:export function CartButton({ className }: { className?: string }) {
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -A25 '"scripts"' package.json; ls apps/web/e2e 2>/dev/null; cat playwright.config.* apps/web/playwright.config.* 2>/dev/null | head -50
```

<details><summary>result</summary>

```
"scripts": {
    "dev": "concurrently -n api,web -c blue,magenta \"npm run dev -w @food/server\" \"npm run dev -w @food/web\"",
    "dev:phone": "concurrently -n api,web -c blue,magenta \"npm run dev -w @food/server\" \"npm run dev -w @food/web -- --host\"",
    "build": "npm run build -w @food/web",
    "start": "npm run start -w @food/server",
    "preview": "npm run build && npm start",
    "db … [668 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && (PORT=3001 npm start >/tmp/server.log 2>&1 &) ; sleep 6; tail -5 /tmp/server.log; curl -s -o /dev/null -w "%{http_code}\n" localhost:3001/; curl -s -o /dev/null -w "%{http_code}\n" localhost:3001/assets/Nope-abc.js
```

<details><summary>result</summary>

```
> @food/server@0.0.0 start
> tsx src/index.ts

Seeded a fresh database at /home/user/claude-customer-food-app/apps/server/data/food.db
API listening on http://localhost:3001
200
404
```

</details>

`Bash`

```
mkdir -p /tmp/rv && cat > /tmp/rv/t.js <<'EOF'
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const base = 'http://localhost:3001';
  const log = (...a) => console.log(...a);
  // 1. stale deploy: chunk 404
  let ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  let p = await ctx.newPage();
  p.on('console', m => m.type()==='error' && log('  console:', m.text().slice(0,160)));
  await p.goto(base + '/');
  await p.waitForLoadState('networkidle');
  await p.route(/RestaurantScreen-.*\.js$/, r => r.fulfill({ status: 404, bod … [1756 more chars]
```

<details><summary>result</summary>

```
restaurant link: /restaurants/the-golden-coop
  console: Failed to load resource: the server responded with a status of 404 (Not Found)
  console: Failed to load resource: the server responded with a status of 404 (Not Found)
1 stale chunk url: http://localhost:3001/restaurants/the-golden-coop
1 body: Unexpected Application Error! | Failed to fetch dynamically imported module: http://localhost:300 … [596 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git worktree add -q /tmp/main-wt origin/main && cd /tmp/main-wt && ln -s /home/user/claude-customer-food-app/node_modules node_modules && for d in apps/web apps/server packages/shared; do [ -d /home/user/claude-customer-food-app/$d/node_modules ] && ln -s /home/user/claude-customer-food-app/$d/node_modules $d/node_modules; done; npm run build >/tmp/mainbuild.log 2>&1; echo $?; grep -rn "PORT" apps/server/src/config.ts | head
```

<details><summary>result</summary>

```
0
apps/server/src/config.ts:8:  port: Number(process.env.PORT ?? 3001),
Shell cwd was reset to /home/user
```

</details>

`Bash`

```
cd /tmp/main-wt && (PORT=3002 npm start >/tmp/server2.log 2>&1 &); sleep 6; curl -s -o /dev/null -w "%{http_code}\n" localhost:3002/
cat > /tmp/rv/diff.js <<'EOF'
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch();
  for (const vp of [{n:'phone',width:390,height:844},{n:'desk',width:1280,height:900}]) {
  for (const [name, port] of [['main',3002],['pr',3001]]) {
    const ctx = await b.newContext({ viewport: vp, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    const base = `http://localhost:${port}`;
    aw … [1249 more chars]
```

<details><summary>result</summary>

```
200
desk-categories-main.png diff None
desk-dish-main.png diff None
desk-orders-main.png diff None
desk-restaurant-main.png diff None
desk-search-main.png diff (112, 155, 808, 217)
phone-categories-main.png diff None
phone-dish-main.png diff None
phone-orders-main.png diff None
phone-restaurant-main.png diff None
phone-search-main.png diff (24, 82, 366, 144)
Shell cwd was reset to /home/user
```

</details>

`Read`

```
/tmp/rv/phone-search-main.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Read`

```
/tmp/rv/phone-search-pr.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Bash`

```
cat > /tmp/rv/vt.js <<'EOF'
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [name, port] of [['main',3002],['pr',3001]]) {
    const ctx = await b.newContext({ viewport: {width:390,height:844} });
    const p = await ctx.newPage();
    await p.addInitScript(() => { const o = document.startViewTransition?.bind(document); window.__vt=[]; if (o) document.startViewTransition = (a) => { const t=o(a); window.__vt.push(location.pathname); t.finished.then(()=>window.__vt.push('done')).catch(e=>window.__vt.push('err '+e.message)); return t; } … [1663 more chars]
```

<details><summary>result</summary>

```
Exit code 1
node:internal/process/promises:394
    triggerUncaughtException(err, true /* fromPromise */);
    ^

locator.click: Timeout 30000ms exceeded.
Call log:
[2m  - waiting for locator('a[href^="/dishes/"]').first()[22m

    at /tmp/rv/vt.js:10:52 {
  log: [ `  - waiting for locator('a[href^="/dishes/"]').first()` ],
  name: 'TimeoutError'
}

Node.js v22.23.5
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && ls e2e* apps/e2e 2>/dev/null; grep -rln "sheet\|Cart" --include=*.spec.ts . 2>/dev/null | grep -v node_modules | head
```

<details><summary>result</summary>

```
apps/e2e:
package.json
playwright.config.ts
tests
tsconfig.json
apps/e2e/tests/desktop.spec.ts
apps/e2e/tests/order.spec.ts
apps/e2e/tests/a11y.spec.ts
apps/e2e/tests/focus.spec.ts
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && cat apps/e2e/playwright.config.ts | head -40; ls apps/e2e/tests
```

<details><summary>result</summary>

```
import { defineConfig, devices } from '@playwright/test';

const PORT = 4310;

/**
 * Runs against the production build served by the API (`npm start`), on a
 * fresh in-memory database, so every run starts from the seed data.
 * PLAYWRIGHT_CHROMIUM_PATH points at a preinstalled Chromium where
 * `npx playwright install chromium` isn't possible.
 */
const launchOptions = process.env.PLAYWRIGHT_CHR … [1132 more chars]
```

</details>

_Checklist:_

```
Review route splitting PR

✓ Read the PR and its diff
✓ Check lazy-chunk loading, errors, focus and transitions
✱ Build and run tests (unit + e2e)
○ Report findings by severity
```

<details><summary>result</summary>

```
Status updated.
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && (npm test >/tmp/unit.log 2>&1; echo unit $?; tail -6 /tmp/unit.log) ; npm run e2e -- --trace off 2>&1 | tail -15
```

<details><summary>result</summary>

```
unit 0
   Duration  7.41s (environment 43%, tests 28%, import 10%, setup 10%, transform 7%)

Environment  jsdom was created 26 times · 8.50s total, 43% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

    [desk … [1172 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && npm run e2e -- --trace off --reporter=line 2>&1 | grep -E "Error|passed|failed|skipped|executable" | head -15
```

<details><summary>result</summary>

```
Error: browserType.launch: Executable doesn't exist at /opt/pw-browsers/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell
    Error Context: test-results/a11y-no-axe-violations-Home-phone/error-context.md
    Error: browserType.launch: Executable doesn't exist at /opt/pw-browsers/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell
    Err … [1462 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium npm run e2e -- --trace off --reporter=line 2>&1 | grep -E "^\s+[0-9]+ (passed|failed|skipped|flaky)|✘|Error:" | head -20; ls /opt/pw-browsers
```

<details><summary>result</summary>

```
3 skipped
  61 passed (27.9s)
chromium
chromium-1243
chromium_headless_shell
chromium_headless_shell-1243
ffmpeg-1011
headless_shell_as_downloaded
network-process-on-tmp.sh
```

</details>

`Bash`

```
cat > /tmp/rv/vt2.js <<'EOF'
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [name, port] of [['main',3002],['pr',3001]]) {
    const ctx = await b.newContext({ viewport: {width:390,height:844} });
    const p = await ctx.newPage();
    await p.addInitScript(() => { window.__vt=[]; const o = document.startViewTransition.bind(document); document.startViewTransition = (a) => { const t=o(a); t.updateCallbackDone.then(()=>window.__vt.push('upd '+location.pathname+' img:'+!!document.querySelector('[style*="dish-image"]'))); t.finished.the … [629 more chars]
```

<details><summary>result</summary>

```
main ["upd /dishes/the-golden-coop--club-sandwich img:true","done"]
pr ["upd /dishes/the-golden-coop--club-sandwich img:true","done"]
Shell cwd was reset to /home/user
```

</details>

`memory_read`

```
{
 "path": "/channel_private/perf-pass.md"
}
```

<details><summary>result</summary>

```
[updated: 2026-12-08T06:41:34.807755+00:00] [version: e7cacaa49ee1] (pass as if_version on your next memory_write to this path)
---
name: Performance pass (after M5)
description: Plan and status of the post-M5 perf PRs from Maxwell's Lighthouse run
---
- Started 2026-12-08 after Maxwell's Lighthouse desktop run (99/100/100/100). Same PR/commit pattern as milestones, one PR at a time.
- Plan: perf- … [2287 more chars]
```

</details>

`memory_append`

```
{
 "content": "- PR #23 review (2026-12-08): app has NO route errorElement anywhere, so a failed lazy chunk (offline, or old tab after deploy: /assets misses are real 404s) shows RR's \"Unexpected Application Error!\" with the stack and loses the AppShell. Also no pending feedback while a chunk loads. CSS order was pixel-identical to main. e2e in the cloud needs PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium (headless shell version mismatch).",
 "if_version": "e7cacaa49ee1",
 "path": "/channel_private/perf-pass.md"
}
```

<details><summary>result</summary>

```
Appended 433 bytes. [version: 405ef982af54] (pass as if_version on your next edit of this path)
```

</details>

_Checklist:_

```
Review route splitting PR

✓ Read the PR and its diff
✓ Check lazy-chunk loading, errors, focus and transitions
✓ Build and run tests (unit + e2e)
✓ Report findings by severity
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude asks Maxwell (decision card):** Post these review findings on PR 23 and push the fixes?

> - Post and fix both: I post 2 comments, push one fix commit each (error screen with test, idle prefetch), and reply under each with its commit.
> - Post and fix only the error screen: I post both comments but fix only the high one; idle prefetch is left to the dish transition PR.
> - Post comments only: I post both findings on the PR and push nothing.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","note":"Card posted in this thread. Keep working; end the turn with post_message or no_reply_needed as usual. The choice reaches you later as a wake. If the person answers in words instead of tapping, or the question stops mattering, close the card with close_decision (message_id below), naming the option you took."}
```

</details>

**Claude → Maxwell:**

> I reviewed [PR 23](https://github.com/mdhirsch13/claude-customer-food-app/pull/23) and found one high and one medium issue. Everything else holds up.
>
> **High: a screen that fails to load crashes the whole app.** The app has no route error screen, so when a screen's chunk can't be fetched, React Router shows its raw "Unexpected Application Error!" page with a stack trace. The top bar, cart and offline banner all disappear. I reproduced it two ways. Going offline on Home and tapping a restaurant crashes it, even though the app has an offline banner. A tab left open across a deploy crashes too, because old chunk names now get a real 404. Fix: an error screen inside the app shell with a Reload button, plus a test.
>
> **Medium: no feedback while a screen loads.** With a 2-second delay on the chunk, tapping a restaurant changes nothing for 2 seconds and nothing is marked busy. Fix: after the first render, fetch the other screens' chunks while the browser is idle (about 20 KB compressed in total). This also lets screens open offline once the app has loaded. The dish transition PR can still add hover/tap prefetch for dish data.
>
> **What checked out:**
> - CSS order: 5 screens on phone and desktop look pixel-identical to main.
> - Focus still moves to the new screen's heading.
> - The dish card to dish page view transition still runs with the shared image. I left the first-tap flash for the next PR, as planned.
> - The SPEC §14 numbers are right.
> - Unit tests and e2e pass: 61 passed, 3 skipped, matching the PR.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web/src && cat features/not-found/NotFoundScreen.tsx; ls ui; grep -rln "ErrorState\|EmptyState" . | head
```

<details><summary>result</summary>

```
import { useDocumentTitle } from '../../lib/hooks';
import { ButtonLink } from '../../ui/ButtonLink';
import { StatusPanel } from '../../ui/StatusPanel';

export function NotFoundScreen() {
  useDocumentTitle('Page not found');
  return (
    <div style={{ paddingTop: 64 }}>
      <h1 className="visually-hidden">Page not found</h1>
      <StatusPanel
        title="We couldn't find that page" … [959 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web/src && cat ui/StatusPanel.tsx ui/Button.tsx | head -80; grep -rn "routes\b" --include=*.test.tsx . | head; ls test; grep -rn "useDocumentTitle" lib/hooks.ts
```

<details><summary>result</summary>

```
import type { ReactNode } from 'react';
import { ApiRequestError } from '../api/client';
import { Button } from './Button';
import { AlertIcon, OfflineIcon } from './icons';
import styles from './StatusPanel.module.css';

interface StatusPanelProps {
  icon?: ReactNode;
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
  tone?: 'neutral' | 'error';
  compact?: boolean;
  /** 3 when t … [2103 more chars]
```

</details>

**Maxwell:**

> Chose "Post and fix both" on the decision card asking "Post these review findings on PR 23 and push the fixes?"

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web/src && grep -rn "handle" --include=*.tsx . | grep -v router.tsx | head; sed -n 80,120p ui/StatusPanel.tsx; grep -n "export function" ui/icons.tsx | head -30; ls app; grep -rln "createMemoryRouter" . | head
```

<details><summary>result</summary>

```
ui/Dialog.tsx:45:  function handleOpenAutoFocus(event: Event) {
ui/Dialog.tsx:52:  function handleCloseAutoFocus(event: Event) {
ui/Dialog.tsx:68:          onOpenAutoFocus={handleOpenAutoFocus}
ui/Dialog.tsx:69:          onCloseAutoFocus={handleCloseAutoFocus}
ui/RadioGroup.tsx:22: * so a click handler can do more (such as close a sheet) without the arrow
ui/RadioGroup.tsx:39:  function handleKeyD … [1004 more chars]
```

</details>

**Claude → Maxwell:**

> Posting both comments on PR 23 now, then pushing one fix commit each and replying under each comment with its commit.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

_Checklist:_

```
Review route splitting PR

✓ Read the PR and its diff
✓ Check lazy-chunk loading, errors, focus and transitions
✓ Build and run tests (unit + e2e)
✓ Report findings by severity
✱ Post findings as PR comments
○ Fix: error screen when a screen fails to load (+ test)
○ Fix: fetch screen chunks while idle
○ Check, push, reply under each comment with its commit
```

<details><summary>result</summary>

```
Status updated.
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin feature/perf-2-route-split && git log --oneline -1 FETCH_HEAD && grep -n "HydrateFallback\|path: '/search'" apps/web/src/app/router.tsx
```

<details><summary>result</summary>

```
46368ca docs: list the steps to a mobile Lighthouse 100 as future improvements
20:    HydrateFallback: () => null,
24:        path: '/search',
```

</details>

`Bash`

```
cd /tmp/rv && cat > c1.md <<'EOF'
**High: a screen whose chunk fails to load crashes the whole app.**

No route in the app has an `ErrorBoundary`/`errorElement`, so when a lazy screen's `import()` rejects, React Router renders its built-in "Unexpected Application Error!" page with the raw error and stack. The top bar, cart bar, cart sheet and offline banner all disappear with it.

Reproduced against the production build (`npm start`):
- **Offline:** load Home, go offline, tap a restaurant → "Unable to preload CSS for /assets/Chip-….css". The app has an offline banner, so this is a case it is m … [1958 more chars]
```

<details><summary>result</summary>

```
4836978048
https://github.com/mdhirsch13/claude-customer-food-app/pull/23#discussion_r4836978048
4836978165
https://github.com/mdhirsch13/claude-customer-food-app/pull/23#discussion_r4836978165
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web/src && sed -n 1,30p lib/hooks.ts; sed -n 1,40p ui/Button.tsx; cat features/cart/CartBar.test.tsx | head -40
```

<details><summary>result</summary>

```
import { useEffect, useState, useSyncExternalStore } from 'react';

/** The value, once it has stopped changing for delayMs (e.g. typing in a search field). */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(ti … [2629 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web/src && cat > app/RouteError.tsx <<'EOF'
import { useEffect } from 'react';
import { useRouteError } from 'react-router';
import { useDocumentTitle } from '../lib/hooks';
import { Button } from '../ui/Button';
import { AlertIcon, OfflineIcon } from '../ui/icons';
import { StatusPanel } from '../ui/StatusPanel';

/**
 * Shown inside the app shell when a screen can't be shown, most often because
 * its code chunk failed to download: the phone is offline, or the tab is older
 * than the last deploy and asks for chunk names that no longer exist. A ful … [1810 more chars]
```

<details><summary>result</summary>

```
apps/web/src/app/router.tsx | 126 ++++++++++++++++++++++++--------------------
 1 file changed, 70 insertions(+), 56 deletions(-)
```

</details>

**Claude:** Now the test.

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web/src && cat > app/RouteError.test.tsx <<'EOF'
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, Link, Outlet, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RouteError } from './RouteError';
import { routes } from './router';

function Shell() {
  return (
    <>
      <p>Top bar</p>
      <Link to="/broken">Open</Link>
      <Outlet />
    </>
  );
}

describe('RouteError', () => {
  afterEach(() = … [1479 more chars]
```

<details><summary>result</summary>

```
RUN  v5.1.2 /home/user/claude-customer-food-app/apps/web


 Test Files  1 passed (1)
      Tests  2 passed (2)
   Start at  06:47:35
   Duration  795ms (environment 39%, transform 23%, import 18%, tests 11%, setup 9%)

npm error path /home/user/claude-customer-food-app/apps/web
npm error workspace @food/web@0.0.0
npm error location /home/user/claude-customer-food-app/apps/web
npm error command fai … [36 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && npm run typecheck -w @food/web 2>&1 | grep error | head
```

<details><summary>result</summary>

```
src/app/RouteError.test.tsx(51,12): error TS18048: 'shell' is possibly 'undefined'.
src/app/RouteError.test.tsx(52,24): error TS18048: 'shell' is possibly 'undefined'.
src/app/RouteError.test.tsx(53,12): error TS18048: 'boundary' is possibly 'undefined'.
src/app/RouteError.test.tsx(54,12): error TS18048: 'boundary' is possibly 'undefined'.
npm error Lifecycle script `typecheck` failed with error: … [201 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/web/src/app/RouteError.test.tsx'; s=open(p).read()
s=s.replace("""    const [shell] = routes;
    expect(shell.children).toHaveLength(1);
    const [boundary] = shell.children;
    expect(boundary.ErrorBoundary).toBe(RouteError);
    expect(boundary.children.length).toBeGreaterThan(5);""","""    const shell = routes[0]!;
    expect(shell.children).toHaveLength(1);
    const boundary = shell.children[0]!;
    expect(boundary.ErrorBoundary).toBe(RouteError);
    expect(boundary.children.length).toBeGreaterThan(5);""")
open(p,'w' … [143 more chars]
```

<details><summary>result</summary>

```
Checking formatting...
All matched files use Prettier code style!
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && pkill -f "PORT=3001" ; fuser -k 3001/tcp 2>/dev/null; npm run build >/dev/null 2>&1 && (PORT=3001 npm start >/tmp/server.log 2>&1 &); sleep 6; cd /tmp/rv && node t.js 2>&1 | grep -v console;
```

<details><summary>result</summary>

```
533restaurant link: /restaurants/the-golden-coop
1 stale chunk url: http://localhost:3001/restaurants/the-golden-coop
1 body: Skip to content | Couldn't load this page | We couldn't load this page | The app may have just been updated. Reloading usually fixes it. | Reload
2 offline body: Skip to content | You're offline. Some info may be out of date. | Couldn't load this page | You're offline | Che … [195 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git add apps/web/src/app && git commit -q -m "fix(web): show a reload screen when a screen fails to load

A lazy screen whose chunk can't be fetched (offline, or a tab older than
the last deploy) crashed to React Router's default error page and lost the
app shell. Screens now sit under an ErrorBoundary that keeps the shell and
offers a reload, which also picks up the new index.html after a deploy.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && git log --oneline -1
```

<details><summary>result</summary>

```
b1c48dc fix(web): show a reload screen when a screen fails to load
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web/src && cat main.tsx app/App.tsx | head -60
```

<details><summary>result</summary>

```
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import './styles/global.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
import { QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { RouterProvider } from 'react-router';
import { cr … [376 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web/src && cat > app/router.tsx <<'EOF'
/** Route map (SPEC §4). Screens are URL-driven so Back, deep links and filters all work. */
import { createBrowserRouter } from 'react-router';
import { HomeScreen } from '../features/home/HomeScreen';
import { AppShell } from './AppShell';
import { RouteError } from './RouteError';

/** Browse screens show the cart bar while the cart has items. */
const browse = { cartBar: true };

/*
 * Home is in the main bundle because most visits start there. Every other screen
 * is its own chunk, fetched the first time … [3852 more chars]
```

<details><summary>result</summary>

```
apps/web/src/app/App.tsx    |   6 ++-
 apps/web/src/app/router.tsx | 120 +++++++++++++++++++++-----------------------
 2 files changed, 61 insertions(+), 65 deletions(-)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && (npm test >/tmp/unit.log 2>&1; echo unit $?; grep -E "Tests|Test Files" /tmp/unit.log); fuser -k 3001/tcp 2>/dev/null; npm run build >/dev/null 2>&1 && (PORT=3001 npm start >/tmp/server.log 2>&1 &); sleep 6; cd /tmp/rv && node t.js 2>&1 | grep -v console
```

<details><summary>result</summary>

```
unit 0
 Test Files  1 passed (1)
      Tests  6 passed (6)
 Test Files  7 passed (7)
      Tests  77 passed (77)
 Test Files  27 passed (27)
      Tests  107 passed (107)
  6068restaurant link: /restaurants/the-golden-coop
1 stale chunk url: http://localhost:3001/restaurants/the-golden-coop
1 body: Skip to content |  | 🍗 | 🍗 | 🍗 | 🍗 | 4.9 | Rated 4.9 out of 5 | Free | Free delivery | 20–25 min | D … [522 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && npx prettier --check . >/dev/null && echo fmt ok; npx eslint . >/dev/null && echo lint ok; PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium npm run e2e -- --trace off --reporter=line 2>&1 | grep -E "^\s+[0-9]+ (passed|failed|skipped|flaky)|✘" | head
```

<details><summary>result</summary>

```
fmt ok
lint ok
  3 skipped
  61 passed (27.6s)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git add apps/web/src/app && git commit -q -m "perf(web): fetch every screen's chunk once the app is idle

The router waited on the network for a screen's chunk on the first tap,
with nothing on screen to show it, so on a slow phone the tap looked
ignored. After the first render the app now fetches the screen chunks
(about 20 KB compressed) while idle, which also lets screens open after
the phone goes offline.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && git fetch -q … [147 more chars]
```

<details><summary>result</summary>

```
46368ca docs: list the steps to a mobile Lighthouse 100 as future improvements
89d5c4e perf(web): fetch every screen's chunk once the app is idle
b1c48dc fix(web): show a reload screen when a screen fails to load
46368ca docs: list the steps to a mobile Lighthouse 100 as future improvements
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && R=repos/mdhirsch13/claude-customer-food-app/pulls/23/comments
gh api $R/4836978048/replies -f body=$'Fixed in b1c48dcbe: screens now sit under a pathless route with `ErrorBoundary: RouteError`, which keeps the shell and shows "You\'re offline" or "We couldn\'t load this page" with a Reload button. Checked against the production build: the offline tap and a 404\'d chunk both show it with the offline banner still in place. `RouteError.test.tsx` covers a rejected `lazy` and checks every screen is under the boundary.\n\n---\n_Generated by [Claude Code](htt … [526 more chars]
```

<details><summary>result</summary>

```
https://github.com/mdhirsch13/claude-customer-food-app/pull/23#discussion_r4837002397
https://github.com/mdhirsch13/claude-customer-food-app/pull/23#discussion_r4837002548
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git rev-parse b1c48dc 89d5c4e; git worktree remove --force /tmp/main-wt; fuser -k 3001/tcp 3002/tcp 2>/dev/null; echo
```

<details><summary>result</summary>

```
b1c48dcc2c91a71049ec16ea3984344c6512ad73
89d5c4e4115c274faa0ef0da0b9ecbee9664f04e
  6726   777
```

</details>

**Claude:** Wrong hash prefix in the first reply; fixing it.

`Bash`

```
cd /home/user/claude-customer-food-app && gh api -X PATCH repos/mdhirsch13/claude-customer-food-app/pulls/comments/4837002397 -f body=$'Fixed in b1c48dc: screens now sit under a pathless route with `ErrorBoundary: RouteError`, which keeps the shell and shows "You\'re offline" or "We couldn\'t load this page" with a Reload button. Checked against the production build: the offline tap and a 404\'d chunk both show it with the offline banner still in place. `RouteError.test.tsx` covers a rejected `lazy` and checks every screen is under the boundary.\n\n---\n_Generated by [Claude Code](https://clau … [37 more chars]
```

<details><summary>result</summary>

```
Fixed in b1c48dc: screens now
```

</details>

_Checklist:_

```
Review route splitting PR

✓ Read the PR and its diff
✓ Check lazy-chunk loading, errors, focus and transitions
✓ Build and run tests (unit + e2e)
✓ Report findings by severity
✓ Post findings as PR comments
✓ Fix: error screen when a screen fails to load (+ test)
✓ Fix: fetch screen chunks while idle
✓ Check, push, reply under each comment with its commit
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude → Maxwell:**

> Both fixes are pushed to [PR 23](https://github.com/mdhirsch13/claude-customer-food-app/pull/23), and each comment has a reply naming its commit.
>
> - **b1c48dc:** when a screen can't load, an error screen with a Reload button now appears inside the app, so the top bar and offline banner stay. It has a new unit test.
> - **89d5c4e:** once the app is idle, it fetches all the screen chunks. First taps now switch screens at once, and screens still open after going offline.
>
> I checked both on the production build. Unit tests, lint and format pass, and e2e is 61 passed, 3 skipped. The PR author can now verify and update the PR description.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

`set_thread_resolved`

```
{
 "resolved": true
}
```

<details><summary>result</summary>

```
{"thread_id":"cmsg_…","resolved":true,"resolved_at":"2026-12-08T06:50:08Z","transitioned":true}
```

</details>

<details><summary>result</summary>

```
Acknowledged — no reply sent.
```

</details>
