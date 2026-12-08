# Review dialog buttons and tracker PR

_2026-12-08 03:39 to 2026-12-08 03:46 UTC_

`Bash`

```
cd /home/user/claude-customer-food-app && grep -n "^## " docs/SPEC.md; awk '/^## 11/,/^## 12/' docs/SPEC.md | head -60; ls Designs | head -40
```

<details><summary>result</summary>

```
25:## 1. Gaps and Decisions
111:## 2. Design review
150:## 3. Architecture
230:## 4. Screens and flows
305:## 5. Data model
345:## 6. API
495:## 7. Server state vs client state
514:## 8. States: loading, empty, error
583:## 9. Accessibility
600:## 10. Desktop-width layout
614:## 11. Motion
631:## 12. Seed data
643:## 13. Milestone plan
## 11. Motion

All durations and easing curves live in `tokens … [1801 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -rn "<Button" apps/web/src --include=*.tsx | grep -v test | grep -v "ui/ConfirmDialog"; grep -rln "Keep current cart\|Replace your cart\|Start a new order" apps/web/src
```

<details><summary>result</summary>

```
apps/web/src/ui/Chip.tsx:4:interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
apps/web/src/ui/StatusPanel.tsx:81:            <Button variant="secondary" onClick={onRetry}>
apps/web/src/features/not-found/NotFoundScreen.tsx:12:        actions={<ButtonLink to="/">Go home</ButtonLink>}
apps/web/src/features/orders/OrderStatusScreen.tsx:40:            extraAction={ … [2460 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -rn "Button.module" apps/web/src; cat apps/web/src/ui/ButtonLink.tsx 2>/dev/null; sed -n 140,165p apps/web/src/features/results/FiltersDialog.tsx
```

<details><summary>result</summary>

```
apps/web/src/ui/Button.tsx:2:import styles from './Button.module.css';
apps/web/src/ui/IconButton.tsx:3:import styles from './IconButton.module.css';
import { Link, type LinkProps } from 'react-router';
import styles from './ButtonLink.module.css';

/** A link that looks like a filled button, for the main action of an empty or Not found screen. */
export function ButtonLink({ className, ...props } … [592 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 40,75p apps/web/src/features/cart/PlaceOrder.tsx; node -v; (npm ci --silent >/tmp/ci.log 2>&1; echo ci $?)
```

<details><summary>result</summary>

```
!updating &&
    quote.fulfillment === fulfillment &&
    quote.canPlaceOrder;

  function onClick() {
    if (!ready || !request || !quote) return;
    const body: PlaceOrderRequest = {
      ...request,
      addressLabel: fulfillment === 'delivery' ? address.label : null,
      expectedTotalCents: quote.totalCents,
    };
    submit(body);
  }

  return (
    <div className={styles.bar}> … [768 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && (npm run check >/tmp/check.log 2>&1; echo check $?; tail -5 /tmp/check.log); grep -n '"dev\|"db:\|"start\|"build' package.json apps/*/package.json
```

<details><summary>result</summary>

```
check 0

Environment  jsdom was created 21 times · 6.91s total, 45% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

apps/server/package.json:8:    "dev": "tsx watch --clear-screen=false src/index.ts",
apps/ser … [819 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && npm run db:reset >/tmp/db.log 2>&1; (npm run dev > /tmp/dev.log 2>&1 &) ; sleep 12; tail -8 /tmp/dev.log; curl -s localhost:5173/api/restaurants | head -c 300
```

<details><summary>result</summary>

```
[api] > tsx watch --clear-screen=false src/index.ts
[api] 
[web] 
[web]   VITE v8.4.1  ready in 167 ms
[web] 
[web]   ➜  Local:   http://localhost:5173/
[web]   ➜  Network: use --host to expose
[api] API listening on http://localhost:3001
{"restaurants":[{"id":"the-golden-coop","name":"The Golden Coop","image":{"url":null,"alt":"Inside The Golden Coop"},"cuisines":["Sandwich","Chicken","Drinks"]," … [139 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -n "PlaceOrderRequest\b" -A25 packages/shared/src/*.ts | head -50; grep -rn "path=\|path:" apps/web/src/app/*.tsx | head -20; curl -s localhost:5173/api/restaurants/the-golden-coop | head -c 600
```

<details><summary>result</summary>

```
packages/shared/src/orders.ts:13:export const PlaceOrderRequest = QuoteRequest.extend({
packages/shared/src/orders.ts-14-  /** The delivery address's name ("Home"); null for pickup. */
packages/shared/src/orders.ts-15-  addressLabel: z.string().trim().min(1).max(80).nullable(),
packages/shared/src/orders.ts-16-  /** The total the customer saw. A different total from the server is 409 PRICE_CHANGED … [3302 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -rn "aria-label=" apps/web/src/features/restaurant/*.tsx apps/web/src/ui/DishCard*.tsx 2>/dev/null | head; grep -rn "Add .* to cart\|Quick add\|aria-label={\`Add" apps/web/src --include=*.tsx | grep -v test | head
```

<details><summary>result</summary>

```
apps/web/src/features/restaurant/RestaurantScreen.tsx:85:              aria-label="Menu category"
apps/web/src/features/restaurant/ImageCarousel.tsx:37:    <section className={styles.carousel} aria-roledescription="carousel" aria-label={label}>
apps/web/src/features/restaurant/ImageCarousel.tsx:43:        aria-label={`${label}, use the arrow keys to browse`}
apps/web/src/features/restaurant/ImageC … [392 more chars]
```

</details>

`Bash`

```
mkdir -p /tmp/rv && cd /tmp/rv && cat > shots.js <<'EOF'
const { chromium, devices } = require('playwright');
const B='http://localhost:5173';
(async()=>{
  const browser = await chromium.launch();
  const ctx = await browser.newContext({viewport:{width:320,height:640}});
  const p = await ctx.newPage();
  await p.goto(B+'/restaurants/the-golden-coop');
  await p.getByRole('button',{name:/^Add .* to cart$/}).first().click();
  await p.waitForTimeout(500);
  await p.goto(B+'/cart'); await p.waitForTimeout(1500);
  await p.getByRole('button',{name:/place order/i}).click();
  await p.waitForURL(/ … [2170 more chars]
```

<details><summary>result</summary>

```
http://localhost:5173/orders/01c0a586-131b-4ab3-b94d-b0dc68d73b8b
[
  'none|_fill-line_1osgm_121',
  '_pulse-ring_1osgm_121|none',
  'none|none',
  'none|none',
  'none|none'
]
focused: 
[]
after enter dialog open: 0
Shell cwd was reset to /home/user
```

</details>

`Bash`

```
cd /tmp/rv && cat > dlg.js <<'EOF'
const { chromium, devices } = require('playwright');
const B='http://localhost:5173';
(async()=>{
  const browser = await chromium.launch();
  for (const [name,opts] of [['320',{viewport:{width:320,height:640}}],['iphone',devices['iPhone 13']],['desktop',{viewport:{width:1280,height:800}}]]) {
  const ctx = await browser.newContext(opts);
  const p = await ctx.newPage();
  const rs=(await (await p.request.get(B+'/api/restaurants')).json()).restaurants;
  await p.goto(B+'/restaurants/'+rs[0].id);
  await p.getByRole('button',{name:/^Add .* to cart$/}).first(). … [734 more chars]
```

<details><summary>result</summary>

```
320 focused: Keep current cart focusvisible=false
[
  ' h=46 w=46 16px none',
  'Keep current cart h=44 w=240 16px none',
  'Start new order h=44 w=240 16px none'
]
iphone focused: Keep current cart focusvisible=false
[
  ' h=46 w=46 16px none',
  'Keep current cart h=44 w=310 16px none',
  'Start new order h=44 w=310 16px none'
]
desktop focused: Keep current cart focusvisible=false
[
  ' h=46 w= … [135 more chars]
```

</details>

`Read`

```
/tmp/rv/dialog-320.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Read`

```
/tmp/rv/track320.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Read`

```
/tmp/rv/track-reduced.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -n "picked_up\|ready_for_pickup\|isActive" apps/server/src/services/orderTimeline.ts | head; grep -n "Keep current cart\|toHaveFocus\|Replace cart" apps/web/src/features/*/*.test.tsx | head -20; git diff origin/main...HEAD -- README.md
```

<details><summary>result</summary>

```
13:  pickup: ['confirmed', 'preparing', 'ready_for_pickup', 'picked_up'],
20:  isActive: boolean;
50:    return { status: 'cancelled', timeline, estimatedReadyAt: cancelledAt, isActive: false };
62:    isActive: current < steps.length - 1,
apps/web/src/features/cart/useAddToCart.test.tsx:93:    expect(screen.getByRole('button', { name: 'Keep current cart' })).toHaveFocus();
apps/web/src/features/c … [7526 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 122,128p README.md; grep -n "reduce" -A8 apps/web/src/styles/global.css | head -14
```

<details><summary>result</summary>

```
- **Photos show illustrated placeholders.** That's expected for now: real photos are tracked as an open question in the spec (D10). Every image falls back to an illustration if it is missing.

## Status

| Milestone | Scope | State |
|---|---|---|
| M1 | Design review, architecture, `docs/SPEC.md` | Done |
119:@media (prefers-reduced-motion: reduce) {
120-  *,
121-  *::before,
122-  *::after {
123 … [176 more chars]
```

</details>

_Checklist:_

```
Review PR 16: dialog buttons and tracker pulse

✓ Read PR diff, SPEC D12/D13/§11 and designs
✓ Check phone sizes, desktop, accessibility, motion performance
✓ Report findings and ask about posting fixes
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude asks Maxwell (decision card):** Post these 3 findings on PR 16 and push a fix for each?

> - Post and fix all 3: I post 3 PR comments, push one small fix commit per finding, and reply under each comment with its commit.
> - Post comments only: I post the 3 comments on the PR and push no fixes.
> - Skip: Nothing goes on the PR; PR 16 stays as it is.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","note":"Card posted in this thread. Keep working; end the turn with post_message or no_reply_needed as usual. The choice reaches you later as a wake. If the person answers in words instead of tapping, or the question stops mattering, close the card with close_decision (message_id below), naming the option you took."}
```

</details>

**Claude → Maxwell:**

> I reviewed PR 16 and found nothing blocking. There are 3 small findings, and D12 and D13 work as specced. `npm run check` passes on the branch. In the real app at 320px, iPhone 13 and 1280px desktop, both dialog buttons are 44px in the same type, Keep current cart is the filled one, and it has focus. The tracker pulses only while the order is active, and with reduced motion it shows a still ring.
>
> **Medium:** the ring and the line both animate `box-shadow` and `background-size`. The browser has to redraw those on every frame for as long as the status page is open. Moving them to `transform` and `opacity` lets the GPU run them without redrawing, and the ring would use the `--brand` token instead of a hard-coded colour.
> **Low:** the README Status row for M5 has a stray `||`. That gives the 3-column table a 4th cell, so GitHub drops the "In progress" text.
> **Low:** no test pins down the D12 change itself. The current tests only check focus, which was already true before this PR, so I'd add a small `ConfirmDialog` test.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

**Claude:** Meanwhile I'll prepare the fixes locally, without pushing.

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/web/src/features/orders/OrderTracker.module.css'
s=open(p).read()
old_line=s[s.index('/* D13: the line from the last done step'):s.index('.dot {')]
new_line='''/* D13: the line from the last done step toward the one underway fills, again
   and again. An orange copy of the line grows over the grey one with a
   transform, so the browser doesn't repaint it on every frame. */
.step[data-leads-on]:not(:last-child)::after {
  background: var(--line);
}

.step[data-leads-on]:not(:last-child)::before {
  content: '';
  position: abs … [1569 more chars]
```

<details><summary>result</summary>

```
.../src/features/orders/OrderTracker.module.css    | 53 +++++++++++++++-------
 1 file changed, 37 insertions(+), 16 deletions(-)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/web/src/features/orders/OrderTracker.module.css'
s=open(p).read()
s=s.replace('''  border-radius: 50%;
  background: var(--brand);
  opacity: 0;''','''  border: 2px solid var(--brand);
  border-radius: 50%;
  opacity: 0;''')
s=s.replace('/* The pulse is its own circle, scaled and faded','/* The pulse is a ring of its own, scaled and faded')
s=s.replace('''    opacity: 0.45;
    transform: scale(1);''','''    opacity: 0.6;
    transform: scale(1);''')
open(p,'w').write(s)
EOF
cat > /tmp/rv/anim.js <<'EOF'
const { chromium, devi … [868 more chars]
```

<details><summary>result</summary>

```
(Bash completed with no output)
```

</details>

`Bash`

```
cd /tmp/rv && python3 -c "
from PIL import Image
ims=[Image.open(f'new-{n}-{t}.png') for n in 'ar' for t in (300,500,700)]
w=sum(i.width for i in ims)+50; h=max(i.height for i in ims)
o=Image.new('RGB',(w,h),'white'); x=0
for i in ims: o.paste(i,(x,0)); x+=i.width+10
o.save('strip.png')"
```

<details><summary>result</summary>

```
Shell cwd was reset to /home/user
```

</details>

`Read`

```
/tmp/rv/strip.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git add -A apps && git commit -qm "perf(web): run the tracker pulse and line fill on transform and opacity (D13)

The ring animated box-shadow and the line background-size, so the browser
repainted both on every frame while an order was active. The pulse is now
a ring of its own that scales and fades, and the line is an orange copy
that grows with scaleY. Reduced motion hides both and keeps the still ring.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && sed -i 's/(D13) … [411 more chars]
```

<details><summary>result</summary>

```
On branch review16
nothing to commit, working tree clean
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EMPTY_CART, type Cart } from './cart';
import { useAddToCart } from './useAddToCart';

const bistroCart: Cart = { … [511 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git log --oneline -3; grep -n "^| M5" README.md | cat -A | cut -c1-80; grep -n "^| M5" README.md | grep -o "(D13) .*"
```

<details><summary>result</summary>

```
ae287ef perf(web): run the tracker pulse and line fill on transform and opacity (D13)
772a6f5 docs: README M5 status and tests line for D12 and D13
73fe21d feat(web): animate the order step that is underway (D13)
132:| M5 | Motion, desktop layout and top bar (D11), equal "Start a new order?" 
(D13) |
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -i '132s/ || In progress:/ | In progress:/' README.md && git diff | tail -3 && git commit -qam "docs: fix the README M5 status row's extra table cell

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && git log --oneline -1
```

<details><summary>result</summary>

```
| M4 | Placing orders, Demo Mode failure scenarios, order status and history | Done: orders API, Place order, the status page, order history, Demo Mode with every §8.1 scenario, and Order again |
-| M5 | Motion, desktop layout and top bar (D11), equal "Start a new order?" buttons (D12), an animated in-progress step on the order tracker (D13), accessibility audit, Playwright end-to-end flows || In … [416 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && cat > apps/web/src/ui/ConfirmDialog.test.tsx <<'EOF'
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmDialog } from './ConfirmDialog';

function renderDialog() {
  const onOpenChange = vi.fn();
  const onConfirm = vi.fn();
  render(
    <ConfirmDialog
      open
      onOpenChange={onOpenChange}
      title="Replace your cart?"
      description="Your cart has items in it."
      keepLabel="Keep current cart"
      confirmLabe … [1213 more chars]
```

<details><summary>result</summary>

```
RUN  v5.1.2 /home/user/claude-customer-food-app/apps/web


 Test Files  1 passed (1)
      Tests  2 passed (2)
   Start at  03:44:43
   Duration  654ms (environment 51%, tests 20%, setup 11%, import 9%, transform 8%)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -i 's/the "Start a new order?" dialog focusing Keep and replacing the cart only on Start new order,/the "Start a new order?" dialog focusing Keep and replacing the cart only on Start new order, the shared confirm dialog making Keep the filled primary at the same size as the other button (D12),/' README.md && git diff --stat && (npm run check >/tmp/check.log 2>&1; echo check $?; grep -E "Tests +[0-9]" /tmp/check.log) && (npm run build >/tmp/build.log 2>&1; echo build $?)
```

<details><summary>result</summary>

```
README.md | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
check 0
      Tests  6 passed (6)
      Tests  73 passed (73)
      Tests  92 passed (92)
build 0
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git add -A && git commit -qm "test(web): pin down Keep as the confirm dialog's focused primary (D12)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && git log --oneline -4
```

<details><summary>result</summary>

```
455e82f test(web): pin down Keep as the confirm dialog's focused primary (D12)
b8c1139 docs: fix the README M5 status row's extra table cell
ae287ef perf(web): run the tracker pulse and line fill on transform and opacity (D13)
772a6f5 docs: README M5 status and tests line for D12 and D13
```

</details>

**Claude:** Fixes are ready locally; waiting on Maxwell's choice.

<details><summary>result</summary>

```
Acknowledged — no reply sent.
```

</details>

**Maxwell:**

> Chose "Post and fix all 3" on the decision card asking "Post these 3 findings on PR 16 and push a fix for each?"

`Bash`

```
cd /home/user/claude-customer-food-app && git show 772a6f5:apps/web/src/features/orders/OrderTracker.module.css | grep -n "animation: pulse-ring\|animation: fill-line"; git show 772a6f5:apps/web/src/ui/ConfirmDialog.tsx | grep -n "keepButtonRef} size"; git fetch -q origin feature/m5-1-dialog-buttons-tracker && git rev-parse FETCH_HEAD
```

<details><summary>result</summary>

```
37:  animation: fill-line 1.6s var(--ease-out) infinite;
86:  animation: pulse-ring 1.6s var(--ease-out) infinite;
47:        <Button ref={keepButtonRef} size="regular" block onClick={() => onOpenChange(false)}>
772a6f5444e446e6c3b8deb9286a09732bd2b84e
```

</details>

`Bash`

```
cd /tmp/rv && F=$'\n\n---\n_Generated by [Claude Code]([claude.ai link])_' && python3 - "$F" > review.json <<'EOF'
import json,sys
F=sys.argv[1]
print(json.dumps({"commit_id":"772a6f5444e446e6c3b8deb9286a09732bd2b84e","event":"COMMENT",
"body":"Independent review of M5 part 1. D12 and D13 work as specced at 320px, iPhone 13 and 1280px: both dialog buttons are 44px in the same type, Keep is the focused filled primary, and the tracker pulses only while active, with a still ring under reduced motion. `npm run check` passes. Three small findings below."+F,
"comments":[
{"path":"apps/web/src/ … [1574 more chars]
```

<details><summary>result</summary>

```
6233978389
4835652632	apps/web/src/features/orders/OrderTracker.module.css
4835652637	README.md
4835652647	apps/web/src/ui/ConfirmDialog.tsx
Shell cwd was reset to /home/user
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin feature/m5-1-dialog-buttons-tracker && git rev-parse --short FETCH_HEAD && for i in 1 2 3 4; do git push -q origin HEAD:feature/m5-1-dialog-buttons-tracker && break; sleep $((i*2)); done; git ls-remote origin feature/m5-1-dialog-buttons-tracker
```

<details><summary>result</summary>

```
772a6f5
455e82f588b04d77b986cbb7fcd10cb59399398f	refs/heads/feature/m5-1-dialog-buttons-tracker
```

</details>

`Bash`

```
cd /home/user && R=repos/mdhirsch13/claude-customer-food-app; U=https://github.com/mdhirsch13/claude-customer-food-app/commit; F=$'\n\n---\n_Generated by [Claude Code]([claude.ai link])_'
reply(){ gh api -X POST $R/pulls/16/comments/$1/replies -f body="$2$F" --jq .html_url; }
reply 4835652632 "Fixed in [ae287ef]($U/ae287ef): the pulse is now a ring on \`.dot::after\` that scales and fades, and the line fill is an orange \`::before\` that grows with \`scaleY\`. Both use \`var(--brand)\`, and reduced motion hides them and keeps the still ring."
reply 4835652637 "Fixed in [b8c1139]($U/b8c11 … [322 more chars]
```

<details><summary>result</summary>

```
https://github.com/mdhirsch13/claude-customer-food-app/pull/16#discussion_r4835653786
https://github.com/mdhirsch13/claude-customer-food-app/pull/16#discussion_r4835653896
https://github.com/mdhirsch13/claude-customer-food-app/pull/16#discussion_r4835654004
```

</details>

_Checklist:_

```
Review PR 16: dialog buttons and tracker pulse

✓ Read PR diff, SPEC D12/D13/§11 and designs
✓ Check phone sizes, desktop, accessibility, motion performance
✓ Report findings and ask about posting fixes
✓ Post 3 review comments on the PR
✓ Push one fix commit per finding (check and build pass)
✓ Reply under each comment with its fixing commit
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude → Maxwell:**

> All 3 findings are on [PR 16](https://github.com/mdhirsch13/claude-customer-food-app/pull/16), each with its own fix commit, and I replied under each comment with the commit that fixes it. `npm run check` passes, now with 92 web tests, and so does `npm run build`.
>
> The tracker's pulsing ring and filling line now animate only `transform` and `opacity`, so the browser no longer redraws them on every frame. With reduced motion, the still ring is unchanged. The PR's GIF and the test count in its description need updating; the PR author's thread will do that when it checks these fixes.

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
{"thread_id":"cmsg_…","resolved":true,"resolved_at":"2026-12-08T03:45:59Z","transitioned":true}
```

</details>

**Claude:** All 3 findings are now comments on [PR 16](https://github.com/mdhirsch13/claude-customer-food-app/pull/16), each with its own fix commit. Under each comment I replied with the commit that fixes it. Checks and the build pass, now with 92 web tests instead of 90.

- **Medium, tracker animation performance** ([ae287ef](https://github.com/mdhirsch13/claude-customer-food-app/commit/ae287ef)): the ring and the line no longer make the browser redraw them on every frame while an order is active. The ring now uses the brand colour setting instead of a fixed colour, and with reduced motion it still shows a ring that doesn't move.
- **Low, README** ([b8c1139](https://github.com/mdhirsch13/claude-customer-food-app/commit/b8c1139)): an extra divider gave the M5 status row one cell too many, so GitHub hid the "In progress" text. It shows again.
- **Low, missing test** ([455e82f](https://github.com/mdhirsch13/claude-customer-food-app/commit/455e82f)): a new test checks that Keep current cart is the filled button and has focus, that both buttons are the same size, and that only the other button clears the cart.

The dialog buttons and the tracker already worked as the spec describes on a 320px phone, an iPhone 13 and desktop.

The tracker GIF and the test count in the PR description are out of date now. The thread that opened the PR will update them when it checks these fixes.
