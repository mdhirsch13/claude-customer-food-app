# Review dish transition fix PR

_2026-12-08 07:05 to 2026-12-08 07:15 UTC_

**Maxwell** (quoted by the coordinator):

> Spin up a review on M2 part 3: Home screen.
>
> Going forward, let's spin up a review for each PR once we publish it.

**Maxwell** (quoted by the coordinator):

> Add replies to the comments telling which commit addressed the issue (and continue this pattern going forward).

**Maxwell** (quoted by the coordinator):

> Another refinement to work on: when clicking on a dish at the restaurant, the first time we experience flashing and an abrupt page transition. The second time we click on it in the same session (say, after hitting the back arrow to the restaurant page) it's smooth (on Firefox and Chrome, Safari's animation is not as smooth - as if it's a lower refresh rate).

_Coordinator note:_

> Do an independent code review of PR 24 in mdhirsch13/claude-customer-food-app: it fixes the first-tap flash on the restaurant→dish view transition (Maxwell's report attached). The dish page navigation now waits up to 400 ms for dish data and image decode before starting the view transition, and dish links prefetch on hover/focus/pointerdown; a new e2e test guards it. Maxwell asked for an independent review of every PR once published, and wants every fix replied to under its review comment naming the fixing commit (both attached). Check: behavior when the 400 ms cap is hit (slow network, offline, error), double taps and back/forward, reduced motion, browsers without View Transitions, Safari-specific smoothness concerns (can't run Safari, but review for known WebKit view-transition pitfalls like large snapshot sizes), wasted prefetch on touch scroll, and the test's reliability. Report findings by severity briefly, then post a decision card asking whether to post the findings as PR comments and push fixes. If approved, push one small fix commit per finding and reply under each comment with its commit (the PR-author thread verifies after your push).

_Message from another session:_

> Review dish transition fix PR

_Checklist:_

```
Review dish transition fix PR

✱ Read PR 24 diff and context
○ Review edge cases (timeout, double tap, back/forward, reduced motion, no VT, Safari, touch prefetch)
○ Check the e2e test's reliability
○ Report findings and ask about posting them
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
/channel_private/perf-pass.md  (3382 bytes, updated 2026-12-08T07:04:55.280763+00:00)
  Plan and status of the post-M5 perf PRs from Maxwell's Lighthouse run
/channel_private/project-workflow.md  (11125 bytes, updated 2026-12-08T05:40:17.540012+00:00)
  How Maxwell wants the food app built, whe … [218 more chars]
```

</details>

`Bash`

```
cd /home/user && ls; gh api repos/mdhirsch13/claude-customer-food-app/pulls/24 --jq '{title,head:.head.ref,base:.base.ref,body,state,user:.user.login}'; gh api "repos/mdhirsch13/claude-customer-food-app/pulls/24/files?per_page=100" --jq '.[]|"\(.filename) +\(.additions) -\(.deletions)"'
```

<details><summary>result</summary>

```
claude-customer-food-app
{"base":"main","body":"Fixes Maxwell's report: the first time in a session a dish is opened from a restaurant, the page flashes and jumps. Later opens are smooth.\n\n## Cause\n\nThe dish card's link uses a view transition. The router switched to the dish page as soon as its code was ready, before the dish data arrived. The transition captured the dish skeleton, with the ca … [3247 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin feature/perf-3-dish-transition main && git checkout -q FETCH_HEAD 2>/dev/null; git log --oneline origin/main..origin/feature/perf-3-dish-transition; git diff origin/main...origin/feature/perf-3-dish-transition
```

<details><summary>result</summary>

```
06e9f18 perf(web): fetch a dish when its link is pointed at, focused or pressed
ef3ae6f fix(web): open a dish with its content, not a skeleton mid-transition
0b73556 refactor(web): share one QueryClient so route loaders can use it
diff --git a/apps/e2e/tests/dish-open.spec.ts b/apps/e2e/tests/dish-open.spec.ts
new file mode 100644
index 0000000..ab0cf66
--- /dev/null
+++ b/apps/e2e/tests/dish-open … [13844 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && cat apps/web/src/api/queryClient.ts; grep -n "dishQuery" -A15 apps/web/src/api/catalog.ts | head -40; ls apps/web/src/features/dish; cat apps/web/src/ui/FoodImage.tsx | head -80; cat apps/web/src/features/demo/useDemoOffline.ts* 2>/dev/null | head -60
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
        // fai … [4915 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -n "useSearchParams\|setSearchParams\|FoodImage\|Loading dish\|useDish\|navigate(" apps/web/src/features/dish/*.tsx | head -30; grep -rn "view-transition\|viewTransition\|startViewTransition\|prefers-reduced-motion" apps/web/src --include=*.css --include=*.tsx --include=*.ts | grep -v test | head -30; grep -rln "routes\b\|from '../app/router'\|from './router'" apps/web/src | grep test; grep '"version"' node_modules/react-router/package.json node_modules/@tanstack/query-core/package.json
```

<details><summary>result</summary>

```
Exit code 2
apps/web/src/features/dish/DishLink.tsx:2:import { useDishLinkPrefetch } from './openDish';
apps/web/src/features/dish/DishLink.tsx:6:  return <Link to={`/dishes/${dishId}`} {...props} {...useDishLinkPrefetch(dishId)} />;
apps/web/src/features/dish/DishScreen.tsx:4:import { useDish } from '../../api/catalog';
apps/web/src/features/dish/DishScreen.tsx:6:import { FoodImage } from '../../ … [1956 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 1,160p apps/web/src/features/dish/DishScreen.tsx; sed -n 115,150p apps/web/src/styles/global.css; cat apps/web/src/app/RouteError.test.tsx | head -40; grep -n '"react-router"\|"@tanstack/react-query"' apps/web/package.json; grep -n "HydrateFallback\|hydrateFallback" -r apps/web/src
```

<details><summary>result</summary>

```
import type { DishDetail } from '@food/shared';
import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { useDish } from '../../api/catalog';
import { useDocumentTitle } from '../../lib/hooks';
import { FoodImage } from '../../ui/FoodImage';
import { RestaurantMeta } from '../../ui/RestaurantMeta';
import { LoadingRegion, Skeleton } from '../../ui/Skel … [7166 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 1,58p apps/web/src/app/router.tsx; grep -rn "useNavigation\|navigation.state" apps/web/src | head; ls apps/web/public 2>/dev/null | head; grep -rn "image" apps/server/src/db/seed* 2>/dev/null | head -3; ls apps/server/src
```

<details><summary>result</summary>

```
/** Route map (SPEC §4). Screens are URL-driven so Back, deep links and filters all work. */
import { createBrowserRouter } from 'react-router';
import { queryClient } from '../api/queryClient';
import { dishLoader } from '../features/dish/openDish';
import { HomeScreen } from '../features/home/HomeScreen';
import { AppShell } from './AppShell';
import { RouteError } from './RouteError';

/** Brow … [2068 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && node -v && npm ci --no-audit --no-fund >/tmp/ci.log 2>&1; tail -3 /tmp/ci.log; cat package.json | grep -A15 '"scripts"'; ls apps/e2e; cat apps/e2e/playwright.config.ts | head -50
```

<details><summary>result</summary>

```
v22.23.5
npm notice Changelog: https://github.com/npm/cli/releases/tag/v12.2.3
npm notice To update run: npm install -g npm@12.2.3
npm notice
  "scripts": {
    "dev": "concurrently -n api,web -c blue,magenta \"npm run dev -w @food/server\" \"npm run dev -w @food/web\"",
    "dev:phone": "concurrently -n api,web -c blue,magenta \"npm run dev -w @food/server\" \"npm run dev -w @food/web -- --host\" … [2028 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && export PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium; ls /opt/pw-browsers/; timeout 500 npm run e2e -- dish-open --repeat-each=10 --trace off --reporter=line 2>&1 | tail -15
```

<details><summary>result</summary>

```
chromium
chromium-1243
chromium_headless_shell
chromium_headless_shell-1243
ffmpeg-1011
headless_shell_as_downloaded
network-process-on-tmp.sh
[7/20] [phone] › tests/dish-open.spec.ts:9:1 › a dish opens with its content, not a skeleton, the first time
[8/20] [phone] › tests/dish-open.spec.ts:9:1 › a dish opens with its content, not a skeleton, the first time
[9/20] [phone] › tests/dish-open.spec.t … [1319 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -n "active\|pressed" apps/web/src/features/catalog/DishCard.module.css apps/web/src/features/search/SearchSuggestions.module.css | head
```

<details><summary>result</summary>

```
apps/web/src/features/catalog/DishCard.module.css:35:.link:active {
apps/web/src/features/catalog/DishCard.module.css:95:.add:active .addCircle {
```

</details>

_Checklist:_

```
Review dish transition fix PR

✓ Read PR 24 diff and context
✓ Review edge cases (timeout, double tap, back/forward, reduced motion, no VT, Safari, touch prefetch)
✓ Check the e2e test's reliability (20 of 20 repeats passed)
✓ Report findings and ask about posting them
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude asks Maxwell (decision card):** Post these PR 24 review findings as comments and push fixes?

> - Post and fix all four: I comment on PR 24, push one small commit per finding, and reply under each comment with its commit.
> - Post and fix only the two Mediums: I comment and fix the stale-cache wait and the deep-link blank page; the Lows stay as notes here.
> - Don't post: Nothing goes on GitHub; the findings stay in this thread.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","note":"Card posted in this thread. Keep working; end the turn with post_message or no_reply_needed as usual. The choice reaches you later as a wake. If the person answers in words instead of tapping, or the question stops mattering, close the card with close_decision (message_id below), naming the option you took."}
```

</details>

**Claude → Maxwell:**

> I reviewed [PR 24](https://github.com/mdhirsch13/claude-customer-food-app/pull/24). It fixes the first-tap flash as described, and I found no High issues. I ran the new e2e test 20 times across phone and desktop, and it passed all 20.
>
> **Medium**
> 1. **Old cached dishes still wait for the network.** The loader uses `fetchQuery`, which refetches once a cached dish is more than 5 minutes old. Going back or forward to a dish, or reopening one later, then waits up to 400 ms even though its data is already there. The same happens offline. Fix: switch to `ensureQueryData` with `revalidateIfStale`.
> 2. **A shared dish link stays blank longer.** On first load the router runs the loader before it shows anything, because `HydrateFallback` is null. A deep link now shows a blank page for up to 400 ms more, with no top bar. There's no transition to protect on first load, so the loader should skip the wait there. I worked this out from how React Router behaves and didn't measure it.
>
> **Low**
> 3. **The test only covers the hover path.** Playwright's click hovers first, so the dish is already being fetched before the tap, and the phone project also clicks rather than taps. A case that opens the dish without hovering would test the 400 ms wait itself.
> 4. **Some prefetches are wasted.** On a phone, the start of every scroll fires the prefetch for the card under your finger, and a mouse moving across the grid fetches every dish it passes over. Each is only a small cached JSON request for now. A short hover delay, plus ignoring touch on hover, would stop most of them.
>
> **Not issues:** a 400 ms timeout, errors, double taps, reduced motion and browsers without view transitions all fall back cleanly. **Safari:** the hero picture's view transition animates its width and height, which runs on the main thread, and that's a likely cause of the choppy look. This PR doesn't change that, so it's worth checking on your Mac once real photos are in.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

**Claude:** I reviewed PR 24. It fixes the first-tap flash as described, and I found no High issues. I ran the new e2e test 20 times on phone and desktop, and it passed every time.

**Medium**
1. **Older cached dishes still wait for the network.** After a dish has been in the cache for 5 minutes, opening it again waits up to 400 ms while it's fetched again, even though the data is already there. This happens on back/forward, on reopening a dish, and when offline. The fix is a small change to how the route reads the cache.
2. **A shared dish link stays blank for longer.** When someone opens a dish link directly, the page now stays blank, without the top bar, for up to 400 ms more. There's no transition to protect on first load, so the route should skip the wait there. I worked this out from how React Router handles the first load and didn't measure it.

**Low**
3. **The test only checks the hover path.** The test's click hovers over the link first, so the dish starts loading before the tap. The phone version also clicks rather than taps. A case that opens the dish without hovering would test the 400 ms wait itself.
4. **Some prefetches are wasted.** On a phone, starting a scroll fetches the dish under your finger, and a mouse moving across the grid fetches every dish it passes. Each is only a small request for now. A short delay before fetching on hover, and ignoring hover on touch screens, would stop most of them.

**Checked and fine:** hitting the 400 ms limit, errors, double taps, reduced motion, and browsers without view transitions all fall back cleanly.

**Safari:** when the dish picture grows into the dish page, the animation changes its width and height. Animations like that run on the browser's main thread and are a likely cause of the choppy look. This PR doesn't change that, so it's worth checking on your Mac once real photos are in.

I've put a card in this thread asking whether to post these as PR comments and push one fix commit for each. If you say yes, I'll reply under each comment with the commit that fixes it.

**Maxwell:**

> Chose "Post and fix all four" on the decision card asking "Post these PR 24 review findings as comments and push fixes?"

**Claude → Maxwell:**

> I'll post the four comments on PR 24 now, then push one fix commit for each and reply under each comment with its commit.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

_Checklist:_

```
Fix PR 24 review findings

✱ Post four review comments on PR 24
○ Fix 1: use cached dish even when stale
○ Fix 2: skip the wait on first load
○ Fix 3: e2e case without hover
○ Fix 4: hover-intent prefetch, no touch hover
○ Run checks and e2e, push
○ Reply under each comment with its commit
```

<details><summary>result</summary>

```
Status updated.
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin feature/perf-3-dish-transition && git checkout -q -B feature/perf-3-dish-transition origin/feature/perf-3-dish-transition && git log --oneline -1 && grep -n "" apps/web/src/features/dish/openDish.ts | sed -n 38,60p; grep -n "loader:" apps/web/src/app/router.tsx; grep -n "click()" apps/e2e/tests/dish-open.spec.ts
```

<details><summary>result</summary>

```
06e9f18 perf(web): fetch a dish when its link is pointed at, focused or pressed
38: */
39:export function dishLoader(queryClient: QueryClient) {
40:  return async ({ params }: LoaderFunctionArgs): Promise<null> => {
41:    if (params.dishId) {
42:      await Promise.race([
43:        prefetchDish(queryClient, params.dishId),
44:        new Promise((resolve) => setTimeout(resolve, DISH_OPEN_BUDGET_ … [648 more chars]
```

</details>

`Bash`

```
cd /tmp && cat > review.json <<'EOF'
{
  "commit_id": "06e9f18COMMIT",
  "event": "COMMENT",
  "body": "Independent review of the dish transition fix. It fixes the first-tap flash as described; no High findings. The new e2e test passed 20 of 20 repeats (phone + desktop). Two Medium and two Low findings inline. Checked and fine: hitting the 400 ms budget, fetch errors, double taps, reduced motion, browsers without view transitions.\n\nSafari note (no change needed in this PR): the `dish-image` view-transition group animates width/height, which runs on the main thread and is a likely cause of th … [2862 more chars]
```

<details><summary>result</summary>

```
6235828284
4837178508 apps/web/src/features/dish/openDish.ts:43 **Medium: a stale cached dish still wait
4837178517 apps/web/src/app/router.tsx:67 **Medium: a deep link to a dish stays bl
4837178525 apps/e2e/tests/dish-open.spec.ts:30 **Low: the test only covers the hover-pr
4837178531 apps/web/src/features/dish/openDish.ts:59 **Low: incidental prefetches.** On touch
Shell cwd was reset to /home/u … [3 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 58,120p apps/web/src/app/router.tsx; grep -n "DishResponse\|^import" apps/web/src/api/catalog.ts | head
```

<details><summary>result</summary>

```
children: [
          { path: '/', handle: browse, element: <HomeScreen /> },
          { path: '/search', handle: browse, lazy: screens.search },
          { path: '/results', handle: browse, lazy: screens.results },
          { path: '/categories', handle: browse, lazy: screens.categories },
          { path: '/restaurants/:restaurantId', handle: browse, lazy: screens.restaurant },
          { … [1534 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/web/src/features/dish/openDish.ts'
s=open(p).read()
s=s.replace("""export function prefetchDish(queryClient: QueryClient, dishId: string): Promise<void> {
  return queryClient
    .fetchQuery(dishQuery(dishId))
    .then(({ dish }) => (dish.image.url ? decodeImage(dish.image.url) : undefined))
    .catch(() => {});
}
""","""export function prefetchDish(queryClient: QueryClient, dishId: string): Promise<void> {
  return withPicture(queryClient.fetchQuery(dishQuery(dishId)));
}

/** Waits for a dish's picture to be decoded too. … [1677 more chars]
```

<details><summary>result</summary>

```
Test Files  1 passed (1)
      Tests  5 passed (5)
   Start at  07:10:54
   Duration  1.54s (environment 77%, transform 8%, setup 7%, import 6%, tests 1%)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git stash push apps/web/src/features/dish/openDish.ts -q && (cd apps/web && timeout 60 npx vitest run src/features/dish/openDish.test.ts 2>&1 | grep -E "✓|×|FAIL|Tests" | head); git stash pop -q && git status --short
```

<details><summary>result</summary>

```
Tests  5 passed (5)
 M apps/web/src/features/dish/openDish.test.ts
 M apps/web/src/features/dish/openDish.ts
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/web/src/features/dish/openDish.test.ts'
s=open(p).read()
s=s.replace("""    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(() => new Promise(() => {}));
    const queryClient = createQueryClient();
    queryClient.setQueryData(
      catalogKeys.dish('p'),
      { dish: { ...pizza, image: { url: null, alt: '' } } },
      { updatedAt: Date.now() - 60 * 60_000 },
    );
    await expect(dishLoader(queryClient)(args('p'))).resolves.toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1);""","""    vi … [789 more chars]
```

<details><summary>result</summary>

```
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
      Tests  1 failed | 4 passed (5)
      Tests  5 passed (5)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && npx prettier --write apps/web/src/features/dish/openDish*.ts >/dev/null && npx eslint apps/web/src/features/dish/ && git add -A apps/web/src/features/dish && git commit -q -m "fix(web): open a stale cached dish at once instead of waiting on a refetch

The dish loader used fetchQuery, which waits for a refetch once the cached
dish is past staleTime, so Back/Forward or reopening a dish after 5 minutes
(or offline) waited up to 400 ms despite cached data. ensureQueryData with
revalidateIfStale returns the cache at once and refreshes in the background.

Co … [150 more chars]
```

<details><summary>result</summary>

```
c8ba323 fix(web): open a stale cached dish at once instead of waiting on a refetch
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
import re
p='apps/web/src/features/dish/openDish.ts'
s=open(p).read()
s=s.replace("""export function dishLoader(queryClient: QueryClient) {
  return async ({ params }: LoaderFunctionArgs): Promise<null> => {
    if (params.dishId) {""","""export function dishLoader(queryClient: QueryClient, isFirstLoad = () => !appRendered) {
  return async ({ params }: LoaderFunctionArgs): Promise<null> => {
    // A deep link has no transition to protect, and the page stays blank
    // until loaders settle, so it shows the screen's skeleton at once … [494 more chars]
```

<details><summary>result</summary>

```
import { QueryClientProvider } from '@tanstack/react-query';
import { useEffect } from 'react';
import { RouterProvider } from 'react-router';
import { queryClient } from '../api/queryClient';
import { useDemoOffline } from '../features/demo/useDemoOffline';
import { prefetchScreens, router } from './router';

export function App() {
  useDemoOffline();
  // After the first screen has rendered, so … [194 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && cat apps/e2e/tests/helpers.ts | head -30; grep -rn "dishes/" apps/e2e/tests | head -5
```

<details><summary>result</summary>

```
import { expect, type Page } from '@playwright/test';

export const PANSI = '/restaurants/pansi-restaurant';

/** True in the desktop project, where the top bar replaces the phone headers. */
export const isDesktop = (page: Page) => (page.viewportSize()?.width ?? 0) >= 1024;

/** Quick-adds a dish from a restaurant page and waits for the "Added to cart" sheet. */
export async function quickAdd(pag … [420 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/web/src/app/App.tsx'
s=open(p).read()
s=s.replace("import { useDemoOffline } from '../features/demo/useDemoOffline';\n","import { useDemoOffline } from '../features/demo/useDemoOffline';\nimport { markAppRendered } from '../features/dish/openDish';\n")
s=s.replace("  useEffect(prefetchScreens, []);\n","  useEffect(prefetchScreens, []);\n  // From here on, opening a dish waits briefly for it (see dishLoader).\n  useEffect(markAppRendered, []);\n")
open(p,'w').write(s)

p='apps/web/src/features/dish/openDish.test.ts'
s=open(p).r … [2113 more chars]
```

<details><summary>result</summary>

```
apps/e2e/tests/dish-open.spec.ts            | 29 +++++++++++++++++++++++++++++
 apps/web/src/app/App.tsx                    |  3 +++
 apps/web/src/features/dish/openDish.test.ts | 21 ++++++++++++++++-----
 apps/web/src/features/dish/openDish.ts      | 15 +++++++++++++--
 4 files changed, 61 insertions(+), 7 deletions(-)
      Tests  18 passed (18)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && export PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium; timeout 300 npm run e2e -- dish-open --repeat-each=5 --trace off --reporter=line 2>&1 | tail -4; git stash push apps/web/src/features/dish/openDish.ts apps/web/src/app/App.tsx -q; timeout 300 npm run e2e -- dish-open -g "deep link" --trace off --reporter=line 2>&1 | grep -E "passed|failed|Expected|Received" | head; git stash pop -q; git status --short
```

<details><summary>result</summary>

```
[18/20] [desktop] › tests/dish-open.spec.ts:38:1 › a deep link to a dish shows the page at once, without waiting for the dish
[19/20] [desktop] › tests/dish-open.spec.ts:9:1 › a dish opens with its content, not a skeleton, the first time
[20/20] [desktop] › tests/dish-open.spec.ts:38:1 › a deep link to a dish shows the page at once, without waiting for the dish
  20 passed (14.7s)
    Expected: tr … [302 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && npx eslint apps/web/src apps/e2e/tests >/dev/null && git add -A apps && git commit -q -m "fix(web): show a deep-linked dish at once instead of a blank page

On the first page load the router renders nothing until loaders settle
(HydrateFallback is null), so the dish loader's wait kept a shared dish
link blank for up to 400 ms longer. There is no view transition to protect
then, so the loader only starts the fetch and the screen's skeleton shows.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link] … [45 more chars]
```

<details><summary>result</summary>

```
903378a fix(web): show a deep-linked dish at once instead of a blank page
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/e2e/tests/dish-open.spec.ts'
s=open(p).read()
old_start=s.index("test('a dish opens with its content")
old_end=s.index("test('a deep link")
new='''/** Delays the dish API, then opens Margherita from Pansi and reports whether its skeleton ever showed. */
async function openMargherita(page: Page, open: (link: Locator) => Promise<void>) {
  // A realistic delay for the dish itself: well within the route's wait.
  await page.route(
    (url) => url.pathname.startsWith('/api/dishes/'),
    async (route) => {
      await new Promise … [2117 more chars]
```

<details><summary>result</summary>

```
import { expect, test, type Locator, type Page } from '@playwright/test';
import { PANSI } from './helpers';

/*
 * Opening a dish the first time used to switch to a skeleton, which the view
 * transition captured, and then jump to the real page mid-animation. The dish
 * route now waits briefly for the dish, so the page opens with its content.
 */
/** Delays the dish API, then opens Margherita fr … [593 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git add apps/e2e && git commit -q -m "test(e2e): cover opening a dish with no hover prefetch

Playwright's click() points at the link first, so the existing test only
covered the hover prefetch. A bare click event leaves the route's own wait
as the only thing keeping the skeleton out; it fails if that wait is removed.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && git log --oneline -1
```

<details><summary>result</summary>

```
644bef7 test(e2e): cover opening a dish with no hover prefetch
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/web/src/features/dish/openDish.ts'
s=open(p).read()
i=s.index("/**\n * Props for a link to a dish")
s=s[:i]+'''/** How long a mouse must rest on a dish link before it counts as interest. */
export const HOVER_INTENT_MS = 80;

/**
 * Props for a link to a dish: fetch it when a mouse rests on it, or when it's
 * focused or pressed. A mouse sweeping across the grid, or a finger touching a
 * card (touch fires pointerenter too), doesn't count as a hover. On a phone the
 * press comes a moment before the tap's click, which is often … [1040 more chars]
```

<details><summary>result</summary>

```
(Bash completed with no output)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && ls apps/web/src/test/; grep -rn "QueryClientProvider" apps/web/src/test/*.tsx | head -3
```

<details><summary>result</summary>

```
fakeOrder.ts
fakeQuote.ts
fixtures.ts
setup.ts
ugrep: warning: apps/web/src/test/*.tsx: No such file or directory
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && cat > apps/web/src/features/dish/DishLink.test.tsx <<'EOF'
import { QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createQueryClient } from '../../api/queryClient';
import { DishLink } from './DishLink';
import { HOVER_INTENT_MS } from './openDish';

function renderLink() {
  render(
    <QueryClientProvider client={createQueryClient()}>
      <Memor … [1890 more chars]
```

<details><summary>result</summary>

```
Tests  4 passed (4)
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
      Tests  2 failed | 2 passed (4)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && npx eslint apps/web/src/features/dish && git add -A apps/web && git commit -q -m "perf(web): prefetch a dish on a resting hover, not on every pass or touch

A mouse sweeping across the grid fetched every dish it crossed, and touch
fires pointerenter too, so starting a scroll fetched the dish under the
finger twice over. Hover now counts only for a mouse or pen resting 80 ms;
focus and press still fetch at once.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && git log -- … [100 more chars]
```

<details><summary>result</summary>

```
def5c7b perf(web): prefetch a dish on a resting hover, not on every pass or touch
check=0

Environment  jsdom was created 29 times · 9.31s total, 45% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && export PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium; timeout 560 npm run e2e -- --trace off --reporter=line 2>&1 | grep -E "passed|failed|skipped|flaky|✘" | tail -8
```

<details><summary>result</summary>

```
3 skipped
  67 passed (30.5s)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin feature/perf-3-dish-transition && git log --oneline HEAD..origin/feature/perf-3-dish-transition; git push -q origin feature/perf-3-dish-transition 2>&1 | tail -2; git log --oneline origin/feature/perf-3-dish-transition -5
```

<details><summary>result</summary>

```
def5c7b perf(web): prefetch a dish on a resting hover, not on every pass or touch
644bef7 test(e2e): cover opening a dish with no hover prefetch
903378a fix(web): show a deep-linked dish at once instead of a blank page
c8ba323 fix(web): open a stale cached dish at once instead of waiting on a refetch
06e9f18 perf(web): fetch a dish when its link is pointed at, focused or pressed
```

</details>

**Claude:** Pushed. Now the replies under each comment.

`Bash`

```
cd /tmp && R=repos/mdhirsch13/claude-customer-food-app/pulls/24/comments; F=$'\n\n---\n_Generated by [Claude Code]([claude.ai link])_'
reply(){ gh api -X POST $R/$1/replies -f body="$2$F" --jq .html_url; }
reply 4837178508 "Fixed in c8ba323. The loader now uses \`ensureQueryData({ ...dishQuery(id), revalidateIfStale: true })\`, so a stale cached dish opens at once and refreshes in the background. New unit test: a dish cached an hour ago settles within 1 ms (fails on the previous commit)."
reply 4837178517 "Fixed in 903378a. The loader skips the wait on the first page load (until App has … [921 more chars]
```

<details><summary>result</summary>

```
https://github.com/mdhirsch13/claude-customer-food-app/pull/24#discussion_r4837215088
https://github.com/mdhirsch13/claude-customer-food-app/pull/24#discussion_r4837215237
https://github.com/mdhirsch13/claude-customer-food-app/pull/24#discussion_r4837215385
https://github.com/mdhirsch13/claude-customer-food-app/pull/24#discussion_r4837215517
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
[updated: 2026-12-08T07:04:55.280763+00:00] [version: d7a6f3352aa9] (pass as if_version on your next memory_write to this path)
---
name: Performance pass (after M5)
description: Plan and status of the post-M5 perf PRs from Maxwell's Lighthouse run
---
- Started 2026-12-08 after Maxwell's Lighthouse desktop run (99/100/100/100). Same PR/commit pattern as milestones, one PR at a time.
- Plan: perf- … [3108 more chars]
```

</details>

`memory_append`

```
{
 "content": "- PR #24 review (2026-12-08): 4 fixes pushed (c8ba323 ensureQueryData for stale cache, 903378a skip loader wait on first load via markAppRendered since HydrateFallback is null, 644bef7 e2e no-hover case, def5c7b 80 ms mouse hover intent). Gotcha: any route loader delays deep links (blank page) because HydrateFallback renders null.",
 "if_version": "d7a6f3352aa9",
 "path": "/channel_private/perf-pass.md"
}
```

<details><summary>result</summary>

```
Appended 332 bytes. [version: d8379604ec71] (pass as if_version on your next edit of this path)
```

</details>

_Checklist:_

```
Fix PR 24 review findings

✓ Post four review comments on PR 24
✓ Fix 1: use cached dish even when stale
✓ Fix 2: skip the wait on first load
✓ Fix 3: e2e case without hover
✓ Fix 4: hover-intent prefetch, no touch hover
✓ Run checks and e2e, push (check passes, e2e 67 passed, 3 skipped)
✓ Reply under each comment with its commit
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude → Maxwell:**

> All four findings are posted on [PR 24](https://github.com/mdhirsch13/claude-customer-food-app/pull/24) and fixed, one commit each, and each comment has a reply naming the commit that fixed it:
>
> 1. Older cached dishes open at once (c8ba323).
> 2. A shared dish link no longer stays blank (903378a). The new e2e test failed before this commit and passes now, which confirms the problem was real.
> 3. A new test opens a dish without hovering first (644bef7).
> 4. Moving the mouse across the grid or touching a card no longer fetches the dish (def5c7b).
>
> `npm run check` passes, and the e2e suite has 67 passing and 3 skipped. The PR is ready for you to review and merge.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

**Claude:** I posted all four findings as comments on PR 24, pushed one fix commit for each, and replied under each comment with the commit that fixed it. The full checks pass, and the end-to-end tests show 67 passed and 3 skipped.

1. **Older cached dishes now open at once** (c8ba323). Before, going back or forward to a dish cached more than 5 minutes earlier waited up to 400 ms for a fresh copy. It now opens straight away and refreshes in the background.
2. **A shared dish link no longer stays blank** (903378a). On the first page load the route now starts fetching the dish but doesn't wait for it, so the top bar and skeleton show straight away. The new test for this failed before this commit and passes now, so the problem was real and not just something I inferred.
3. **A new test opens a dish without hovering first** (644bef7). It checks the 400 ms wait on its own, and it fails if that wait is removed.
4. **Fewer wasted prefetches** (def5c7b). A dish is now fetched only when the mouse rests on it for 80 ms, and touching a card no longer counts as a hover. Pressing a card still fetches straight away, because that's the earliest sign of a tap on a phone. That means a scroll that starts on a card still costs one small request.

The PR is ready for you to review and merge. The choppy look in Safari is still open, and this PR doesn't change it; it's worth checking on your Mac once real photos are in.
