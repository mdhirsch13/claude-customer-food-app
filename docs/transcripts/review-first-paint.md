# Review mobile first paint fix PR

_2026-12-08 06:27 to 2026-12-08 06:36 UTC_

**Maxwell** (quoted by the coordinator):

> Spin up a review on M2 part 3: Home screen.
>
> Going forward, let's spin up a review for each PR once we publish it.

**Maxwell** (quoted by the coordinator):

> Add replies to the comments telling which commit addressed the issue (and continue this pattern going forward).

_Coordinator note:_

> Do an independent code review of PR 22 in mdhirsch13/claude-customer-food-app: it fixes Lighthouse mobile NO_FCP (Home's cascade faded everything in from opacity 0 on phones, so Chrome sometimes recorded no first paint). The phone header now renders immediately and the rest still cascades; a new e2e test guards it. Maxwell asked for an independent review of every PR once published, and wants every fix replied to under its review comment naming the fixing commit (both attached). Check that the fix is robust (other routes as landing pages: restaurant, dish, search, orders; reduced motion; the LCP element not stuck at opacity 0), that the e2e test actually detects the regression, and that the motion still matches SPEC §11. Report findings by severity briefly, then post a decision card asking whether to post the findings as PR comments and push fixes. If approved, push one small fix commit per finding and reply under each comment with its commit (the PR-author thread verifies after your push).

_Message from another session:_

> Review mobile first paint fix PR

_Checklist:_

```
Review PR 22: mobile first paint fix

✱ Read the PR diff and related code
○ Check robustness: other landing routes, reduced motion, LCP element
○ Check the e2e test catches the regression
○ Check motion against SPEC §11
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
/channel_private/MEMORY.md  (348 bytes, updated 2026-12-08T06:01:09.658411+00:00)
  Project memory index
/channel_private/perf-pass.md  (2199 bytes, updated 2026-12-08T06:27:22.491394+00:00)
  Plan and status of the post-M5 perf PRs from Maxwell's Lighthouse run
/channel_private/project-workflow.md  (11125 bytes, updated 2026-12-08T05:40:17.540012+00:00)
  How Maxwell wants the food app built, whe … [218 more chars]
```

</details>

`Bash`

```
cd /home/user && ls; gh api repos/mdhirsch13/claude-customer-food-app/pulls/22 --jq '{title,head:.head.ref,base:.base.ref,body,state}'
```

<details><summary>result</summary>

```
claude-customer-food-app
{"base":"main","body":"Fixes Lighthouse's mobile run failing with **NO_FCP** in every category. Desktop scored 100 on the same build.\n\n## Cause\n\nOn phones, every element of Home faded in from `opacity: 0` (the cascade, SPEC §11). Chrome only records a first contentful paint for content painted at non-zero opacity. When the fade runs on the compositor, it may never reco … [1920 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin feature/perf-fix-mobile-fcp main && git checkout -q -B review FETCH_HEAD 2>/dev/null; git checkout -q origin/feature/perf-fix-mobile-fcp 2>&1; git log --oneline origin/main..HEAD; git diff origin/main...HEAD --stat; git diff origin/main...HEAD
```

<details><summary>result</summary>

```
1cd13ee fix(web): draw Home's header at once so phones record a first paint
 apps/e2e/tests/first-paint.spec.ts               | 24 ++++++++++++++++++++
 apps/web/src/features/home/HomeScreen.module.css |  6 ++++-
 apps/web/src/features/home/HomeScreen.tsx        | 29 ++++++++++++++----------
 3 files changed, 46 insertions(+), 13 deletions(-)
diff --git a/apps/e2e/tests/first-paint.spec.ts b/apps/ … [3887 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -rn "cascade" apps/web/src --include=*.css --include=*.tsx | head -30; echo ---; grep -rn "animation\|@keyframes\|opacity: 0\|view-transition" apps/web/src --include=*.css | head -50
```

<details><summary>result</summary>

```
apps/web/src/features/home/HomeScreen.tsx:15:/** Home's content (below the header) cascades in on the first visit only, not on Back or later returns (SPEC §11). */
apps/web/src/features/home/HomeScreen.tsx:20:  const [cascade] = useState(() => !hasCascaded);
apps/web/src/features/home/HomeScreen.tsx:26:      {/* The header is painted at once, outside the cascade. If everything on
apps/web/src/feat … [4650 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 80,170p apps/web/src/styles/global.css; echo ----; cat apps/web/src/features/home/HomeHeader.tsx; echo ---; grep -n "§11\|## 11" docs/SPEC.md | head;
```

<details><summary>result</summary>

```
border-radius: 6px;
}

.visually-hidden {
  position: absolute !important;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

/* Page content cascades in (Home annotation, SPEC §11). */
@keyframes rise-in {
  from {
    opacity: 0;
    transform: translateY(calc(12px * var(--motion)));
  }
}

.cascade > * { … [5156 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 617,660p docs/SPEC.md; grep -n "motion" apps/web/src/styles/tokens.css; cat apps/web/src/features/home/HomeHeader.module.css | head -30; ls apps/e2e/tests; cat apps/e2e/playwright.config.ts
```

<details><summary>result</summary>

```
## 11. Motion

All durations and easing curves live in `tokens.css` (and a matching TS constant for Motion).

| Moment | Effect | Spec |
|--------|--------|------|
| Screen content appears (Home, annotated) | Cascade: sections fade + rise 12px, staggered | 40ms stagger, 240ms, ease-out `cubic-bezier(0.2, 0.8, 0.2, 1)`; once per visit, not on back navigation |
| Dish card → details (annotated "expa … [6517 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 60,100p apps/web/src/features/restaurant/ImageCarousel.module.css; sed -n 65,95p apps/web/src/styles/tokens.css; grep -rn "Suspense\|lazy(" apps/web/src | head; ls apps/web/src/features/*/ | head -80
```

<details><summary>result</summary>

```
height: 14px;
  background: #fff;
  box-shadow: 0 0 0 3px rgb(255 255 255 / 0.4);
}

.arrow {
  position: absolute;
  top: 50%;
  display: none;
  place-items: center;
  width: var(--tap);
  height: var(--tap);
  border-radius: 50%;
  background: #fff;
  color: var(--ink);
  box-shadow: 0 4px 14px rgb(24 28 46 / 0.18);
  transform: translateY(-50%);
}

.arrow:disabled {
  opacity: 0;
  pointer-eve … [2459 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -rn "animation\|opacity" apps/web/src/features/dish/*.css apps/web/src/features/restaurant/*.css apps/web/src/features/orders/*.css apps/web/src/features/search/*.css apps/web/src/features/catalog/ScreenHeader.module.css apps/web/src/App* apps/web/src/*.css 2>/dev/null; ls apps/web/src; cat apps/web/index.html
```

<details><summary>result</summary>

```
apps/web/src/features/restaurant/ImageCarousel.module.css:80:  opacity: 0;
apps/web/src/features/dish/DishScreen.module.css:138:  opacity: 0.85;
apps/web/src/features/orders/OrderTracker.module.css:49:  animation: fill-line 1.6s var(--ease-out) infinite;
apps/web/src/features/orders/OrderTracker.module.css:104:  opacity: 0;
apps/web/src/features/orders/OrderTracker.module.css:106:  animation: puls … [933 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && node -v && (ls node_modules >/dev/null 2>&1 || npm ci --no-audit --no-fund 2>&1 | tail -3) && npm run build -w @food/web 2>&1 | tail -3
```

<details><summary>result</summary>

```
v22.23.5
npm notice Changelog: https://github.com/npm/cli/releases/tag/v12.2.3
npm notice To update run: npm install -g npm@12.2.3
npm notice
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 281ms
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && (PORT=4311 DATABASE_FILE=':memory:' nohup npm start -w @food/server >/tmp/srv.log 2>&1 &) ; sleep 6; curl -s localhost:4311/api/health; grep -rn "path:" apps/web/src/app/*.tsx | head -20; curl -s localhost:4311/api/restaurants | head -c 300
```

<details><summary>result</summary>

```
{"ok":true}apps/web/src/app/router.tsx:22:      { path: '/', handle: browse, element: <HomeScreen /> },
apps/web/src/app/router.tsx:23:      { path: '/search', handle: browse, element: <SearchScreen /> },
apps/web/src/app/router.tsx:24:      { path: '/results', handle: browse, element: <ResultsScreen /> },
apps/web/src/app/router.tsx:25:      { path: '/categories', handle: browse, element: <Catego … [878 more chars]
```

</details>

`Bash`

```
mkdir -p /tmp/rv && cat > /tmp/rv/fcp.cjs <<'EOF'
const { chromium } = require('playwright');
const base = 'http://localhost:4311';
const routes = ['/', '/restaurants/the-golden-coop', '/search', '/orders', '/categories', '/cart', '/results?q=burger'];
(async () => {
  const dish = (await (await fetch(base + '/api/restaurants/the-golden-coop/dishes').catch(()=>null))?.json().catch(()=>null)) ;
  const browser = await chromium.launch({ channel: 'chromium' });
  const N = +process.argv[2] || 10;
  const extra = process.argv[3] ? [process.argv[3]] : [];
  for (const reduced of [false, true]) { … [1752 more chars]
```

<details><summary>result</summary>

```
/                                noFCP 0/8 | LCP el: H1._greeting_1mwgd_12 Hey Viome, Good Morning! op 1 lcp ms 496,364,252,324,360,352,360,320
    /restaurants/the-golden-coop     noFCP 0/8 | LCP el: SPAN. 🍗 op 1 lcp ms 372,412,360,364,340,340,388,344
    /search                          noFCP 0/8 | LCP el: SPAN. 🍗 op 1 lcp ms 380,380,412,452,372,376,456,476
    /orders                          n … [1362 more chars]
```

</details>

_Checklist:_

```
Review PR 22: mobile first paint fix

✓ Read the PR diff and related code
✓ Check robustness: other landing routes, reduced motion, LCP element (measured 7 routes x 8 loads, both motion modes: all paint)
✱ Check the e2e test catches the regression
○ Check motion against SPEC §11
○ Report findings and ask about posting/fixing
```

<details><summary>result</summary>

```
Status updated.
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && curl -s localhost:4311/api/restaurants/the-golden-coop | head -c 400; echo; grep -n '"@playwright/test"' apps/e2e/package.json; npx playwright --version
```

<details><summary>result</summary>

```
{"restaurant":{"id":"the-golden-coop","name":"The Golden Coop","image":{"url":null,"alt":"Inside The Golden Coop"},"cuisines":["Sandwich","Chicken","Drinks"],"rating":4.9,"ratingCount":1502,"deliveryFeeCents":0,"deliveryMinutes":{"min":20,"max":25},"priceLevel":2,"isOpen":true,"opensAt":null,"description":"Southern fried chicken by the bucket, wings in four sauces and buttermilk biscuits.","images … [53 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && D=$(curl -s localhost:4311/api/restaurants/the-golden-coop | grep -o '"dishes":\[{"id":"[^"]*"' | head -1 | sed 's/.*"id":"//;s/"//'); [ -z "$D" ] && D=$(curl -s localhost:4311/api/restaurants/the-golden-coop | grep -o '"id":"[^"]*"' | sed -n 2p | cut -d'"' -f4); echo dish=$D; sed -i "s#const routes = \[#const routes = ['/dishes/$D'];const _x=[#" /tmp/rv/fcp.cjs; cd /tmp/rv && node fcp.cjs 8
```

<details><summary>result</summary>

```
dish=the-golden-coop--club-sandwich
    /dishes/the-golden-coop--club-sandwich noFCP 0/8 | LCP el: SPAN. 🥪 op 1 lcp ms 364,340,344,368,364,388,340,376
RM  /dishes/the-golden-coop--club-sandwich noFCP 0/8 | LCP el: SPAN. 🥪 op 1 lcp ms 388,344,356,356,384,384,372,400
Shell cwd was reset to /home/user
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && pkill -f "food/server" ; pkill -f tsx; cd apps/e2e && export PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium; ls /opt/pw-browsers/ | head; npx playwright test first-paint --trace off --reporter=line 2>&1 | tail -5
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

[1/2] [desktop] › tests/first-paint.spec.ts:10:1 › Home draws its header at once on phones, without fading it in
[2/2] [phone] › tests/first-paint.spec.ts:10:1 › Home draws its header at once on phones, without fading it in
  1 skipped
  1 passed (2.7s)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git checkout origin/main -- apps/web/src/features/home/ && cd apps/e2e && PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium npx playwright test first-paint --trace off --reporter=line --project=phone 2>&1 | grep -E "passed|failed|Expected|Received" | head; cd ../.. && git checkout HEAD -- apps/web/src/features/home/ && git status --short
```

<details><summary>result</summary>

```
Expected: false
    Received: true
  1 failed
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git status --short; sed -n 50,66p apps/web/src/ui/IconButton.module.css; grep -n "2026-12-08" docs/SPEC.md | tail -3 | cut -c1-200
```

<details><summary>result</summary>

```
line-height: 18px;
  text-align: center;
}

.bump {
  animation: bump 300ms var(--ease-out);
}

@keyframes bump {
  40% {
    transform: scale(calc(1 + 0.3 * var(--motion)));
  }
}
577:| Cart contains a dish, size or option that no longer exists | Quote marks the line `NOT_FOUND` (dish), `SIZE_UNAVAILABLE` or `OPTION_UNAVAILABLE`; customer removes it (2026-12-08: size and option
630:> **2026-12-08 … [383 more chars]
```

</details>

**Claude:** Findings are minor. Posting the card and summary.

_Checklist:_

```
Review PR 22: mobile first paint fix

✓ Read the PR diff and related code
✓ Check robustness: other landing routes, reduced motion, LCP element (8 routes x 8 loads, both motion modes: all paint)
✓ Check the e2e test catches the regression (fails on main, passes on the PR)
✓ Check motion against SPEC §11
✓ Report findings and ask about posting/fixing
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude asks Maxwell (decision card):** Post the 2 low findings on PR 22 and push a fix commit for each?

> - Post and fix: I comment on PR 22, push one small commit per finding, and reply under each comment naming its commit.
> - Post comments only: I comment on PR 22 and leave the fixes to you or the PR thread.
> - Skip, merge as is: Nothing is posted. The fix is sound and both findings are docs and comments only.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","note":"Card posted in this thread. Keep working; end the turn with post_message or no_reply_needed as usual. The choice reaches you later as a wake. If the person answers in words instead of tapping, or the question stops mattering, close the card with close_decision (message_id below), naming the option you took."}
```

</details>

**Claude → Maxwell:**

> PR 22 holds up: the fix is sound and I found no bugs, only 2 low findings.
>
> **What I checked**
> - **First paint on every route:** I loaded each likely landing page 8 times in full Chromium, using Lighthouse's phone setup with 4x CPU throttling. That covered Home, restaurant, dish, search, results, categories, orders and cart, with and without reduced motion. Every load recorded a first paint.
> - **LCP element:** it always ends at full opacity, never stuck at 0. On Home it's the greeting.
> - **The new e2e test:** it fails on main ("Received: true") and passes on the PR, so it does catch the regression.
> - **Motion:** it still matches SPEC §11 (240ms, 40ms stagger, once per visit), and the greeting now starts the stagger.
>
> **Low findings**
> 1. SPEC §11 still says Home's content cascades in, with no dated note that the header is now drawn at once, or why. The project's rule is to add dated notes rather than diverge silently.
> 2. `.cascade` in `global.css` is a global utility, but nothing there warns against putting it on a whole screen. The new test only guards Home, so a future screen could bring NO_FCP back. The fix is a one-line comment by the rule.
>
> The PR's real check is still your Lighthouse mobile run on `npm run preview`.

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

> Chose "Post and fix" on the decision card asking "Post the 2 low findings on PR 22 and push a fix commit for each?"

**Claude → Maxwell:**

> Posting both findings on PR 22 now, then I'll push one fix commit for each and reply under each comment with its commit.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin feature/perf-fix-mobile-fcp && git log --oneline HEAD..FETCH_HEAD; git rev-parse FETCH_HEAD; grep -n "cascade" apps/web/src/features/home/HomeScreen.tsx
```

<details><summary>result</summary>

```
1cd13eedad48c5a899d4de705a1496b9b9061b03
15:/** Home's content (below the header) cascades in on the first visit only, not on Back or later returns (SPEC §11). */
20:  const [cascade] = useState(() => !hasCascaded);
26:      {/* The header is painted at once, outside the cascade. If everything on
30:      <div className={cascade ? `${styles.content} cascade` : styles.content}>
```

</details>

`Bash`

```
cd /tmp/rv && cat > review.json <<'EOF'
{
  "commit_id": "1cd13eedad48c5a899d4de705a1496b9b9061b03",
  "event": "COMMENT",
  "body": "Independent review of the mobile NO_FCP fix. The fix is sound: in full Chromium with Lighthouse's phone setup and 4x CPU throttling, Home, restaurant, dish, search, results, categories, orders and cart each recorded a first paint on 8 of 8 loads, with and without reduced motion, and the LCP element always ended at opacity 1. The new e2e test fails on main and passes here. Two low findings below.\n\n---\n_Generated by [Claude Code]([claude.ai link])_",
  "c … [1409 more chars]
```

<details><summary>result</summary>

```
6235451343
4836878820 apps/web/src/features/home/HomeScreen.tsx
4836878832 apps/e2e/tests/first-paint.spec.ts
Shell cwd was reset to /home/user
```

</details>

**Claude:** Now the fixes.

`Bash`

```
cd /home/user/claude-customer-food-app && git checkout -q -B feature/perf-fix-mobile-fcp origin/feature/perf-fix-mobile-fcp && python3 - <<'EOF'
p='docs/SPEC.md'
s=open(p).read()
anchor='See "How the motion is built" in the decision log.\n'
assert s.count(anchor)==1
note='\n> **2026-12-08 (perf, PR #22):** on phones, Home\'s header (menu, Deliver to, cart) is drawn at once, outside the cascade; only the greeting, search box and sections below it cascade in. When everything on the first frame started at opacity 0, Chrome could record no first contentful paint, and Lighthouse\'s mobile run faile … [1157 more chars]
```

<details><summary>result</summary>

```
apps/web/src/styles/global.css | 4 +++-
 docs/SPEC.md                   | 2 ++
 2 files changed, 5 insertions(+), 1 deletion(-)
Checking formatting...
All matched files use Prettier code style!
1bee077 style(web): warn against putting .cascade on a whole screen
3434369 docs(spec): note in §11 that Home's phone header is drawn at once
1cd13ee fix(web): draw Home's header at once so phones record a … [102 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git ls-remote origin feature/perf-fix-mobile-fcp; R=repos/mdhirsch13/claude-customer-food-app/pulls/22/comments
F='

---
_Generated by [Claude Code]([claude.ai link])_'
gh api -X POST $R/4836878820/replies -f body="Fixed in 3434369: added a dated 2026-12-08 note under the §11 table recording that the phone header is drawn at once, why, and the rule to never fade in everything on a screen's first frame.$F" --jq .html_url
gh api -X POST $R/4836878832/replies -f body="Fixed in 1bee077: the comment by the \`.cascade\` rule in \`global.css\` now says … [150 more chars]
```

<details><summary>result</summary>

```
1bee0778c67757702e12fef4158b3f8816b12bc6	refs/heads/feature/perf-fix-mobile-fcp
https://github.com/mdhirsch13/claude-customer-food-app/pull/22#discussion_r4836881302
https://github.com/mdhirsch13/claude-customer-food-app/pull/22#discussion_r4836881521
```

</details>

`message_coordinator`

```
{
 "text": "PR 22 review is done. I posted 2 low findings, pushed one fix commit for each to feature/perf-fix-mobile-fcp (3434369: a dated SPEC §11 note; 1bee077: a warning comment by .cascade in global.css), and replied under each comment naming its commit. The fixes are docs and CSS comments only. The PR-author thread can now verify them."
}
```

<details><summary>result</summary>

```
{"status":"delivered"}
```

</details>

**Claude → Maxwell:**

> I posted both findings on [PR 22](https://github.com/mdhirsch13/claude-customer-food-app/pull/22) and pushed a fix for each, replying under each comment with its commit.
>
> - **3434369:** adds a dated note to SPEC §11 saying the phone header is now drawn at once, and why.
> - **1bee077:** adds a warning by `.cascade` in `global.css` not to put it on a whole screen.
>
> Both are text-only changes, and Prettier passes. Once you've re-run Lighthouse mobile on `npm run preview`, PR 22 is ready to merge.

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
