# Review Restaurant and Dish PR

_2026-12-07 23:51 to 2026-12-07 23:59 UTC_

**Maxwell** (quoted by the coordinator):

> Spin up a review on M2 part 3: Home screen.
>
> Going forward, let's spin up a review for each PR once we publish it.

_Coordinator note:_

> Independently review https://github.com/mdhirsch13/claude-customer-food-app/pull/6 (part 5, last of the catalog milestone: Restaurant screen, Dish screen with sizes/options/live total, README sections). Maxwell's standing rule (attached) is a review for every PR. Take-home judged on architecture/readability, mobile UX (test phone + desktop in a browser), accessibility, LLM usage. Check against docs/SPEC.md (D4/D5/D8 sizes and add-ons) and Designs/ PNGs. Small semantic demoable commits, PR screenshots/GIFs. Add to cart disabled until M3 is expected; desktop top bar deferred to M5 (D11). Report findings by severity, then ask via a decision card whether to comment and push fixes (his usual: comment, then one commit per fix, all severities). You own the fixes; the build session only verifies. Fetch before fixing, and note any screenshots your fixes make stale.

_Message from another session:_

> Review Restaurant and Dish PR

_Checklist:_

```
Review Restaurant and Dish PR

✱ Read the PR, spec and designs
○ Run the app on phone and desktop sizes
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
/channel_private/MEMORY.md  (258 bytes, updated 2026-12-07T22:07:49.686819+00:00)
  Project memory index
/channel_private/project-workflow.md  (4984 bytes, updated 2026-12-07T23:51:04.715397+00:00)
  How Maxwell wants the food app built, where files live, and architecture choices
/channel_private/windows-setup-notes.md  (814 bytes, updated 2026-12-07T22:10:48.258833+00:00)
  Windows/OneDrive risks … [59 more chars]
```

</details>

`Bash`

```
cd /home/user && ls; git clone -q https://github.com/mdhirsch13/claude-customer-food-app repo 2>&1 | tail -2; cd repo && gh api repos/mdhirsch13/claude-customer-food-app/pulls/6 --jq '.title,.head.ref,.base.ref,.state,.body'
```

<details><summary>result</summary>

```
claude-customer-food-app
M2 part 5: Restaurant and Dish
feature/m2-5-restaurant-dish
main
open
<!-- claude-projects-attribution: {"github_login":"mdhirsch13"} -->
_Requested by **Maxwell** · [project thread]([project thread link])_

## M2 · Part 5 of 5: Restaurant and Dish

The last two browsing scree … [5120 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && git fetch -q origin feature/m2-5-restaurant-dish main && git checkout -q -b pr6 FETCH_HEAD 2>/dev/null; git checkout -q -B pr6 origin/feature/m2-5-restaurant-dish; gh api repos/mdhirsch13/claude-customer-food-app/pulls/6 --jq .base.ref; git log --oneline origin/main..HEAD | head -20; git diff --stat origin/feature/m2-4* 2>/dev/null | tail -3; git branch -r
```

<details><summary>result</summary>

```
main
4af40d1 docs: describe the project layout, dependencies and milestone status
612fc9a feat(web): show dish details with sizes, options and ingredients
5efe726 feat(web): show a restaurant's photos and menu
  origin/HEAD -> origin/main
  origin/claude/project-thread-dlqd7l
  origin/feature/m2-1-workspace
  origin/feature/m2-2-catalog-api
  origin/feature/m2-3-home
  origin/feature/m2-4-search-r … [104 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && git diff --stat origin/main...HEAD; ls Designs docs
```

<details><summary>result</summary>

```
README.md                                          |  54 +++++-
 apps/web/src/api/catalog.ts                        |  20 +++
 apps/web/src/app/router.tsx                        |   4 +
 apps/web/src/features/catalog/DishCard.tsx         |  22 ++-
 .../src/features/catalog/HeroActions.module.css    |  26 +++
 apps/web/src/features/catalog/HeroActions.tsx      |  33 ++++
 apps/web/src/features/cata … [1352 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && git diff origin/main...HEAD -- apps/web/src ':!*.css'
```

`Bash`

```
cd /home/user/repo && grep -n -E "^##|D4|D5|D8|D11" docs/SPEC.md | head -80
```

<details><summary>result</summary>

```
(output truncated: the command printed 35.1KB; only the start was returned, and a saved copy of this result holds only that start. The command's whole output is in the file /root/.claude/projects/-home-user/145b1bf0-07f7-4070-82ee-3a512836af5d/tool-results/bgh58ax1v.txt. If the file is gone, run the command again with head, tail or grep, if that is safe.)
diff --git a/apps/web/src/api/catalog.ts b … [29600 more chars]
```

</details>

<details><summary>result</summary>

```
3:Status: Milestone 1, D1 to D9 and D11 decided · Last updated 2026-12-07
25:## 1. Gaps and Decisions
29:### Open questions for Maxwell
37:### Decision log
44:| D4 | **Quick add "+" adds the dish with its defaults.** | 2026-12-07 | Default size, quantity 1, and any options selected by default (see D8), then the cart bottom-sheet animation plays. Tapping the card body opens details. If a dish has n … [3395 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && F=/root/.claude/projects/-home-user/145b1bf0-07f7-4070-82ee-3a512836af5d/tool-results/bgh58ax1v.txt; awk '/RestaurantScreen.tsx/,0' $F | sed -n 60,400p; sed -n 240,296p docs/SPEC.md; sed -n 492,600p docs/SPEC.md
```

<details><summary>result</summary>

```
+        <ImageCarousel
+          images={r.images}
+          label={`Photos of ${r.name}`}
+          hint={[r.name, ...r.cuisines]}
+        />
+      </div>
+
+      <div className={styles.body}>
+        <RestaurantMeta
+          rating={r.rating}
+          deliveryFeeCents={r.deliveryFeeCents}
+          deliveryMinutes={r.deliveryMinutes}
+        />
+        <h1 className={styles.name}> … [22068 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && node -v && npm ci --silent 2>&1 | tail -3; npm run check 2>&1 | tail -15
```

`Bash`

```
cd /home/user/repo && git diff origin/main...HEAD -- '*.css' README.md | head -700; cat apps/web/src/ui/RadioGroup.tsx apps/web/src/ui/Chip.tsx; grep -rn "sizes\|option" apps/server/src/db/seed* 2>/dev/null | head -5; ls apps/server/src apps/server/src/*
```

<details><summary>result</summary>

```
v22.23.5
> vitest run


 RUN  v5.1.2 /home/user/repo/apps/web


 Test Files  7 passed (7)
      Tests  25 passed (25)
   Start at  23:51:59
   Duration  1.68s (environment 55%, tests 16%, setup 14%, transform 9%, import 6%)

Environment  jsdom was created 7 times · 2.40s total, 55% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: … [120 more chars]
```

</details>

<details><summary>result</summary>

```
diff --git a/README.md b/README.md
index 8b28a97..75cf662 100644
--- a/README.md
+++ b/README.md
@@ -1,6 +1,6 @@
 # Customer Food App
 
-A mobile-first food ordering web app. It is a demo, so the restaurants, dishes and prices are made up.
+A mobile-first food ordering web app: browse restaurants and dishes, search and filter, and pick sizes and options. Ordering arrives in Milestone 3. It is a de … [19313 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && cat package.json | sed -n 1,40p; cat apps/web/package.json | grep -A20 '"dependencies"'; cat apps/web/src/ui/IconButton.tsx | sed -n 1,60p; cat apps/web/src/app/AppShell.tsx | head -80
```

<details><summary>result</summary>

```
{
  "name": "customer-food-app",
  "private": true,
  "description": "Mobile-first food ordering demo: React SPA + Hono API + SQLite, in one npm workspace.",
  "type": "module",
  "workspaces": [
    "packages/*",
    "apps/*"
  ],
  "engines": {
    "node": "^22.22.2 || ^24.15.0 || >=26"
  },
  "scripts": {
    "dev": "concurrently -n api,web -c blue,magenta \"npm run dev -w @food/server\" \"npm … [5052 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && (npm run dev > /tmp/dev.log 2>&1 &) ; sleep 12; tail -5 /tmp/dev.log; curl -s localhost:5173/api/restaurants | head -c 600; echo; curl -s localhost:5173/api/dishes?limit=3 | head -c 300
```

<details><summary>result</summary>

```
[web] 
[web]   ➜  Local:   http://localhost:5173/
[web]   ➜  Network: use --host to expose
[api] Seeded a fresh database at /home/user/repo/apps/server/data/food.db
[api] API listening on http://localhost:3001
{"restaurants":[{"id":"the-golden-coop","name":"The Golden Coop","image":{"url":null,"alt":"Inside The Golden Coop"},"cuisines":["Sandwich","Chicken","Drinks"],"rating":4.9,"ratingCount":150 … [471 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && curl -s localhost:5173/api/restaurants/pansi-restaurant | python3 -c "
import json,sys;d=json.load(sys.stdin);print(len(d['restaurant']['images']));[print(s['category']['id'],len(s['dishes']),[x['id'] for x in s['dishes']]) for s in d['menu']]"
```

<details><summary>result</summary>

```
4
pizza 4 ['pansi-restaurant--margherita-pizza', 'pansi-restaurant--prosciutto-funghi-pizza', 'pansi-restaurant--pepperoni-pizza', 'pansi-restaurant--veggie-supreme-pizza']
salad 2 ['pansi-restaurant--greek-salad', 'pansi-restaurant--caesar-salad']
drinks 1 ['pansi-restaurant--fresh-lemonade']
```

</details>

`Bash`

```
mkdir -p /home/user/rv && cd /home/user/rv && npm init -y >/dev/null && npm i axe-core@4 --silent 2>&1 | tail -2; ls node_modules | head
```

<details><summary>result</summary>

```
axe-core
```

</details>

`Bash`

```
cd /home/user/rv && cat > shots.cjs <<'EOF'
const { chromium, devices } = require('playwright');
const fs = require('fs');
const axe = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const B = 'http://localhost:5173';
const pages = [
  ['rest', '/restaurants/pansi-restaurant'],
  ['rest-closed', '/restaurants/green-fork'],
  ['dish', '/dishes/pansi-restaurant--margherita-pizza'],
  ['dish-wings', '/dishes/rose-garden--buffalo-wings'],
  ['rest-404', '/restaurants/nope'],
  ['dish-404', '/dishes/nope'],
];
(async () => {
  const b = await chromium.launch();
  for (const [mode, … [799 more chars]
```

<details><summary>result</summary>

```
phone rest [ 'scrollable-region-focusable (serious): 1 ._track_sac36_13' ]
phone rest-closed [ 'scrollable-region-focusable (serious): 1 ._track_sac36_13' ]
phone dish [ 'color-contrast (serious): 1 #add-note' ]
phone dish-wings []
phone rest-404 []
phone dish-404 []
phone console errors [
  'Failed to load resource: the server responded with a status of 404 (Not Found)',
  'Failed to load resourc … [512 more chars]
```

</details>

`Read`

```
/home/user/rv/phone-rest.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Read`

```
/home/user/rv/phone-dish.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Bash`

```
cd /home/user/rv && curl -s localhost:5173/api/dishes/pansi-restaurant--margherita-pizza | python3 -c "
import json,sys;d=json.load(sys.stdin)['dish'];print(d['sizes']);[print(g['name'],g['selection'],g['isRequired'],g['maxSelected'],[(o['name'],o['priceCents'],o['isDefault'],o['isAvailable']) for o in g['options']]) for g in d['optionGroups']]"
cat > vp.cjs <<'EOF'
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext(devices['iPhone 13']);
  const p = await ctx.newPage();
  await p.goto('http://localhost:5173 … [1771 more chars]
```

<details><summary>result</summary>

```
[{'id': 13, 'label': '10″', 'priceCents': 1449, 'isDefault': False}, {'id': 14, 'label': '14″', 'priceCents': 1899, 'isDefault': True}, {'id': 15, 'label': '16″', 'priceCents': 2299, 'isDefault': False}]
Crust single True 1 [('Classic', 0, True, True), ('Thin & crispy', 0, False, True), ('Gluten-free', 200, False, True)]
Extra toppings multi False 4 [('Mushrooms', 150, False, True), ('Olives', 150 … [420 more chars]
```

</details>

`Read`

```
/home/user/rv/vp-dish-mid.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Read`

```
/home/user/repo/Designs/Step 5 - Food Details.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Read`

```
/home/user/rv/desk-dish-vp.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Read`

```
/home/user/rv/vp-rest-scrolled.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Bash`

```
cd /home/user/rv && cat > c.cjs <<'EOF'
const { chromium, devices } = require('playwright');
const fs=require('fs');const axe = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext(devices['iPhone 13'])).newPage();
  await p.goto('http://localhost:5173/dishes/pansi-restaurant--margherita-pizza'); await p.waitForTimeout(1200);
  await p.addScriptTag({content:axe});
  console.log(await p.evaluate(async()=>(await axe.run({runOnly:['color-contrast']})).violations.map(v=>v.nodes.map(n=>n.any[0].messa … [1534 more chars]
```

<details><summary>result</summary>

```
[
  [
    'Element has insufficient color contrast of 4.47 (foreground color: #6b7085, background color: #f0f5fa, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1'
  ]
]
/restaurants/green-fork [ '/dishes/green-fork--caprese-panini' ]
/results?q=garden [
  '/dishes/dog-days-stand--chicago-dog',
  '/dishes/kaji-firm-kitchen--veggie-burger',
  '/dishes/rose-garden--ve … [169 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && grep -n "menu" apps/server/src/services/catalogService.ts | head; grep -rn "Popular\|isPopular" apps/web/src/features/restaurant | head -3; sed -n 1,40p apps/web/src/ui/FoodImage.tsx
```

<details><summary>result</summary>

```
173:      const menu = repo
180:      return { restaurant, menu };
import { useState } from 'react';
import styles from './FoodImage.module.css';

const EMOJI_BY_KEYWORD: [RegExp, string][] = [
  [/pizza|margherita|pepperoni|funghi/i, '🍕'],
  [/burger|smokin|rockin/i, '🍔'],
  [/hot.dog|dog|bratwurst/i, '🌭'],
  [/sandwich|club|panini|cheesesteak|grilled.cheese/i, '🥪'],
  [/wings|chicken|tenders|coo … [1029 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && sed -n 40,90p apps/web/src/ui/FoodImage.tsx; sed -n 165,182p apps/server/src/services/catalogService.ts
```

<details><summary>result</summary>

```
* is missing or fails to load, instead of a broken-image icon.
 */
export function FoodImage({ src, alt, hint, className, priority = false }: FoodImageProps) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={[styles.frame, className].filter(Boolean).join(' ')}>
      {failed || !src ? (
        <div
          className={styles.fallback}
          role={alt ? 'img' : u … [1044 more chars]
```

</details>

`Bash`

```
cd /home/user/rv && cat > d.cjs <<'EOF'
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext(devices['iPhone 13'])).newPage();
  for (const u of ['/dishes/rose-garden--buffalo-wings','/dishes/green-fork--caprese-panini']) {
    await p.goto('http://localhost:5173'+u); await p.waitForTimeout(1000);
    console.log(u, await p.locator('[class*=panel] button').last().textContent(), '| hints:', await p.locator('[class*=groupHeader]').allTextContents());
  }
  // rapid: choose sauce via keyboard: tab to first rad … [565 more chars]
```

<details><summary>result</summary>

```
/dishes/rose-garden--buffalo-wings Choose sauce | hints: [ 'SauceRequired' ]
/dishes/green-fork--caprese-panini Closed · Opens 5:00 PM | hints: []
[ 'group-6:0,-1,-1,-1' ]
False [('sandwich', 1), ('salad', 3), ('drinks', 1)]
```

</details>

`Read`

```
/home/user/rv/desk-rest-vp.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Read`

```
/home/user/rv/phone-rest-404.png
```

<details><summary>result</summary>

```
[image]
```

</details>

_Checklist:_

```
Review Restaurant and Dish PR

✓ Read the PR, spec and designs
✓ Run the app on phone and desktop sizes
✓ Report findings by severity
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude asks Maxwell (decision card):** Post these 7 findings on PR #6 and push the fixes?

> - Comment, then fix all 7: I post one comment per finding, then push one commit per fix to the PR branch and list which screenshots to retake.
> - Comment and fix Medium only: I post all 7 comments but only push fixes for the 3 Medium ones; Minor and Nit stay as notes.
> - Comment only: I post the 7 comments on the PR and change no code.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","note":"Card posted in this thread. Keep working; end the turn with post_message or no_reply_needed as usual. The choice reaches you later as a wake. If the person answers in words instead of tapping, or the question stops mattering, close the card with close_decision (message_id below), naming the option you took."}
```

</details>

**Claude → Maxwell:**

> [PR 6](https://github.com/mdhirsch13/claude-customer-food-app/pull/6) is in good shape, with nothing blocking. I found 3 Medium issues, 2 Minor and 2 Nits. `npm run check` passes (all 25 web tests). I tested on an iPhone 13 viewport and at 1280px with axe and found no console errors. The sizes and options match D4, D5 and D8, and the required sauce with no default shows "Choose sauce".
>
> **Medium**
> 1. You can't use the photo carousel from the keyboard. The scrolling strip can't take focus and has no arrow keys, which §4 asks for. axe rates this "serious" on both restaurant pages.
> 2. The note "Adding to the cart isn't available yet." fails contrast at 4.47:1. It needs 4.5:1.
> 3. At desktop width, the floating Back and Share buttons sit half off the photo's corners. Back is also stacked right above the carousel's "Previous photo" arrow, and both show the same chevron.
>
> **Minor**
> 4. After you press Next to the last photo, the button hides and keyboard focus is lost.
> 5. At 1280×800 the dish panel sits below the options, so Add to cart is half off screen.
>
> **Nit**
> 6. The carousel's smooth scroll ignores reduced motion (§9).
> 7. Veggie Supreme shows a plate placeholder because only the dish name picks the picture.
>
> The fixes would make the dish screenshots and both desktop screenshots out of date.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

**Claude:** I've finished the review and posted the findings in the thread, along with a decision card asking whether to comment and push fixes.

**Maxwell:**

> Chose "Comment, then fix all 7" on the decision card asking "Post these 7 findings on PR #6 and push the fixes?"

**Claude → Maxwell:**

> I'll post the 7 comments on the PR now, then push one commit per fix and tell you which screenshots need retaking.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

_Checklist:_

```
Comment on and fix PR #6

✱ Post 7 review comments
○ Fix 1: keyboard carousel
○ Fix 2: note contrast
○ Fix 3: desktop hero buttons
○ Fix 4: carousel arrow focus
○ Fix 5: desktop order panel
○ Fix 6: reduced-motion scroll
○ Fix 7: dish placeholder hint
○ Run checks and push
```

<details><summary>result</summary>

```
Status updated.
```

</details>

`Bash`

```
cd /home/user/repo && git fetch -q origin feature/m2-5-restaurant-dish && git log --oneline HEAD..origin/feature/m2-5-restaurant-dish; H=$(git rev-parse origin/feature/m2-5-restaurant-dish); echo $H; grep -n "track\|onScroll\|goTo\|disabled" apps/web/src/features/restaurant/ImageCarousel.tsx | head; grep -n "" apps/web/src/features/dish/DishOrderPanel.module.css | sed -n 74,80p; grep -n "hint=" apps/web/src/features/catalog/DishCard.tsx; grep -rn "category" packages/shared/src/catalog.ts | head -5
```

<details><summary>result</summary>

```
4af40d18ca5dc918511e199d7e3ee7025d3fdf89
21:  const trackRef = useRef<HTMLDivElement>(null);
24:  const goTo = (i: number) => {
25:    const track = trackRef.current;
26:    if (!track) return;
27:    track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
33:        ref={trackRef}
34:        className={styles.track}
35:        onScroll={(e) => {
65:            disabled={index === 0} … [344 more chars]
```

</details>

**Claude:** Now I'll post the inline comments as one review.

`Bash`

```
cd /home/user/repo && F='

---
_Generated by [Claude Code]([claude.ai link])_' && python3 - "$F" > /tmp/review.json <<'EOF'
import json,sys
F=sys.argv[1]
c=[
("apps/web/src/features/restaurant/ImageCarousel.tsx",33,"**Medium · Carousel isn't keyboard-operable.** The scrolling track has no tab stop, label or arrow keys. axe reports `scrollable-region-focusable` (serious) on both restaurant pages, and SPEC §4 asks for arrow keys. Fix: `tabIndex={0}`, an `aria-label`, and ArrowLeft/ArrowRight that call `goTo`."),
("apps/web/src/features/dish/DishOrderPanel.module.css",72,"**Medium · Contras … [2114 more chars]
```

<details><summary>result</summary>

```
margin-top: calc(var(--space-2) * -1);
    top: var(--space-5);
  left: var(--gutter);
https://github.com/mdhirsch13/claude-customer-food-app/pull/6#pullrequestreview-6231748274
```

</details>

`Bash`

```
cd /home/user/repo && sed -n 1,95p apps/web/src/features/restaurant/ImageCarousel.tsx | sed -n 20,45p; grep -rn "reduced" apps/web/src --include=*.ts* | head
```

<details><summary>result</summary>

```
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const goTo = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
  };

  return (
    <section className={styles.carousel} aria-roledescription="carousel" aria-label={label}>
      <div
        ref={track … [370 more chars]
```

</details>

**Claude:** Fix 1: keyboard carousel.

`Bash`

```
cd /home/user/repo && python3 - <<'EOF'
p='apps/web/src/features/restaurant/ImageCarousel.tsx'
s=open(p).read()
s=s.replace("""    track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
  };
""","""    const target = Math.min(images.length - 1, Math.max(0, i));
    track.scrollTo({ left: target * track.clientWidth, behavior: 'smooth' });
  };
""")
s=s.replace("""        className={styles.track}
        onScroll""","""        className={styles.track}
        // A tab stop so keyboard users can reach the photos and page with the arrow keys (SPEC §4).
        tabIndex={0}
        ar … [659 more chars]
```

<details><summary>result</summary>

```
apps/web/src/styles/global.css:74::focus-visible {
```

</details>

`Bash`

```
cd /home/user/repo && sed -n 70,82p apps/web/src/styles/global.css
```

<details><summary>result</summary>

```
max-width: 100%;
}

/* One visible focus style everywhere, keyboard only (SPEC §9). */
:focus-visible {
  outline: 3px solid var(--ink);
  outline-offset: 2px;
  border-radius: 6px;
}

.visually-hidden {
  position: absolute !important;
  width: 1px;
```

</details>

`Bash`

```
cd /home/user/repo && python3 - <<'EOF'
c='apps/web/src/features/restaurant/ImageCarousel.module.css'
s=open(c).read()
s=s.replace("""  outline: 2px solid var(--brand-strong);
  outline-offset: -4px;""","""  /* Inset: the rounded carousel clips anything drawn outside it. */
  outline-offset: -6px;""")
open(c,'w').write(s)
EOF
npx prettier --check apps/web/src/features/restaurant && git commit -qam "fix(web): let keyboard users browse restaurant photos

The carousel track is a tab stop with a label, and ArrowLeft/ArrowRight
page through the photos (SPEC §4). Clears axe scrollable-region-focusab … [157 more chars]
```

<details><summary>result</summary>

```
Checking formatting...
All matched files use Prettier code style!
e298df4 fix(web): let keyboard users browse restaurant photos
```

</details>

**Claude:** Fix 2 (contrast) and 3 (desktop hero buttons).

`Bash`

```
cd /home/user/repo && python3 - <<'EOF'
p='apps/web/src/features/dish/DishOrderPanel.module.css'
s=open(p).read()
i=s.index('.note {')
j=s.index('}',i)
blk=s[i:j].replace('color: var(--muted);','/* --muted is 4.47:1 on --surface-2; --ink-2 passes AA. */\n  color: var(--ink-2);')
s=s[:i]+blk+s[j:]
open(p,'w').write(s)
EOF
git diff --stat; git commit -qam "fix(web): raise the contrast of the add-to-cart note

--muted on the panel's --surface-2 measured 4.47:1, under AA's 4.5:1.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link] … [146 more chars]
```

<details><summary>result</summary>

```
apps/web/src/features/dish/DishOrderPanel.module.css | 3 ++-
 1 file changed, 2 insertions(+), 1 deletion(-)
.screen {
  padding-bottom: var(--space-7);
}

.hero {
  position: relative;
}

@media (min-width: 1024px) {
  .hero {
    padding: var(--space-5) var(--gutter) 0;
  }
}

35:  --space-1: 4px;
36:  --space-2: 8px;
37:  --space-3: 12px;
38:  --space-4: 16px;
39:  --space-5: 24px;
40:  --space … [31 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && python3 - <<'EOF'
p='apps/web/src/features/restaurant/RestaurantScreen.module.css'
s=open(p).read()
s=s.replace("""  .hero {
    padding: var(--space-5) var(--gutter) 0;
  }""","""  /* Margin, not padding: the floating Back and Share buttons are placed
     against .hero's box, so it has to be the photo's own edges. */
  .hero {
    margin: var(--space-5) var(--gutter) 0;
  }""")
open(p,'w').write(s)
EOF
cat > /home/user/rv/hero.cjs <<'EOF'
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ … [262 more chars]
```

`Read`

```
/home/user/rv/hero-fixed.png
```

<details><summary>result</summary>

```
(Bash completed with no output)
```

</details>

<details><summary>result</summary>

```
[image]
```

</details>

`Bash`

```
cd /home/user/repo && git commit -qam "fix(web): keep the restaurant's Back and Share buttons inside the photo on desktop

At 1024px and up the hero's inset was padding, so the floating buttons were
placed from the padded box and sat on the photo's corners.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]"
python3 - <<'EOF'
p='apps/web/src/features/restaurant/ImageCarousel.tsx'
s=open(p).read()
s=s.replace("""  const trackRef = useRef<HTMLDivElement>(null);
""","""  const trackRef = useRef<HTMLDivElement>(null); … [924 more chars]
```

<details><summary>result</summary>

```
36:        ref={trackRef}
77:            ref={prevRef}
91:            ref={nextRef}
```

</details>

`Bash`

```
cd /home/user/repo && python3 - <<'EOF'
p='apps/web/src/features/restaurant/ImageCarousel.tsx'
s=open(p).read()
s=s.replace("""  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
""","")
s=s.replace("            ref={prevRef}\n","").replace("            ref={nextRef}\n","")
s=s.replace("""              // This button hides on the first photo: hand focus over before it does.
              if (index === 1) nextRef.current?.focus();""","""              // This button hides on the first photo, so keep focus on the photos.
              if (index == … [1053 more chars]
```

<details><summary>result</summary>

```
diff --git a/apps/web/src/features/restaurant/ImageCarousel.tsx b/apps/web/src/features/restaurant/ImageCarousel.tsx
index 3ac646c..4deef4d 100644
--- a/apps/web/src/features/restaurant/ImageCarousel.tsx
+++ b/apps/web/src/features/restaurant/ImageCarousel.tsx
@@ -73,7 +73,11 @@ export function ImageCarousel({
             className={`${styles.arrow} ${styles.prev}`}
             aria-label="Previ … [940 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && git commit -qam "fix(web): keep keyboard focus when a carousel arrow hides

On the first and last photo the arrow disables itself, which dropped focus
to the page. Focus now moves to the photo strip before that happens.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]"
sed -n 1,25p apps/web/src/features/dish/DishOrderPanel.module.css
```

<details><summary>result</summary>

```
.panel {
  position: sticky;
  bottom: 0;
  z-index: 5;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  margin: var(--space-5) calc(var(--gutter) * -1) 0;
  padding: var(--space-5) var(--gutter) calc(var(--space-5) + env(safe-area-inset-bottom));
  border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  background: var(--surface-2);
}

@media (min-width: 1024px) {
  .panel { … [145 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && python3 - <<'EOF'
p='apps/web/src/features/dish/DishOrderPanel.module.css'
s=open(p).read()
s=s.replace("""@media (min-width: 1024px) {
  .panel {
    position: sticky;
    top: var(--space-5);
    bottom: auto;
    margin: 0;
    border-radius: var(--radius-lg);
  }
}""","""/* Desktop: still pinned to the bottom of the window, so Add to cart stays
   in view however many options the dish has. */
@media (min-width: 1024px) {
  .panel {
    bottom: var(--space-5);
    margin: var(--space-5) 0 0;
    border-radius: var(--radius-lg);
    box-shadow: 0 8px 24px rgb(24 28 46 / … [556 more chars]
```

`Read`

```
/home/user/rv/f5.png
```

<details><summary>result</summary>

```
{ x: 688, y: 661.703125, width: 448, height: 62 }
```

</details>

<details><summary>result</summary>

```
[image]
```

</details>

`Bash`

```
cd /home/user/repo && git commit -qam "fix(web): pin the dish order panel to the bottom on desktop too

At 1280x800 the panel sat below the options and Add to cart was half off
screen. It now sticks to the bottom of the window, as on phones.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]"
python3 - <<'EOF'
p='apps/web/src/features/restaurant/ImageCarousel.tsx'
s=open(p).read()
s=s.replace("""    track.scrollTo({ left: target * track.clientWidth, behavior: 'smooth' });""","""    // Jump instead of gliding for peop … [504 more chars]
```

<details><summary>result</summary>

```
--- a/apps/web/src/features/restaurant/ImageCarousel.tsx
+++ b/apps/web/src/features/restaurant/ImageCarousel.tsx
-    track.scrollTo({ left: target * track.clientWidth, behavior: 'smooth' });
+    // Jump instead of gliding for people who ask for less motion (SPEC §9).
+    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
+    track.scrollTo({
+      left: targe … [1212 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && git commit -qam "fix(web): jump between photos when reduced motion is on

The carousel's smooth scroll ignored prefers-reduced-motion (SPEC §9).

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]"
python3 - <<'EOF'
p='apps/web/src/features/catalog/DishCard.tsx'
s=open(p).read()
s=s.replace("""  subtitle?: 'restaurant' | 'tagline';
}""","""  subtitle?: 'restaurant' | 'tagline';
  /** A fallback for the placeholder picture when the name doesn't say, e.g. the menu category. */
  imageHint?: string; … [1362 more chars]
```

<details><summary>result</summary>

```
apps/web/src/features/catalog/DishCard.tsx            | 15 ++++++++++++---
 apps/web/src/features/restaurant/RestaurantScreen.tsx |  6 +++++-
 2 files changed, 17 insertions(+), 4 deletions(-)
 Test Files  1 passed (1)
      Tests  6 passed (6)
 Test Files  3 passed (3)
      Tests  31 passed (31)
 Test Files  7 passed (7)
      Tests  25 passed (25)
```

</details>

**Claude:** Checks pass. Verifying the placeholder and running axe again before I commit and push.

`Bash`

```
cd /home/user/repo && git commit -qam "fix(web): pick dish placeholders from the menu category too

Only the dish name chose the illustration, so a pizza like Veggie Supreme
got the generic plate. On the restaurant menu the category is a fallback hint.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]"
cd /home/user/rv && node shots.cjs 2>&1 | grep -v "404"; node -e "
const { chromium } = require('playwright');(async()=>{const b=await chromium.launch();const p=await(await b.newContext({viewport:{width:1280,height:80 … [229 more chars]
```

<details><summary>result</summary>

```
phone rest []
phone rest-closed []
phone dish []
phone dish-wings []
phone console errors [
]
desk rest []
desk rest-closed []
desk dish []
desk dish-wings []
desk console errors [
]
🍕
```

</details>

`Bash`

```
cd /home/user/repo && git fetch -q origin feature/m2-5-restaurant-dish && git log --oneline HEAD..FETCH_HEAD; git push -q origin HEAD:feature/m2-5-restaurant-dish 2>&1 | tail -2; git log --oneline origin/main..HEAD
```

<details><summary>result</summary>

```
2994054 fix(web): pick dish placeholders from the menu category too
83aab5c fix(web): jump between photos when reduced motion is on
6a9e870 fix(web): pin the dish order panel to the bottom on desktop too
9f16340 fix(web): keep keyboard focus when a carousel arrow hides
7298884 fix(web): keep the restaurant's Back and Share buttons inside the photo on desktop
adee8ce fix(web): raise the contrast of … [288 more chars]
```

</details>

`Bash`

```
cd /home/user/repo && gh api "repos/mdhirsch13/claude-customer-food-app/pulls/6/reviews/6231748274/comments" --jq '.[] | "\(.id) \(.body[0:40])"'
```

<details><summary>result</summary>

```
4833853216 **Medium · Carousel isn't keyboard-opera
4833853222 **Medium · Contrast.** `--muted` on `--s
4833853232 **Medium · Desktop hero buttons.** At 10
4833853236 **Minor · Focus is lost at the ends.** P
4833853243 **Minor · Desktop order panel.** `positi
4833853250 **Nit · Reduced motion.** `behavior: 'sm
4833853259 **Nit · Placeholder.** Only the dish nam
```

</details>

`Bash`

```
cd /home/user/repo && F=$'\n\n---\n_Generated by [Claude Code]([claude.ai link])_'; while read id sha; do gh api -X POST repos/mdhirsch13/claude-customer-food-app/pulls/6/comments/$id/replies -f body="Fixed in $sha.$F" --jq .id; done <<'EOF'
4833853216 e298df4
4833853222 adee8ce
4833853232 7298884
4833853236 9f16340
4833853243 6a9e870
4833853250 83aab5c
4833853259 2994054
EOF
```

<details><summary>result</summary>

```
4833872693
4833872855
4833873018
4833873157
4833873313
4833873484
4833873616
```

</details>

_Checklist:_

```
Comment on and fix PR #6

✓ Post 7 review comments
✓ Fix 1: keyboard carousel
✓ Fix 2: note contrast
✓ Fix 3: desktop hero buttons
✓ Fix 4: carousel arrow focus
✓ Fix 5: desktop order panel
✓ Fix 6: reduced-motion scroll
✓ Fix 7: dish placeholder hint
✓ Run checks and push
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude → Maxwell:**

> All 7 findings now have a fix on [PR 6](https://github.com/mdhirsch13/claude-customer-food-app/pull/6), one commit each. I posted the [review](https://github.com/mdhirsch13/claude-customer-food-app/pull/6#pullrequestreview-6231748274) and replied to each comment with its commit. `npm run check` passes (6 shared, 31 API and 25 web tests). axe now finds nothing on the restaurant and dish pages at phone or desktop width, and there are no console errors.
>
> The PR body has these out-of-date screenshots:
> - `restaurant-desktop.png`, because the Back and Share buttons moved
> - `dish-desktop.png`, because the order panel is now pinned to the bottom
> - `restaurant.png`, `restaurant-menu.png` and the GIF, because Veggie Supreme now shows a pizza instead of a plate
> - the dish phone shots, where only the note's colour changed slightly

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

**Claude:** All 7 fixes are pushed to [PR 6](https://github.com/mdhirsch13/claude-customer-food-app/pull/6), one commit each. I left the thread open until the PR merges.
