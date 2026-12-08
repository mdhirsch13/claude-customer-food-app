# Review security headers PR

_2026-12-08 19:53 to 2026-12-08 20:10 UTC_

**Maxwell** (quoted by the coordinator):

> Spin up reviews for each one.

_Coordinator note:_

> Independently review https://github.com/mdhirsch13/claude-customer-food-app/pull/28 (basic security headers and a request body limit; the repo is going public soon). Check that the CSP doesn't break images, fonts, view transitions or the dev server. It came from the codebase review (doc: [private review doc link]). Same process as earlier review threads: list findings by severity, then ask Maxwell with a decision card whether to post them as PR comments and push fixes. If he approves, push one fix commit per finding and reply under each comment naming the commit. Cloud e2e: PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome.

_Message from another session:_

> Review security headers PR

_Checklist:_

```
Review security headers PR

✱ Read the PR diff and context
○ Check CSP against images, fonts, view transitions, dev server
○ Run tests and e2e
○ Post findings by severity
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
/channel_private/MEMORY.md  (587 bytes, updated 2026-12-08T15:52:00.142376+00:00)
  Project memory index
/channel_private/ai-photos.md  (3691 bytes, updated 2026-12-08T15:33:01.252901+00:00)
  Status of the AI-generated images PR, the carousel category rule, paused e2e fla…
/channel_private/codebase-review.md  (1208 bytes, updated 2026-12-08T19:34:01.760614+00:00)
  Findings after PR 26, Maxwell's … [730 more chars]
```

</details>

`Bash`

```
cd /home/user && ls; gh api repos/mdhirsch13/claude-customer-food-app/pulls/28 --jq '{title,head:.head.ref,base:.base.ref,body,state}'
```

<details><summary>result</summary>

```
claude-customer-food-app
{"base":"main","body":"\u003c!-- claude-projects-attribution: {\"github_login\":\"mdhirsch13\"} --\u003e\n_Requested by **Maxwell** · [project thread]([project thread link])_\n\nSecond fix from the whole-codebase review (Low 2 and Low 3). Server only; the app looks and works t … [1821 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin claude/project-thread-282qbx-hardening main && git checkout -q -B review28 FETCH_HEAD 2>/dev/null; git checkout -q -B review28 origin/claude/project-thread-282qbx-hardening && git log --oneline origin/main..HEAD && git diff origin/main...HEAD --stat && git diff origin/main...HEAD -- apps/server
```

<details><summary>result</summary>

```
6ace940 docs(server): say at the reseed that it drops the orders too
55a516e feat(server): security headers on every response, and a 64 KB body limit
 README.md                                 |  4 ++-
 apps/server/src/app.ts                    |  4 +++
 apps/server/src/http/hardening.ts         | 47 +++++++++++++++++++++++++++++++
 apps/server/src/http/static.test.ts       | 14 +++++++++
 apps/se … [6212 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && cat apps/web/index.html; grep -rn "http[s]*://" apps/web/src --include=*.ts* --include=*.css | grep -v test | head -20; sed -n 1,80p apps/server/src/http/static.ts; cat apps/web/vite.config.ts; grep -rn "style=\|innerHTML\|eval(\|new Function\|startViewTransition\|@font-face\|url(" apps/web/src --include=*.tsx --include=*.ts --include=*.css | grep -v test | head -30
```

<details><summary>result</summary>

```
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#ffffff" />
    <meta name="description" content="Order food from restaurants near you." />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <title>Food App</title>
  </head> … [10791 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -rln "font-face\|fontsource\|fonts.googleapis" apps/web/src apps/web/package.json apps/web/index.html; grep -rn "fontsource\|\"motion\|framer" apps/web/package.json; grep -rn "blob:\|createObjectURL\|data:image\|navigator.share\|clipboard\|geolocation\|Worker(" apps/web/src | grep -v test | head; cat apps/server/src/http/errors.ts | head -60; cat package.json | grep -A15 '"scripts"'
```

<details><summary>result</summary>

```
apps/web/src/styles/global.css
apps/web/package.json
apps/web/package.json:15:    "@fontsource/sen": "^5.3.0",
apps/web/src/lib/hooks.ts:32:    if (navigator.share) {
apps/web/src/lib/hooks.ts:34:        await navigator.share({ title, url });
apps/web/src/lib/hooks.ts:41:      await navigator.clipboard.writeText(url);
import type { ApiErrorBody, ErrorCode } from '@food/shared';
import type { Conte … [2242 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -rn "ScrollRestoration\|ErrorCode\b" apps/web/src packages/shared/src | grep -v test | head; grep -n "ErrorCode" -A3 packages/shared/src/*.ts | head; (npm ci --silent >/dev/null 2>&1 && npm run build >/tmp/build.log 2>&1; echo build=$?); cat apps/web/dist/index.html; grep -o 'url(data:[^)]\{0,60\}' apps/web/dist/assets/*.css | head; ls apps/web/dist/assets | grep -c woff2
```

<details><summary>result</summary>

```
apps/web/src/app/AppShell.tsx:2:import { Outlet, ScrollRestoration, useLocation } from 'react-router';
apps/web/src/app/AppShell.tsx:99:      <ScrollRestoration />
apps/web/src/api/client.ts:6:import { ApiErrorBody, type ErrorCode } from '@food/shared';
apps/web/src/api/client.ts:15:    readonly code: ErrorCode | 'NETWORK' | 'TIMEOUT',
packages/shared/src/cart.ts:7:import { ErrorCode } from './err … [1507 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 1,16p packages/shared/src/errors.ts; f=$(grep -rl "function ScrollRestoration" node_modules/react-router/dist/development/*.mjs | head -1); grep -n "function ScrollRestoration" -A40 $f | grep -n "remixContext\|dangerouslySetInnerHTML\|return null\|isSpaMode\|ssr"
```

<details><summary>result</summary>

```
import { z } from 'zod';

/** Every non-2xx response has this shape (SPEC §6). */
export const ErrorCode = z.enum([
  'VALIDATION',
  'NOT_FOUND',
  'ITEM_SOLD_OUT',
  'RESTAURANT_CLOSED',
  'PRICE_CHANGED',
  'OPTION_UNAVAILABLE',
  'MIXED_RESTAURANTS',
  'FULFILLMENT_UNAVAILABLE',
  'SIMULATED_FAILURE',
  'INTERNAL',
]);
export type ErrorCode = z.infer<typeof ErrorCode>;
ugrep: warning: node_mod … [67 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && f=$(grep -rl "function ScrollRestoration" --include=*.mjs node_modules/react-router/dist apps/web/node_modules/react-router/dist 2>/dev/null | head -3); echo $f; for x in $f; do grep -n "function ScrollRestoration(" -A45 $x | grep "remixContext\|dangerouslySetInnerHTML\|return null\|isSpaMode\|ssr\|nonce" ; done
```

<details><summary>result</summary>

```
(Bash completed with no output)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -rl "function ScrollRestoration" node_modules/react-router/ 2>/dev/null | head -3; grep -rn "function ScrollRestoration" -A45 $(grep -rl "function ScrollRestoration" node_modules/react-router/dist | grep -v '\.d\.' | head -1) | grep "remixContext\|dangerouslySetInnerHTML\|return null\|isSpaMode\|nonce"
```

<details><summary>result</summary>

```
node_modules/react-router/dist/development/lib/dom/lib.d.ts
node_modules/react-router/dist/development/lib/dom/lib.js
node_modules/react-router/dist/production/lib/dom/lib.js
node_modules/react-router/dist/development/lib/dom/lib.js-548-	let remixContext = React$1.useContext(FrameworkContext);
node_modules/react-router/dist/development/lib/dom/lib.js-557-		if (!remixContext || !getKey) return null … [505 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && npm test -w @food/server 2>&1 | tail -5; ls e2e* apps/e2e 2>/dev/null; cat apps/e2e/playwright.config.ts 2>/dev/null | head -50
```

<details><summary>result</summary>

```
Test Files  8 passed (8)
      Tests  93 passed (93)
   Start at  19:54:02
   Duration  2.22s (tests 54%, transform 26%, import 19%, worker 1%)

apps/e2e:
package.json
playwright.config.ts
tests
tsconfig.json
import { defineConfig, devices } from '@playwright/test';

const PORT = 4310;

/**
 * Runs against the production build served by the API (`npm start`), on a
 * fresh in-memory database, so e … [1219 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome npm run e2e -- --trace off > /tmp/e2e.log 2>&1; tail -8 /tmp/e2e.log
```

<details><summary>result</summary>

```
✓  68 [desktop] › tests/order.spec.ts:4:1 › browse, add to cart, place an order and follow it (1.8s)
  ✓  69 [desktop] › tests/order.spec.ts:36:1 › changing the quantity in the cart updates the total (1.1s)
  ✓  70 [desktop] › tests/search.spec.ts:4:1 › search from Home, see suggestions, then all results (702ms)
  ✓  71 [desktop] › tests/search.spec.ts:20:1 › a suggestion opens its page (1.1s)
  ✓ … [156 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && (PORT=4320 DATABASE_FILE=':memory:' npm start -w @food/server >/tmp/prod.log 2>&1 &) ; sleep 4; curl -sI localhost:4320/ | sed -n 1,30p; echo; curl -sI "localhost:4320/assets/$(ls apps/web/dist/assets | grep woff2 | head -1)" | grep -i "content-type\|cross-origin\|content-security"; ls apps/web/src/features
```

<details><summary>result</summary>

```
HTTP/1.1 200 OK
cache-control: no-cache
content-length: 606
content-security-policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
content-type: text/html; charset=utf-8
cross-origin-opener-policy: same-origin
cross-origin- … [1013 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -n "path:" apps/web/src/app/*.tsx | head -30; curl -s localhost:4320/api/restaurants | head -c 400; echo; curl -s localhost:4320/api/restaurants | grep -o '"id":"[^"]*"' | head -3
```

<details><summary>result</summary>

```
apps/web/src/app/RouteError.test.tsx:30:              { path: '/', element: <p>Home</p> },
apps/web/src/app/RouteError.test.tsx:32:                path: '/broken',
apps/web/src/app/router.tsx:59:          { path: '/', handle: browse, element: <HomeScreen /> },
apps/web/src/app/router.tsx:60:          { path: '/search', handle: browse, lazy: screens.search },
apps/web/src/app/router.tsx:61: … [1170 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 1,40p apps/e2e/tests/order.spec.ts; grep -rn "startViewTransition\|viewTransition" apps/web/src --include=*.tsx --include=*.ts | grep -v test | head -5
```

<details><summary>result</summary>

```
import { expect, test } from '@playwright/test';
import { PANSI, quickAdd } from './helpers';

test('browse, add to cart, place an order and follow it', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('link', { name: /Pansi Restaurant/ })
    .first()
    .click();
  await expect(page.getByRole('heading', { level: 1, name: 'Pansi Restaurant' })).toBeVisible();

  await pa … [1614 more chars]
```

</details>

`Bash`

```
mkdir -p /tmp/csp && cat > /tmp/csp/crawl.cjs <<'EOF'
const { chromium, devices } = require('playwright');
const base = process.argv[2];
(async () => {
  const browser = await chromium.launch();
  const all = [];
  for (const [name, opts] of [['phone', devices['iPhone 13']], ['desktop', { viewport: { width: 1280, height: 800 } }]]) {
    const ctx = await browser.newContext(opts);
    await ctx.addInitScript(() => document.addEventListener('securitypolicyviolation', e => console.log('CSPV', e.violatedDirective, e.blockedURI, e.sourceFile, e.lineNumber)));
    const page = await ctx.newPage(); … [2232 more chars]
```

<details><summary>result</summary>

```
[
 [
  "phone",
  [
   "CSPV script-src eval http://localhost:4320/assets/index-D4XTJBi2.js 10",
   "fonts loaded: 2",
   "STEP filters? locator.click: Timeout 30000ms exceeded.",
   "CSPV script-src eval http://localhost:4320/assets/index-D4XTJBi2.js 10",
   "CSPV script-src eval http://localhost:4320/assets/index-D4XTJBi2.js 10",
   "CSPV script-src eval http://localhost:4320/assets/index-D4XTJB … [858 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && f=apps/web/dist/assets/index-D4XTJBi2.js; sed -n 10p $f | grep -o '.\{150\}new Function.\{120\}' | head -3; grep -rn "allowsEval\|jitless" node_modules/zod/v4/core/*.js | head -5
```

<details><summary>result</summary>

```
node_modules/zod/v4/core/schemas.js:1194:    const jit = !core.globalConfig.jitless;
node_modules/zod/v4/core/schemas.js:1195:    const allowsEval = util.allowsEval;
node_modules/zod/v4/core/schemas.js:1196:    const fastEnabled = jit && allowsEval.value; // && !def.catchall;
node_modules/zod/v4/core/schemas.js:1211:        if (jit && fastEnabled && ctx?.async === false && ctx.jitless !== true) { … [92 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 215,235p node_modules/zod/v4/core/util.js; sed -n 10p apps/web/dist/assets/index-D4XTJBi2.js | grep -o '.\{80\}Function(.\{60\}' | head; grep -rn "from 'zod'\|z.config" apps/web/src packages/shared/src | grep -v test | head
```

<details><summary>result</summary>

```
export function isObject(data) {
    return typeof data === "object" && data !== null && !Array.isArray(data);
}
export const allowsEval = /* @__PURE__*/ cached(() => {
    // Skip the probe under `jitless`: strict CSPs report the caught `new Function` as a `securitypolicyviolation` even though the throw is swallowed.
    if (globalConfig.jitless) {
        return false;
    }
    // @ts-ignore … [860 more chars]
```

</details>

`Bash`

```
cat > /tmp/csp/imgs.cjs <<'EOF'
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto(process.argv[2] + '/restaurants/rose-garden'); await p.waitForTimeout(2000);
  console.log(await p.evaluate(() => [...document.images].filter(i => !i.naturalWidth).map(i => [i.src, i.loading, i.complete])));
  await b.close();
})();
EOF
cd /tmp && node /tmp/csp/imgs.cjs http://localhost:4320
```

<details><summary>result</summary>

```
[
  [
    'http://localhost:4320/images/dishes/rose-garden/cobb-salad.webp?v=980d4878eb',
    'lazy',
    false
  ],
  [
    'http://localhost:4320/images/dishes/rose-garden/fountain-soda.webp?v=0e8f5f73c8',
    'lazy',
    false
  ]
]
Shell cwd was reset to /home/user
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git diff origin/main...HEAD -- README.md docs/SPEC.md; grep -rn "import .*\.\(png\|svg\|webp\|jpg\)" apps/web/src | grep -v test | head
```

<details><summary>result</summary>

```
diff --git a/README.md b/README.md
index 3a59624..feb5423 100644
--- a/README.md
+++ b/README.md
@@ -61,6 +61,8 @@ $env:APP_ENV='production'; npm run build  # PowerShell
 
 Lighthouse's best-practices check "Page has valid source maps" fails on a production build for that reason. That is expected; it passes on any other build.
 
+Every response carries browser security headers (a Content Security … [6805 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && (DATABASE_FILE=/tmp/dev.db npm run dev >/tmp/dev.log 2>&1 &); sleep 10; sed -i 's#/restaurants/rose-garden#/#' /tmp/csp/imgs.cjs; cd /tmp && node /tmp/csp/crawl.cjs http://localhost:5173 2>&1 | head -30
```

<details><summary>result</summary>

```
[
 [
  "phone",
  [
   "FAILED http://localhost:5173/api/categories net::ERR_ABORTED",
   "FAILED http://localhost:5173/api/restaurants?open=true net::ERR_ABORTED",
   "fonts loaded: 2",
   "FAILED http://localhost:5173/api/restaurants/pansi-restaurant net::ERR_ABORTED",
   "STEP filters? locator.click: Timeout 30000ms exceeded.",
   "FAILED http://localhost:5173/api/categories net::ERR_ABORTED", … [1098 more chars]
```

</details>

_Checklist:_

```
Review security headers PR

✓ Read the PR diff and context
✱ Check CSP against images, fonts, view transitions, dev server (prod build done, checking dev)
✓ Run tests and e2e (93 server tests, 68 e2e passed)
○ Post findings by severity
```

<details><summary>result</summary>

```
Status updated.
```

</details>

`Bash`

```
curl -s -o /dev/null -w "%{http_code}\n" localhost:5173/api/categories; curl -sI localhost:5173/ | grep -ic content-security; cat > /tmp/csp/dev.cjs <<'EOF'
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const fails = []; p.on('requestfailed', r => fails.push(r.url()));
  p.on('response', r => { if (r.url().includes('/api/')) fails.push('OK ' + r.status() + ' ' + r.url()); });
  await p.goto('http://localhost:5173/'); await p.waitForTimeout(4000);
  console.log(fails, await p.getByRole('link', { name: /Pansi/ }).co … [69 more chars]
```

<details><summary>result</summary>

```
200
0
[
  'OK 200 http://localhost:5173/src/api/queryClient.ts',
  'OK 200 http://localhost:5173/src/api/client.ts',
  'OK 200 http://localhost:5173/src/api/catalog.ts',
  'http://localhost:5173/api/categories',
  'http://localhost:5173/api/restaurants?open=true',
  'OK 200 http://localhost:5173/api/categories',
  'OK 200 http://localhost:5173/api/restaurants?open=true',
  'OK 200 http://localhost … [112 more chars]
```

</details>

`Bash`

```
pkill -f "tsx" ; pkill -f vite; pkill -f concurrently; grep -rn "data:\|blob:" /home/user/claude-customer-food-app/apps/web/dist/assets/*.css | head -3; echo done
```

<details><summary>result</summary>

```
done
```

</details>

_Checklist:_

```
Review security headers PR

✓ Read the PR diff and context
✓ Check CSP against images, fonts, view transitions, dev server
✓ Run tests and e2e (93 server tests, 68 e2e passed)
✓ Post findings by severity
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude asks Maxwell (decision card):** Post these 3 findings on PR 28 and push a fix for each?

> - Post and fix all 3: I comment on the PR, push one commit per finding, and reply under each comment with its commit.
> - Fix only the Medium one: I post all 3 but only push the zod fix, leaving the e2e guard and img-src as notes.
> - Post comments only: Findings go on the PR as comments and nothing is pushed.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","note":"Card posted in this thread. Keep working; end the turn with post_message or no_reply_needed as usual. The choice reaches you later as a wake. If the person answers in words instead of tapping, or the question stops mattering, close the card with close_decision (message_id below), naming the option you took."}
```

</details>

**Claude → Maxwell:**

> I reviewed [PR 28](https://github.com/mdhirsch13/claude-customer-food-app/pull/28) and found one Medium issue and two small ones. The CSP doesn't break photos, fonts, view transitions, dialogs or the dev server. Server tests (93) and e2e (68 passed, 4 skipped by design) pass.
>
> **Medium: every page load logs a CSP error.** Zod checks whether it may use `eval` by calling `new Function("")` once, and the new policy blocks that. The app still works because Zod catches it and falls back, but Chrome logs "Refused to evaluate a string as JavaScript" on every full load in the production build. Lighthouse's Best Practices check "No browser errors logged to the console" would fail, and anyone who opens devtools sees it. The PR says it found no violations, but this one shows up on the first load. The fix is one line, `z.config({ jitless: true })`, in the web app before any parsing, which skips that check.
>
> **Low: nothing would catch the next CSP break.** The e2e suite doesn't watch for CSP violations, which is how the first issue slipped through. I'd add a spec that goes through the main screens on the production build and fails on any violation.
>
> **Nit: `img-src` allows `data:` and `blob:`, but nothing uses them.** No data or blob images in the source or the built CSS, so it can be just `'self'`.
>
> I also checked a few things that turned out fine. React Router's `ScrollRestoration` adds no inline script in this setup. Fonts are served as files, not inlined. Images that looked broken were only lazy ones not yet loaded. In dev, Vite serves the page without the CSP, so CSP problems only show on `npm run preview` and in e2e, and the new spec would cover that.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

**Maxwell:**

> Chose "Post and fix all 3" on the decision card asking "Post these 3 findings on PR 28 and push a fix for each?"

**Claude → Maxwell:**

> Got it. I'll post the 3 comments on the PR now and then push one fix commit for each.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

_Checklist:_

```
Fix PR 28 findings

✱ Post 3 review comments
○ Fix: zod eval probe (jitless)
○ Fix: e2e spec that fails on CSP violations
○ Fix: img-src 'self' only
○ Run checks and e2e, reply under each comment
```

<details><summary>result</summary>

```
Status updated.
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin claude/project-thread-282qbx-hardening && git log --oneline HEAD..FETCH_HEAD; git rev-parse FETCH_HEAD; cat apps/web/src/main.tsx | head -30; grep -n "z\.\|import" apps/web/src/api/client.ts | head; ls apps/e2e/tests; sed -n 1,30p apps/e2e/tests/helpers.ts
```

<details><summary>result</summary>

```
6ace940a5c5b889535497e31779eb619f661c2d5
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import './styles/global.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
6:import { ApiErrorBody, type ErrorCode } from '@food/shared';
7:import type { z } from 'zod';
8:import { demoHe … [1081 more chars]
```

</details>

**Claude:** Post the review with 3 inline comments.

`Bash`

```
cd /home/user/claude-customer-food-app && F='

---
_Generated by [Claude Code]([claude.ai link])_' && python3 - "$F" > /tmp/review.json <<'EOF'
import json,sys
f=sys.argv[1]
c=[
 {"path":"apps/server/src/http/hardening.ts","line":19,"side":"RIGHT","body":"**Medium: every page load logs a CSP violation.** Zod 4 probes whether it may use `eval` by running `new Function(\"\")` once (`allowsEval` in `zod/v4/core/util.js`). With `script-src 'self'` that is blocked; Zod catches it and falls back, so nothing breaks, but Chrome logs *Refused to evaluate a string as JavaScript* on every full load … [1848 more chars]
```

<details><summary>result</summary>

```
6248478911
4846898085	apps/server/src/http/hardening.ts	19	**Medium: every page load logs
4846898098	apps/server/src/http/static.test.ts	152	**Low: nothing would catch the
4846898119	apps/server/src/http/hardening.ts	20	**Nit: `data:` and `blob:` are
```

</details>

**Claude:** Now fix 1.

`Bash`

```
cd /home/user/claude-customer-food-app && git checkout -q -B claude/project-thread-282qbx-hardening origin/claude/project-thread-282qbx-hardening && mkdir -p apps/web/src/lib && cat > apps/web/src/lib/zodConfig.ts <<'EOF'
/**
 * Imported first by main.tsx, before anything is parsed. Zod normally probes
 * whether it may compile parsers with `new Function`; the server's Content
 * Security Policy forbids eval, so the probe logs a CSP violation on every page
 * load. Jitless parsing skips the probe; our payloads are small, so the speed
 * difference doesn't show.
 */
import { z } from 'zod';

z. … [309 more chars]
```

<details><summary>result</summary>

```
Checking formatting...
All matched files use Prettier code style!
3
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && (PORT=4320 DATABASE_FILE=':memory:' npm start -w @food/server >/tmp/prod.log 2>&1 &) ; sleep 4; cd /tmp && node /tmp/csp/crawl.cjs http://localhost:4320 | grep -c CSPV; pkill -f tsx
```

<details><summary>result</summary>

```
0
Shell cwd was reset to /home/user
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git add -A apps/web/src && git commit -qm "fix(web): parse with zod jitless, so the CSP doesn't log an eval violation on every load

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && git log --oneline -1; sed -n 1,40p apps/e2e/tests/first-paint.spec.ts; grep -n "Filters\|filter" apps/e2e/tests/*.ts | head -5
```

<details><summary>result</summary>

```
761a7c8 fix(web): parse with zod jitless, so the CSP doesn't log an eval violation on every load
import { expect, test } from '@playwright/test';
import { isDesktop } from './helpers';

/*
 * Chrome records a first contentful paint only for content it paints at a
 * non-zero opacity. If everything on Home's first frame fades in from 0, it may
 * record none, and Lighthouse's mobile run fails with … [1214 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 140,170p apps/e2e/tests/a11y.spec.ts; grep -n "dish\|click" apps/e2e/tests/dish-open.spec.ts | head -12
```

<details><summary>result</summary>

```
test('Demo Mode panel', async ({ page }) => {
    await open(page, '/', /Hey Viome/);
    await page.getByRole('button', { name: 'Open menu' }).first().click();
    await page.getByRole('button', { name: /Demo Mode/ }).click();
    await expect(page.getByRole('dialog', { name: /Demo Mode/ })).toBeVisible();
    await expectNoViolations(page);
  });

  test('Filters', async ({ page }) => {
    awai … [1726 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 9,36p apps/e2e/tests/dish-open.spec.ts
```

<details><summary>result</summary>

```
/** Delays the dish API, then opens Margherita from Pansi and reports whether its skeleton ever showed. */
async function openMargherita(page: Page, open: (link: Locator) => Promise<void>) {
  // A realistic delay for the dish itself: well within the route's wait.
  await page.route(
    (url) => url.pathname.startsWith('/api/dishes/'),
    async (route) => {
      await new Promise((resolve) => s … [711 more chars]
```

</details>

**Claude:** Now the CSP e2e spec.

`Bash`

```
cd /home/user/claude-customer-food-app && cat > apps/e2e/tests/csp.spec.ts <<'EOF'
import { expect, test } from '@playwright/test';
import { PANSI } from './helpers';

/*
 * The server's Content Security Policy (apps/server/src/http/hardening.ts)
 * allows only this origin and no eval. A blocked script, style, font or photo
 * often breaks nothing visible, so this walks the main screens and fails on any
 * violation. `npm run dev` doesn't send the policy for pages; only this
 * production build does.
 */
test('the main screens load without any Content Security Policy violation', async ({ page … [2025 more chars]
```

<details><summary>result</summary>

```
✓  1 [phone] › tests/csp.spec.ts:11:1 › the main screens load without any Content Security Policy violation (4.0s)
  ✓  2 [desktop] › tests/csp.spec.ts:11:1 › the main screens load without any Content Security Policy violation (4.1s)

  2 passed (9.9s)
```

</details>

**Claude:** Now confirm it catches the zod violation when the fix is reverted.

`Bash`

```
cd /home/user/claude-customer-food-app && sed -i 's/^import .\/lib\/zodConfig.;$//' apps/web/src/main.tsx; sed -i "s#^import './lib/zodConfig';##" apps/web/src/main.tsx; head -2 apps/web/src/main.tsx; PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome npm run e2e -- --trace off csp --project=phone 2>&1 | grep -E "passed|failed|eval" | head -5; git checkout apps/web/src/main.tsx
```

<details><summary>result</summary>

```
import { StrictMode } from 'react';
    +   "script-src blocked eval (http://localhost:4310/assets/index-3zffGVnw.js:10)",
    +   "script-src blocked eval (http://localhost:4310/assets/index-3zffGVnw.js:10)",
    +   "script-src blocked eval (http://localhost:4310/assets/index-3zffGVnw.js:10)",
    +   "script-src blocked eval (http://localhost:4310/assets/index-3zffGVnw.js:10)",
    +   "script- … [100 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git add apps/e2e/tests/csp.spec.ts && git commit -qm "test(e2e): fail on any Content Security Policy violation across the main screens

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && sed -i "s/  imgSrc: \[\"'self'\", 'data:', 'blob:'\],/  imgSrc: [\"'self'\"],/" apps/server/src/http/hardening.ts && sed -i 's#^ \* fonts (self-hosted) and photos. Inline#&#' apps/server/src/http/hardening.ts && grep -n "imgSrc" apps/server/src/http/hardening.ts && grep -rn "data:\|blob:" … [43 more chars]
```

<details><summary>result</summary>

```
20:  imgSrc: ["'self'"],
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -i "s/      expect(csp).toContain(\"frame-ancestors 'none'\");/&\n      expect(csp).toContain(\"img-src 'self';\");/" apps/server/src/http/static.test.ts && git diff --stat && npm run check 2>&1 | tail -6
```

<details><summary>result</summary>

```
apps/server/src/http/hardening.ts   | 2 +-
 apps/server/src/http/static.test.ts | 1 +
 2 files changed, 2 insertions(+), 1 deletion(-)
   Duration  12.10s (environment 46%, tests 23%, import 11%, setup 11%, transform 8%)

Environment  jsdom was created 30 times · 14.75s total, 46% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: f … [119 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && npm run check >/tmp/check.log 2>&1; echo check=$?; grep -E "Tests +[0-9]" /tmp/check.log; git commit -qam "fix(server): img-src allows this origin only; nothing uses data: or blob: photos

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome npm run e2e -- --trace off 2>&1 | tail -3
```

<details><summary>result</summary>

```
check=0
      Tests  6 passed (6)
      Tests  93 passed (93)
      Tests  124 passed (124)

  4 skipped
  70 passed (53.9s)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin claude/project-thread-282qbx-hardening && git log --oneline HEAD..FETCH_HEAD; git push -q origin HEAD:claude/project-thread-282qbx-hardening && git log --oneline -3
```

<details><summary>result</summary>

```
13fdfba fix(server): img-src allows this origin only; nothing uses data: or blob: photos
c12ead1 test(e2e): fail on any Content Security Policy violation across the main screens
761a7c8 fix(web): parse with zod jitless, so the CSP doesn't log an eval violation on every load
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && F='

---
_Generated by [Claude Code]([claude.ai link])_'; r(){ gh api repos/mdhirsch13/claude-customer-food-app/pulls/28/comments/$1/replies -f body="$2$F" --jq .id; }
r 4846898085 "Fixed in 761a7c8: \`apps/web/src/lib/zodConfig.ts\` sets \`z.config({ jitless: true })\` and is the first import in \`main.tsx\`. The production build now loads every screen with no violation (the new CSP spec checks it)."
r 4846898098 "Fixed in c12ead1: \`apps/e2e/tests/csp.spec.ts\` walks Home, a restaurant, a dish through the view transition, the Filters dialog, ca … [358 more chars]
```

<details><summary>result</summary>

```
4846963801
4846964171
4846964480
```

</details>

_Checklist:_

```
Fix PR 28 findings

✓ Post 3 review comments
✓ Fix: zod eval probe (jitless)
✓ Fix: e2e spec that fails on CSP violations
✓ Fix: img-src 'self' only
✓ Run checks and e2e, reply under each comment
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude → Maxwell:**

> All 3 fixes are pushed to [PR 28](https://github.com/mdhirsch13/claude-customer-food-app/pull/28), one commit each, and I replied under each comment with its commit. Pages now load with no CSP errors. The new e2e spec fails if the Zod fix is taken out, so it catches this kind of problem. `npm run check` passes, and e2e has 70 passed with 4 skipped by design. The PR is ready for your review and merge.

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

**Maxwell:**

> Resolve the conflict.

**Claude → Maxwell:**

> Merging the latest main into PR 28 now and fixing the SPEC decision-log conflict.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin main claude/project-thread-282qbx-hardening && git log --oneline HEAD..origin/claude/project-thread-282qbx-hardening; git checkout -q -B claude/project-thread-282qbx-hardening origin/claude/project-thread-282qbx-hardening && git merge --no-edit origin/main 2>&1 | tail -5; git diff --name-only --diff-filter=U
```

<details><summary>result</summary>

```
Auto-merging docs/SPEC.md
CONFLICT (content): Merge conflict in docs/SPEC.md
Automatic merge failed; fix conflicts and then commit the result.
docs/SPEC.md
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -n "^<<<<<<<\|^=======\|^>>>>>>>" docs/SPEC.md; awk '/^<<<<<<</,/^>>>>>>>/' docs/SPEC.md | cut -c1-200
```

<details><summary>result</summary>

```
102:<<<<<<< HEAD
104:=======
106:>>>>>>> origin/main
<<<<<<< HEAD
| Security headers and request size (added 2026-12-08, after the codebase review). The SPEC said nothing about either. | Every response, pages, photos and API alike, gets a Content Security Policy all
=======
| Where HTTP ends and the rules begin, and what a reused idempotency key means (added 2026-12-08, after the codebase review). … [94 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
import re
p='docs/SPEC.md'; s=open(p).read()
s=re.sub(r'<<<<<<< HEAD\n(.*?\n)=======\n(.*?\n)>>>>>>> origin/main\n', lambda m: m.group(2)+m.group(1), s, flags=re.S)
open(p,'w').write(s)
EOF
grep -c "^<<<<<<<\|^>>>>>>>" docs/SPEC.md; git add docs/SPEC.md && git -c core.editor=true commit -q --no-edit && npm ci --silent >/dev/null 2>&1; npm run check >/tmp/check.log 2>&1; echo check=$?; grep -E "error|Tests +[0-9]" /tmp/check.log | head
```

<details><summary>result</summary>

```
0
check=0
      Tests  6 passed (6)
      Tests  94 passed (94)
      Tests  125 passed (125)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome npm run e2e -- --trace off 2>&1 | tail -3 && git fetch -q origin claude/project-thread-282qbx-hardening && git log --oneline HEAD..FETCH_HEAD && git push -q origin HEAD:claude/project-thread-282qbx-hardening && git log --oneline -1 && sleep 5 && gh api repos/mdhirsch13/claude-customer-food-app/pulls/28 --jq '.mergeable,.mergeable_state'
```

<details><summary>result</summary>

```
npm error location /home/user/claude-customer-food-app/apps/e2e
npm error command failed
npm error command sh -c playwright test --trace off
e5879af Merge remote-tracking branch 'origin/main' into claude/project-thread-282qbx-hardening
true
clean
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome npm run e2e -- --trace off > /tmp/e2e.log 2>&1; grep -E "passed|failed|skipped|✘|Error" /tmp/e2e.log | head -20
```

<details><summary>result</summary>

```
4 skipped
  70 passed (57.7s)
```

</details>

`memory_read`

```
{
 "path": "/channel_private/ai-photos.md"
}
```

<details><summary>result</summary>

```
[updated: 2026-12-08T15:33:01.252901+00:00] [version: 29f9805cde2a] (pass as if_version on your next memory_write to this path)
---
name: AI photos PR (closes D10) and carousel rule
description: Status of the AI-generated images PR, the carousel category rule, paused e2e flake fix
---
- 2026-12-08: Maxwell's AI images are on feature/ai-photos (his 5 commits: images, SPEC D14 row closing D10, READM … [3416 more chars]
```

</details>

**Claude → Maxwell:**

> The conflict is resolved, and [PR 28](https://github.com/mdhirsch13/claude-customer-food-app/pull/28) now merges cleanly into main. I merged main into the branch in commit e5879af. In the SPEC decision log I kept both rows, with the error-handling row from main first and the security-headers row after it. After the merge, `npm run check` passes (94 server tests). The first e2e run failed, but I lost its output before I could see which test. A rerun gave 70 passed and 4 skipped. That could be the known focus-test flake you paused, but I didn't confirm it.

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
