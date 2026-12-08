# Review motion PR

_2026-12-08 04:09 to 2026-12-08 04:17 UTC_

`Bash`

```
cd /home/user/claude-customer-food-app && git diff origin/main...HEAD -- docs | tail -5; sed -n '/^## 11/,/^## 12/p' docs/SPEC.md; ls Designs | head -50
```

<details><summary>result</summary>

```
| How the network scenarios and Order again behave (added 2026-12-08, M4 part 5). §8.1 says the client aborts after 8s, and that Order again refills the cart. | Place order waits at most 8s for every order, not only in Demo Mode, and then says "We're not sure your order went through." with **Check again**, which resends the same idempotency key. Demo `timeout` drops the answer to the first send of … [4703 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web/src && grep -rn "animation" --include=*.css . | grep -v "^./ui/Dialog.module.css" ; echo ---; grep -rn "@keyframes" --include=*.css . ; echo ---; sed -n 1,90p ui/Dialog.module.css
```

<details><summary>result</summary>

```
ui/IconButton.module.css:55:  animation: bump 300ms var(--ease-out);
features/catalog/HeroActions.module.css:25:  animation: rise-in var(--duration-base) var(--ease-out);
ui/Dialog.module.css:6:  animation: fade-in var(--duration-base) var(--ease-out);
ui/Dialog.module.css:50:  animation: pop-in var(--duration-base) var(--ease-out);
ui/Dialog.module.css:59:  animation: slide-up var(--duration-slid … [4712 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web/src && grep -rn "DishCard\|DishGrid" --include=*.tsx . | grep -v test; sed -n 1,40p features/catalog/HeroActions.module.css; sed -n 40,60p features/cart/PlaceOrder.module.css; grep -rn "badge=" --include=*.tsx . | grep -v test
```

<details><summary>result</summary>

```
features/catalog/DishCard.tsx:7:import styles from './DishCard.module.css';
features/catalog/DishCard.tsx:14:interface DishCardProps {
features/catalog/DishCard.tsx:30:export function DishCard({
features/catalog/DishCard.tsx:36:}: DishCardProps) {
features/catalog/DishCard.tsx:81:export function DishGrid({
features/catalog/DishCard.tsx:87:  subtitle?: DishCardProps['subtitle'];
features/catalog/Di … [1648 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web/src && sed -n 90,125p features/restaurant/RestaurantScreen.tsx; sed -n 80,110p features/catalog/DishCard.tsx; cat features/cart/CartButton.tsx
```

<details><summary>result</summary>

```
key={s.category.id}
                  mode="radio"
                  data-value={s.category.id}
                  className={styles.chip}
                  selected={s.category.id === section.category.id}
                  onClick={() => showMenu(s.category.id)}
                >
                  {s.category.name}
                </Chip>
              ))}
            </RadioGroup>
            <se … [2106 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && (npm ci --silent >/dev/null 2>&1; npm run check 2>&1 | tail -15; npm run build 2>&1 | tail -5); grep -o "animation:[^;}]*rise-in[^;}]*" apps/web/dist/assets/*.css; grep -o "@keyframes [^{]*rise-in[^{]*" apps/web/dist/assets/*.css
```

<details><summary>result</summary>

```
> vitest run


 RUN  v5.1.2 /home/user/claude-customer-food-app/apps/web


 Test Files  24 passed (24)
      Tests  96 passed (96)
   Start at  04:10:49
   Duration  6.66s (environment 47%, tests 23%, import 11%, setup 11%, transform 8%)

Environment  jsdom was created 24 times · 8.06s total, 47% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolatio … [625 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -A15 '"scripts"' package.json; ls apps/server;
```

<details><summary>result</summary>

```
"scripts": {
    "dev": "concurrently -n api,web -c blue,magenta \"npm run dev -w @food/server\" \"npm run dev -w @food/web\"",
    "dev:phone": "concurrently -n api,web -c blue,magenta \"npm run dev -w @food/server\" \"npm run dev -w @food/web -- --host\"",
    "build": "npm run build -w @food/web",
    "start": "npm run start -w @food/server",
    "db:reset": "npm run db:reset -w @food/server", … [443 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && (npm run db:reset >/dev/null 2>&1; nohup npm start > /tmp/server.log 2>&1 &) ; sleep 6; tail -5 /tmp/server.log; curl -s localhost:3000/api/dishes?limit=1 | head -c 300; grep -rn "PORT" apps/server/src/*.ts | head
```

<details><summary>result</summary>

```
> @food/server@0.0.0 start
> tsx src/index.ts

API listening on http://localhost:3001
apps/server/src/config.ts:8:  port: Number(process.env.PORT ?? 3001),
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && curl -s localhost:3001/api/restaurants | head -c 400; echo; curl -s localhost:3001/ | head -c 200
```

<details><summary>result</summary>

```
{"restaurants":[{"id":"the-golden-coop","name":"The Golden Coop","image":{"url":null,"alt":"Inside The Golden Coop"},"cuisines":["Sandwich","Chicken","Drinks"],"rating":4.9,"ratingCount":1502,"deliveryFeeCents":0,"deliveryMinutes":{"min":20,"max":25},"priceLevel":2,"isOpen":true,"opensAt":null},{"id":"pansi-restaurant","name":"Pansi Restaurant","image":{"url":null,"alt":"Inside Pansi Restaurant"}, … [201 more chars]
```

</details>

`Bash`

```
mkdir -p /tmp/pw && cat > /tmp/pw/vt.js <<'EOF'
const { chromium, devices } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  for (const reduced of ['no-preference','reduce']) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], reducedMotion: reduced });
  const page = await ctx.newPage();
  page.on('console', m => console.log('console', m.type(), m.text()));
  page.on('pageerror', e => console.log('pageerror', e.message));
  await page.addInitScript(() => {
    const orig = document.startViewTransition?.bind(document);
    window.__vt = []; … [1896 more chars]
```

<details><summary>result</summary>

```
Exit code 1
no-preference badge before []
plus count 1
node:internal/process/promises:394
    triggerUncaughtException(err, true /* fromPromise */);
    ^

locator.getAttribute: Timeout 30000ms exceeded.
Call log:
[2m  - waiting for locator('a[aria-label^="Cart"]').first()[22m

    at /tmp/pw/vt.js:30:116 {
  log: [ `  - waiting for locator('a[aria-label^="Cart"]').first()` ],
  name: 'TimeoutEr … [24 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web/src && grep -rln "<CartButton" . ; grep -n "aria-label\|label=" features/catalog/DishCard.tsx | head
```

<details><summary>result</summary>

```
features/search/SearchScreen.tsx
features/categories/CategoriesScreen.tsx
features/home/HomeHeader.tsx
68:        aria-label={addLabel(dish, unavailable)}
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web/src && cat features/cart/CartBar.tsx | head -60; grep -rn "Add\b\|addLabel" features/search/*.tsx | head -5
```

<details><summary>result</summary>

```
import { formatCents } from '@food/shared';
import { Link, useMatches } from 'react-router';
import { BagIcon, ChevronRightIcon } from '../../ui/icons';
import { estimatedSubtotalCents, itemCount } from './cart';
import { useCartFeedback } from './cartFeedback';
import { useCart } from './useCart';
import styles from './CartBar.module.css';

/** Routes opt in with `handle: { cartBar: true }`: the … [1081 more chars]
```

</details>

`Bash`

```
cd /tmp/pw && python3 - <<'EOF'
s=open('vt.js').read()
start=s.index("  // badge before"); end=s.index("  await page.locator('article a[href^=\"/dishes/\"]').first().click();")
s=s[:start]+s[end:]
open('vt.js','w').write(s)
EOF
node vt.js
```

<details><summary>result</summary>

```
no-preference vt [{"started":163.20000000001164,"ready":true,"anims":["::view-transition-group(root) 250","::view-transition-group(dish-image) 320","::view-transition-new(root) 240","::view-transition-new(root) 240","::view-transition-old(root) 240","::view-transition-old(root) 240","::view-transition-new(dish-image) 320","::view-transition-new(dish-image) 320","::view-transition-old(dish-image) 3 … [756 more chars]
```

</details>

`Bash`

```
cd /tmp/pw && sed -i "s/rec.finished = performance.now() - rec.started/rec.finished = performance.now() - rec.started, rec.fin2 = performance.now()/; s/rec.ready = true;/rec.ready = performance.now();/" vt.js && sed -i "s/const t = orig(arg);/const t = orig(arg); t.updateCallbackDone.then(()=>rec.upd=performance.now(), e=>rec.updErr=String(e)); t.finished.catch(e=>rec.finErr=String(e));/" vt.js && node vt.js 2>&1 | grep vt
```

<details><summary>result</summary>

```
no-preference vt [{"started":171,"fin2":171,"upd":192.39999999999418,"ready":194.79999999998836,"anims":["::view-transition-group(root) 250","::view-transition-group(dish-image) 320","::view-transition-new(root) 240","::view-transition-new(root) 240","::view-transition-old(root) 240","::view-transition-old(root) 240","::view-transition-new(dish-image) 320","::view-transition-new(dish-image) 320"," … [600 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web/src && grep -n "toast" -A3 features/catalog/HeroActions.tsx | head -20; grep -n "createBrowserRouter\|createMemoryRouter" -r . | grep -v test | head -3
```

<details><summary>result</summary>

```
28:      <p role="status" className={message ? styles.toast : 'visually-hidden'}>
29-        {message}
30-      </p>
31-    </div>
app/router.tsx:2:import { createBrowserRouter } from 'react-router';
app/router.tsx:36:export const router = createBrowserRouter(routes);
```

</details>

_Checklist:_

```
Review motion PR

✓ Read the PR diff and SPEC §11
✓ Check phones, desktop, reduced motion, focus, browser fallbacks, performance
✓ Report findings and ask about posting them
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude asks Maxwell (decision card):** Post these 3 findings on PR 17 and push a fix for each?

> - Post and fix all 3: I comment on each finding, push one small fix commit per finding, and reply under each comment with its commit.
> - Post comments only: I comment on the PR and leave the fixes to you or the author thread.
> - Don't post: Nothing goes on the PR; the findings stay here.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","note":"Card posted in this thread. Keep working; end the turn with post_message or no_reply_needed as usual. The choice reaches you later as a wake. If the person answers in words instead of tapping, or the question stops mattering, close the card with close_decision (message_id below), naming the option you took."}
```

</details>

**Claude → Maxwell:**

> [PR 17](https://github.com/mdhirsch13/claude-customer-food-app/pull/17) looks solid. Checks and the build pass (96 web tests), and nothing is high severity. In Chromium on an iPhone 13 size, tapping a card runs the `dish-image` transition over 320ms. With reduced motion it becomes a 150ms fade with no movement. Focus lands on the dish title, and browsers without View Transitions just open the page.
>
> **Medium**
> 1. **You'll never actually see the cart badge bump.** The cart badge only shows on Home, Search and Categories, and you can't add a dish from any of those screens. On top of that, the first add (empty cart to 1) wouldn't bump anyway, because the badge only appears at that moment. Fix: count going from 0 to 1 as a change, and note in the SPEC row and PR body that the bump will be visible once the desktop top bar (D11) puts the cart in every header.
>
> **Low**
> 2. **SPEC §11 is out of date on motion.** It still says "Motion `layoutId`, spring" and "Until Motion arrives in M5, reduced motion makes the slide near-instant". Fix: add a dated note under §11 pointing to the new "How the motion is built" row.
> 3. **The Back/Share toast on the dish page never animates.** This was already broken before this PR. Its `rise-in` animation lives in a CSS Module, so the name gets renamed and matches no keyframes. If it did play, it would also drop the toast's `translateX(-50%)` and make it jump sideways. Fix: give it its own keyframes that keep the centering.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git status --short | head; sed -n 1,60p apps/web/src/ui/IconButton.tsx | sed -n 14,45p
```

<details><summary>result</summary>

```
/**
 * The count in the corner. When it changes after the screen opened (an item
 * was added), it gives a small bump (SPEC §11); keying by the value replays
 * the animation on each change, but not on arrival at a screen.
 */
function Badge({ value }: { value: number }) {
  const [atMount] = useState(value);
  const changed = value !== atMount;
  return (
    <span
      key={value}
      classNa … [390 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/web/src/ui/IconButton.tsx'
s=open(p).read()
old=s[s.index('/**\n * The count in the corner.'):s.index('export function IconButton(')]
new='''/**
 * The count in the corner. When it changes after the screen opened (an item
 * was added), it gives a small bump (SPEC §11); keying by the value replays
 * the animation on each change, but not on arrival at a screen.
 */
function Badge({ value, bump }: { value: number; bump: boolean }) {
  return (
    <span
      key={value}
      className={[styles.badge, bump && styles.bump].filt … [1136 more chars]
```

<details><summary>result</summary>

```
11:  badge?: number;
      Tests  2 passed (2)
   Start at  04:13:16
   Duration  495ms (environment 65%, setup 15%, transform 8%, import 6%, tests 5%, worker 1%)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git stash push apps/web/src/ui/IconButton.tsx -q && npx vitest run --root apps/web src/ui/IconButton.test.tsx 2>&1 | grep -E "Tests|✗|×" | head -3; git stash pop -q && git status --short
```

<details><summary>result</summary>

```
× bumps for the first item, when the badge first appears 6ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
      Tests  1 failed | 1 passed (2)
 M apps/web/src/ui/IconButton.test.tsx
 M apps/web/src/ui/IconButton.tsx
```

</details>

**Claude:** Now the SPEC row tweak for finding 1, then commit.

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='docs/SPEC.md'
s=open(p).read()
old='The "Added to cart" sheet still disappears at once when it closes: it unmounts on dismiss, and an exit would need it kept mounted.'
assert old in s
s=s.replace(old, old+' The cart badge bumps whenever its count changes, the first item included, but today it sits only in the Home, Search and Categories headers, where nothing is added, so the bump shows once the desktop top bar (D11) carries the cart.')
open(p,'w').write(s)
EOF
npx prettier --check docs/SPEC.md apps/web/src/ui/IconButton*.tsx && gi … [416 more chars]
```

<details><summary>result</summary>

```
Checking formatting...
All matched files use Prettier code style!
8f848d6 fix(web): the cart badge bumps for the first item too
```

</details>

**Claude:** Finding 2: dated note under §11.

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='docs/SPEC.md'
s=open(p).read()
anchor='Until Motion arrives in M5, reduced motion makes the slide near-instant rather than a 150ms fade.\n'
assert anchor in s
s=s.replace(anchor, anchor+'\n> **2026-12-08 (M5 part 2):** no `motion` library was added, so the "Motion `layoutId`, spring" and "TS constant for Motion" above no longer apply. The card-to-dish expand is a View Transition that eases out over 320ms, durations and easing live only in `tokens.css`, and reduced motion now gives 150ms fades. See "How the motion is built" in the d … [372 more chars]
```

<details><summary>result</summary>

```
Checking formatting...
All matched files use Prettier code style!
94042ff docs: SPEC §11 notes that motion is built without the motion library

> **2026-12-08 (M5 part 2):** no `motion` library was added, so the "Motion `layoutId`, spring" and "TS constant for Motion" above no longer apply. The card-to-dish expand is a View Transition that eases out over 320ms, durations and easing live only in `t … [127 more chars]
```

</details>

**Claude:** Finding 3: the toast keyframes.

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/web/src/features/catalog/HeroActions.module.css'
s=open(p).read()
old='  animation: rise-in var(--duration-base) var(--ease-out);\n}\n'
assert old in s
s=s.replace(old,'''  animation: toast-in var(--duration-base) var(--ease-out);
}

/* Its own keyframes: rise-in lives in global.css, so a module can't name it,
   and it would drop the translateX(-50%) that centres the toast. */
@keyframes toast-in {
  from {
    opacity: 0;
    transform: translate(-50%, calc(12px * var(--motion)));
  }
}
''')
open(p,'w').write(s)
EOF
npx pret … [171 more chars]
```

<details><summary>result</summary>

```
Checking formatting...
All matched files use Prettier code style!
@keyframes _toast-in_m4pdb_35{0%{opacity:0;transform:translate(-50%, calc(12px * var(--motion)))}
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && pkill -f "tsx src/index.ts"; (nohup npm start > /tmp/server.log 2>&1 &); sleep 5; cat > /tmp/pw/toast.js <<'EOF'
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'] });
  const p = await ctx.newPage();
  await p.goto('http://localhost:3001/dishes/the-golden-coop--club-sandwich');
  await p.waitForSelector('h1');
  const btns = await p.locator('[class*=actions] button').evaluateAll(bs => bs.map(b => b.getAttribute('aria-label')));
  console.lo … [359 more chars]
```

<details><summary>result</summary>

```
[ 'Back', 'Share Triple Club' ]
[ "Couldn't copy the link", [ '_toast-in_m4pdb_35 running' ] ]
Shell cwd was reset to /home/user
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git commit -qam "fix(web): the dish page's share toast rises in, staying centred

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && git log --oneline -4 && npm run check 2>&1 | grep -E "Tests|error|fail" | head
```

<details><summary>result</summary>

```
53d470d fix(web): the dish page's share toast rises in, staying centred
94042ff docs: SPEC §11 notes that motion is built without the motion library
8f848d6 fix(web): the cart badge bumps for the first item too
ccc3cf2 fix(web): keep Back on the dish page while it loads from a card
      Tests  6 passed (6)
      Tests  73 passed (73)
      Tests  97 passed (97)
```

</details>

<details><summary>result</summary>

```
Acknowledged — no reply sent.
```

</details>

**Maxwell:**

> Chose "Post and fix all 3" on the decision card asking "Post these 3 findings on PR 17 and push a fix for each?"

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin feature/m5-2-motion && git log --oneline HEAD..origin/feature/m5-2-motion; git show ccc3cf2:apps/web/src/ui/IconButton.tsx | grep -n "const \[atMount\]"; git show ccc3cf2:docs/SPEC.md | grep -n "How the motion is built"
```

<details><summary>result</summary>

```
21:  const [atMount] = useState(value);
96:| How the motion is built (added 2026-12-08, M5 part 2). §3 picks the `motion` library for the card-to-dish "expand" and the eased sheets, and §11 says the cart sheet eases out. | No animation library. The expand uses the browser's View Transitions through React Router's `<Link viewTransition>`: only the card being opened carries `view-transition-name: di … [904 more chars]
```

</details>

`Bash`

```
cd /tmp && cat > review.json <<'EOF'
{
  "commit_id": "ccc3cf2REPLACE",
  "event": "COMMENT",
  "body": "Independent review of M5 part 2. Checks and build pass. In Chromium at iPhone 13 size the card-to-dish `dish-image` transition runs (320ms), reduced motion turns it into a 150ms fade with no movement, focus lands on the dish title, and browsers without View Transitions just navigate. Three findings below (one is on a file outside the diff, posted as a separate comment). I'll push one fix commit per finding and reply under each.\n\n---\n_Generated by [Claude Code]([claude.ai link])_", … [2175 more chars]
```

<details><summary>result</summary>

```
6234229955
4835865093	apps/web/src/ui/IconButton.tsx	21
4835865098	docs/SPEC.md	96
7505705532
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin feature/m5-2-motion && git log --oneline HEAD..origin/feature/m5-2-motion; for i in 1 2 3 4; do git push -q origin HEAD:feature/m5-2-motion && break; sleep $((i*2)); done; git log --oneline -3 --format="%H %s"
```

<details><summary>result</summary>

```
ff4ea77 fix(web): float the Demo pill over the screen instead of pushing it down
To https://github.com/mdhirsch13/claude-customer-food-app
 ! [rejected]        HEAD -> feature/m5-2-motion (non-fast-forward)
error: failed to push some refs to 'https://github.com/mdhirsch13/claude-customer-food-app'
hint: Updates were rejected because a pushed branch tip is behind its remote
hint: counterpart. If yo … [1898 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git show --stat ff4ea77 | head -15 && git rebase -q origin/feature/m5-2-motion && npm run check 2>&1 | grep -E "Tests |error" ; git push -q origin HEAD:feature/m5-2-motion && git log --format="%H %s" -3
```

<details><summary>result</summary>

```
commit ff4ea77b6b8713855972f39c98dd54d1f1319b76
Author: Claude <noreply@anthropic.com>
Date:   Tue Dec 8 04:16:14 2026 +0000

    fix(web): float the Demo pill over the screen instead of pushing it down
    
    Since the pill got its own row, every screen sat 36px lower while Demo Mode was on. The pill now sits in a zero-height row after the offline banner and the cart reset notice, so it takes n … [816 more chars]
```

</details>

`Bash`

```
R=mdhirsch13/claude-customer-food-app; U=https://github.com/$R/commit; F=$'\n\n---\n_Generated by [Claude Code]([claude.ai link])_'
gh api repos/$R/pulls/17/comments/4835865093/replies -f body="Fixed in [20b0251]($U/20b0251a3339eb5bef12482ffc09c0c9c7949f02): \`Content\` remembers the count at mount, so 0 to 1 bumps (new test), and the SPEC row says the bump shows once the D11 top bar carries the cart.$F" --jq .id
gh api repos/$R/pulls/17/comments/4835865098/replies -f body="Fixed in [dfb3c85]($U/dfb3c85eb38b61e40b89fca422e79200473eb2de): a dated note under §11 says no motion library was … [303 more chars]
```

<details><summary>result</summary>

```
4835871328
4835871492
7505723957
```

</details>

**Claude → Maxwell:**

> I posted all 3 findings on [PR 17](https://github.com/mdhirsch13/claude-customer-food-app/pull/17) and pushed one fix for each. Each comment has a reply naming its fix commit:
>
> - [20b0251](https://github.com/mdhirsch13/claude-customer-food-app/commit/20b0251a3339eb5bef12482ffc09c0c9c7949f02): the cart badge now bumps for the first item too. A new test covers it, and the SPEC row notes that you'll only see the bump once the desktop top bar exists.
> - [dfb3c85](https://github.com/mdhirsch13/claude-customer-food-app/commit/dfb3c85eb38b61e40b89fca422e79200473eb2de): a dated note in SPEC §11 says no motion library was added.
> - [efb186c](https://github.com/mdhirsch13/claude-customer-food-app/commit/efb186cbcc323096784f02dd9d4038764d9822e2): the Share toast now animates and stays centred.
>
> While I was working, the author pushed a Demo pill fix, so I put my commits on top of it. `npm run check` passes after that (97 web tests).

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
{"thread_id":"cmsg_…","resolved":true,"resolved_at":"2026-12-08T04:17:31Z","transitioned":true}
```

</details>

**Claude:** I posted all 3 findings on PR 17 and pushed one fix for each. Each comment has a reply naming the commit that fixed it.

1. **The cart badge bump was never visible (medium):** fixed in 20b0251.
   - **First item:** the badge only appears once the cart has an item, so going from empty to 1 never bumped. It does now, and a new test covers it.
   - **Where it shows:** the cart badge is only in the Home, Search and Categories headers, and you can't add a dish from any of those. You'll see the bump once the desktop top bar puts the cart in every header, and the SPEC row now says that.
2. **SPEC §11 still described the motion library (low):** it mentioned "Motion `layoutId`, spring" and reduced motion waiting for Motion. Fixed in dfb3c85, which adds a dated note under §11 pointing to the new "How the motion is built" row.
3. **The dish page's Share toast never animated (low):** this was broken before this PR. Its animation was named in a CSS Module but defined globally, so it matched nothing. Fixed in efb186c: it now has its own animation that keeps it centred, and I checked in Chromium that it plays.

Everything else looked right in Chromium at iPhone 13 size. Tapping a card grows its picture into the dish page over 320ms. With reduced motion that becomes a 150ms fade with no movement. Focus lands on the dish title, and browsers without view transitions just open the page.

While I was working, the author pushed a Demo pill fix, so I put my commits on top of it. `npm run check` passes after that (97 web tests).

The PR description still says the badge bumps when an item is added, which isn't visible yet; the author's verify pass updates the PR body.
