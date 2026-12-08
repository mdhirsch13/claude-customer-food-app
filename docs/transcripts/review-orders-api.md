# Review orders API PR

_2026-12-08 01:48 to 2026-12-08 01:57 UTC_

_Checklist:_

```
Review orders API PR

✱ Read the PR and spec
○ Review correctness, tests, Windows risks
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
/channel_private/project-workflow.md  (6722 bytes, updated 2026-12-08T01:48:37.145522+00:00)
  How Maxwell wants the food app built, where files live, and architecture choices
/channel_private/windows-setup-notes.md  (814 bytes, updated 2026-12-07T22:10:48.258833+00:00)
  Windows/OneDrive risks … [59 more chars]
```

</details>

`Bash`

```
cd /home/user && ls; gh api repos/mdhirsch13/claude-customer-food-app/pulls/11 --jq '{title,head:.head.ref,base:.base.ref,state,body}'
```

<details><summary>result</summary>

```
claude-customer-food-app
{"base":"main","body":"\u003c!-- claude-projects-attribution: {\"github_login\":\"mdhirsch13\"} --\u003e\n_Requested by **Maxwell** · [project thread]([project thread link])_\n\n## M4 · Part 1 of 5: Orders API\n\nPlacing, reading and listing orders (SPEC §1, §6). An order is p … [4909 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin feature/m4-1-orders-api main && git checkout -q -B review FETCH_HEAD 2>/dev/null; git checkout -q -B review origin/feature/m4-1-orders-api && git log --oneline origin/main..HEAD && git diff --stat origin/main...HEAD
```

<details><summary>result</summary>

```
3fc52f5 docs: record the order contract as built
ee9190b feat(server): read an order and list a browser's orders
760354b feat(server): place orders that are safe to retry
b075afa feat(server): work out order status from the time since it was placed
5bd9057 feat(shared): add the orders contract
 README.md                                          |   4 +-
 apps/server/src/app.ts … [912 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git diff origin/main...HEAD -- apps/server/src packages/shared/src ':!*.test.ts'
```

`Bash`

```
cd /home/user/claude-customer-food-app && grep -n "§6\|^## 6\|^## 1\b\|idempot\|Idempot\|X-Client\|order" docs/SPEC.md | head -80
```

<details><summary>result</summary>

```
diff --git a/apps/server/src/app.ts b/apps/server/src/app.ts
index 27b478a..9ac76d2 100644
--- a/apps/server/src/app.ts
+++ b/apps/server/src/app.ts
@@ -1,27 +1,39 @@
 import { Hono } from 'hono';
 import type { Db } from './db/connection';
 import { createCatalogRepository } from './db/repositories/catalogRepository';
+import { createOrdersRepository } from './db/repositories/ordersRepository'; … [23722 more chars]
```

</details>

<details><summary>result</summary>

```
25:## 1. Gaps and Decisions
41:| D1 | **Second restaurant: ask first, then clear the cart.** | 2026-12-07 | One restaurant per cart. Adding from another restaurant opens a confirm dialog: "Start a new order? Your cart has items from *Rose Garden*. Adding this will clear them." **Start new order** clears the cart and adds the item; **Keep current cart** (default focus) cancels. Reason: matches main … [13389 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 436,480p docs/SPEC.md; sed -n 110,150p apps/server/src/db/schema.sql; cat apps/server/src/db/connection.ts; grep -n "quote\|problem\|restaurant" apps/server/src/services/cartService.ts | head -60
```

<details><summary>result</summary>

```
problems: { code: ApiError['error']['code']; message: string;
              lineIndex: number | null }[] }  // null: about the restaurant, not a line
'''

### Orders

`POST /api/orders`. Headers: `X-Client-Id`, `Idempotency-Key` (UUID).

'''ts
// request: same as quote, plus
{ ...QuoteRequest; addressLabel: string | null; expectedTotalCents: number }

// 201 (or 200 when the idempotency key was al … [5929 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -n "QuoteRequest = \|items:\|z.array" packages/shared/src/cart.ts | head; grep -n "it(\|test(" apps/server/src/routes/orderRoutes.test.ts apps/server/src/services/orderTimeline.test.ts; cat apps/server/package.json | grep -A12 scripts; node -v
```

<details><summary>result</summary>

```
20:  optionIds: z.array(z.number().int()).max(20),
25:export const QuoteRequest = z.object({
28:  items: z.array(QuoteItem).min(1).max(MAX_LINES),
30:export type QuoteRequest = z.infer<typeof QuoteRequest>;
48:  optionIds: z.array(z.number().int()),
52:  optionNames: z.array(z.string()),
63:  lines: z.array(QuoteLine),
80:  problems: z.array(
apps/server/src/services/orderTimeline.test.ts:9:  it(' … [2359 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 1,75p apps/server/src/routes/orderRoutes.test.ts; sed -n 100,250p apps/server/src/routes/orderRoutes.test.ts
```

`Bash`

```
cd /home/user/claude-customer-food-app && (npm ci --no-audit --no-fund >/tmp/ci.log 2>&1 && npm run check >/tmp/check.log 2>&1; echo exit $?; tail -25 /tmp/check.log)
```

<details><summary>result</summary>

```
import {
  ApiErrorBody,
  DishResponse,
  OrderResponse,
  OrdersResponse,
  QuoteResponse,
  type PlaceOrderRequest,
  type QuoteItem,
} from '@food/shared';
import { randomUUID } from 'node:crypto';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { openDatabase } from '../db/connection';
import { seedDatabase } from '../seed/seed' … [8381 more chars]
```

</details>

<details><summary>result</summary>

```
exit 0
 RUN  v5.1.2 /home/user/claude-customer-food-app/apps/server


 Test Files  6 passed (6)
      Tests  57 passed (57)
   Start at  01:49:46
   Duration  575ms (transform 43%, import 33%, tests 23%, worker 1%)


> @food/web@0.0.0 test
> vitest run


 RUN  v5.1.2 /home/user/claude-customer-food-app/apps/web


 Test Files  14 passed (14)
      Tests  57 passed (57)
   Start at  01:49:46
   Dura … [375 more chars]
```

</details>

_Checklist:_

```
Review orders API PR

✓ Read the PR and spec
✓ Review correctness, tests, Windows risks
✓ Report findings and ask about posting/fixing
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude → Maxwell:**

> I reviewed [PR 11](https://github.com/mdhirsch13/claude-customer-food-app/pull/11) (orders API) and found no high-severity issues. `npm run check` passes on Linux with Node 22.23: 57 API tests, 57 web tests, and typecheck, lint and format. Re-pricing, the PRICE_CHANGED check, keeping one browser's orders hidden from another (404), and storing nothing on a refused attempt all match SPEC §1 and §6.
>
> **Medium**
> 1. **The main idempotency claim has no test.** Nothing sends two requests with the same key at the same time. The code is safe because `place()` runs synchronously after the body is read, but a test that sends both at once and expects one 201, one 200 and a single row would lock that in.
> 2. **The SPEC is out of date with what was built.** The new decided-defaults row is there, but the §6 `Order` block (items have no `sizeId`, `optionIds` or `optionNames`, and the 409 still uses `dishIds`) and the §5 `order_items` row (no `size_id`) don't match the code. The cart PR fixed the same kind of mismatch with a dated note under §6. This needs the same.
>
> **Small**
> 3. An unknown `restaurantId` sent with real dishes returns 422 MIXED_RESTAURANTS. It should return 404 for the restaurant.
> 4. History is sorted only by `placed_at`. Two orders placed in the same millisecond come back in no fixed order, so sorting by row order as well would fix it.
> 5. A cancelled order still returns an ETA in the future. Also, a `cancelAtStep` of `confirmed`, or of a step this fulfillment type doesn't have, is ignored without any error.
> 6. An address label made only of spaces is accepted.
> 7. **Windows:** the "How to check" steps use `uuidgen`, which Git Bash on Windows probably doesn't have. `node -p "crypto.randomUUID()"` works on any system.
>
> For part 2: in the browser, `crypto.randomUUID()` only works over HTTPS or on localhost. Opening the app on a phone at `http://<LAN IP>` will break the client id unless there's a fallback.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

**Claude asks Maxwell (decision card):** Post these findings on PR 11 and push one fix per finding?

> - Post and fix all 7: I post the findings as PR comments, then push one small fix commit per finding to the PR branch.
> - Post comments only: I post the findings on the PR and push no code.
> - Skip: Nothing goes on the PR; the findings stay in this thread.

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

> Chose "Post and fix all 7" on the decision card asking "Post these findings on PR 11 and push one fix per finding?"

**Claude → Maxwell:**

> I'm posting the 7 comments on the PR now, then I'll push one fix commit for each.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

_Checklist:_

```
Fix PR 11 review findings

✱ Post findings as PR comments
○ Fix: same-key concurrency test
○ Fix: SPEC §5/§6 as built
○ Fix: unknown restaurant is 404
○ Fix: stable history order
○ Fix: cancelled order ETA and cancel step guard
○ Fix: blank address label
○ Fix: uuidgen in How to check
○ Run check and push
```

<details><summary>result</summary>

```
Status updated.
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin feature/m4-1-orders-api && git log --oneline HEAD..origin/feature/m4-1-orders-api; git rev-parse HEAD; grep -n "ORDER BY o.placed_at\|getDishes(dishIds)\|const estimatedReadyAt\|addressLabel: z\|cancelIndex > 0" apps/server/src/db/repositories/ordersRepository.ts apps/server/src/services/orderService.ts apps/server/src/services/orderTimeline.ts packages/shared/src/orders.ts; grep -n "returns the first order" apps/server/src/routes/orderRoutes.test.ts; grep -n "What an order says" docs/SPEC.md
```

<details><summary>result</summary>

```
3fc52f55374643b104f22e4534e605ad21922f0b
apps/server/src/db/repositories/ordersRepository.ts:128:        .prepare(`${ORDER_SELECT} WHERE o.client_id = ? ORDER BY o.placed_at DESC LIMIT ?`)
apps/server/src/services/orderService.ts:85:      if (catalog.getDishes(dishIds).some((d) => d.restaurant_id !== request.restaurantId)) {
apps/server/src/services/orderTimeline.ts:36:  const estimatedReadyAt = s … [1200 more chars]
```

</details>

`Bash`

```
cd /tmp && cat > review.py <<'EOF'
import json
F="\n\n---\n_Generated by [Claude Code]([claude.ai link])_"
c=[
("apps/server/src/routes/orderRoutes.test.ts",107,"**Medium: no test covers two requests with the same key arriving together.** This test sends the retry after the first response comes back. The real case is a double tap, where both requests are in flight at once. The code is safe because `place()` runs synchronously after `await c.req.json()`, but nothing locks that in. Please add a test that sends both with `Promise.all` and expects one 201, one 200, the same order id and one … [2716 more chars]
```

<details><summary>result</summary>

```
https://github.com/mdhirsch13/claude-customer-food-app/pull/11#pullrequestreview-6232895619
Shell cwd was reset to /home/user
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git config user.name >/dev/null || git config user.name Claude; python3 - <<'EOF'
p='apps/server/src/routes/orderRoutes.test.ts'
s=open(p).read()
anchor="  it('charges no fee and keeps no address for pickup'"
new='''  it('places one order when a double tap sends the same key twice at once', async () => {
    const body = await checkout();
    const key = randomUUID();
    const before = orderCount();
    const responses = await Promise.all([placeOrder(body, { key }), placeOrder(body, { key })]);
    expect(responses.map((r) => r.status).sort()).toEqual … [371 more chars]
```

<details><summary>result</summary>

```
Tests  13 passed (13)
   Start at  01:51:42
   Duration  279ms (tests 37%, import 33%, transform 29%, worker 1%)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && npx prettier --check apps/server/src/routes/orderRoutes.test.ts && git commit -qam "test(server): place one order when the same key arrives twice at once

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && git log --oneline -1; sed -n 325,335p docs/SPEC.md; sed -n 412,420p docs/SPEC.md; sed -n 440,470p docs/SPEC.md | head -5
```

<details><summary>result</summary>

```
Checking formatting...
All matched files use Prettier code style!
3c3569c test(server): place one order when the same key arrives twice at once
| `dishes` | `id` (slug, PK), `restaurant_id` FK, `category_id` FK, `name`, `tagline`, `description`, `image_url`, `base_price_cents`, `rating`, `is_popular` (0/1), `is_sold_out` (0/1) | `base_price_cents` is used when the dish has no sizes. |
| `dish_size … [2363 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='docs/SPEC.md'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,a
    s=s.replace(a,b)
rep("| `order_items` | `id` PK, `order_id` FK, `dish_id` FK, `dish_name`,","| `order_items` | `id` PK, `order_id` FK, `dish_id` FK, `size_id` (added M4 part 1, for **Order again**), `dish_name`,")
rep("""`POST /api/orders`. Headers: `X-Client-Id`, `Idempotency-Key` (UUID).
""","""`POST /api/orders`. Headers: `X-Client-Id`, `Idempotency-Key` (UUID).

> **2026-12-08:** updated to match the contract as built in `packages/shared/sr … [1285 more chars]
```

<details><summary>result</summary>

```
packages/shared/src/errors.ts:10:  'OPTION_UNAVAILABLE',
packages/shared/src/errors.ts:12:  'FULFILLMENT_UNAVAILABLE',
packages/shared/src/cart.ts:39:  'OPTION_UNAVAILABLE',
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/server/src/services/orderService.ts'
s=open(p).read()
a="""      const dishIds = [...new Set(request.items.map((i) => i.dishId))];"""
assert a in s
s=s.replace(a,"""      // Checked first, so an unknown restaurant is a 404, as in the quote, not MIXED_RESTAURANTS.
      if (!catalog.getRestaurant(request.restaurantId)) throw notFound('Restaurant');
"""+a)
open(p,'w').write(s)
p='apps/server/src/routes/orderRoutes.test.ts'
s=open(p).read()
a="""    const error = await errorOf(await placeOrder({ ...body, items: [pizza, wings] }), … [906 more chars]
```

<details><summary>result</summary>

```
Tests  13 passed (13)
   Start at  01:52:01
   Duration  289ms (tests 36%, import 34%, transform 29%, worker 1%)

Checking formatting...
All matched files use Prettier code style!
0edbcd4 docs: bring SPEC §5 and §6 in line with the order contract as built
02995dc fix(server): answer 404 for an unknown restaurant when placing an order
3c3569c test(server): place one order when the same key arrives … [13 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -i 's/ORDER BY o.placed_at DESC LIMIT ?/ORDER BY o.placed_at DESC, o.rowid DESC LIMIT ?/' apps/server/src/db/repositories/ordersRepository.ts && sed -i 's|    /\*\* Newest first. \*/\n    list(clientId|&|' apps/server/src/db/repositories/ordersRepository.ts && python3 - <<'EOF'
p='apps/server/src/db/repositories/ordersRepository.ts'
s=open(p).read()
a="    /** Newest first. */\n    list(clientId"
assert a in s
s=s.replace(a,"    /** Newest first; orders placed in the same millisecond, last placed first. */\n    list(clientId")
open(p,'w').write(s) … [1172 more chars]
```

<details><summary>result</summary>

```
Tests  14 passed (14)
   Start at  01:52:10
   Duration  299ms (tests 37%, import 31%, transform 31%, worker 1%)

Checking formatting...
[warn] apps/server/src/db/repositories/ordersRepository.ts
[warn] Code style issues found in the above file. Run Prettier with --write to fix.
    ]);
    expect(orderProgress(pickup, after(2 * STEP_MS)).status).toBe('ready_for_pickup');
  });

  it('is confirmed … [709 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && npx prettier --write apps/server/src/db/repositories/ordersRepository.ts >/dev/null && git diff --stat && git add -A apps/server && git commit -qm "fix(server): keep history in a fixed order when orders share a timestamp

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && git log --oneline -1; sed -n 1,10p apps/server/src/services/orderTimeline.test.ts
```

<details><summary>result</summary>

```
apps/server/src/db/repositories/ordersRepository.ts |  6 ++++--
 apps/server/src/routes/orderRoutes.test.ts          | 11 +++++++++++
 2 files changed, 15 insertions(+), 2 deletions(-)
9907f6b fix(server): keep history in a fixed order when orders share a timestamp
import { describe, expect, it } from 'vitest';
import { orderProgress, STEP_MS } from './orderTimeline';

const placedAt = '2026-12-08 … [326 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/server/src/services/orderTimeline.ts'
s=open(p).read()
for a,b in [
("""    /** The step at which the restaurant cancels instead (Demo Mode), or null. */""",
"""    /**
     * The step at which the restaurant cancels instead (Demo Mode), or null.
     * Only a later step can cancel: `confirmed`, or a step this fulfillment
     * doesn't have, never does, since the order was already accepted.
     */"""),
("""    timeline.push({ status: 'cancelled', at: stepAt(cancelIndex), done: true });
    return { status: 'cancelled', timel … [1576 more chars]
```

<details><summary>result</summary>

```
Tests  6 passed (6)
   Start at  01:52:25
   Duration  128ms (transform 65%, import 18%, tests 12%, worker 5%)

ac16135 fix(server): give a cancelled order no ETA still ahead, and pin which steps can cancel
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -i 's/  addressLabel: z.string().min(1).max(80).nullable(),/  addressLabel: z.string().trim().min(1).max(80).nullable(),/' packages/shared/src/orders.ts && git diff --stat && python3 - <<'EOF'
p='apps/server/src/routes/orderRoutes.test.ts'
s=open(p).read()
a="""    const noKey = await post('/api/orders', body, { 'X-Client-Id': clientId });"""
assert a in s
s=s.replace(a,"""    expect((await errorOf(await placeOrder({ ...body, addressLabel: '   ' }), 422)).code).toBe(
      'VALIDATION',
    );
"""+a)
open(p,'w').write(s)
EOF
npx prettier --check ap … [487 more chars]
```

<details><summary>result</summary>

```
packages/shared/src/orders.ts | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
Checking formatting...
All matched files use Prettier code style!
      Tests  14 passed (14)
   Start at  01:52:32
   Duration  290ms (tests 37%, import 31%, transform 31%, worker 1%)

e0c38c3 fix(shared): refuse a delivery address label that is only spaces
exit 0
      Tests  6 passed (6)
      Tests  60 passed ( … [31 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin feature/m4-1-orders-api && git log --oneline HEAD..FETCH_HEAD; git push -q origin HEAD:feature/m4-1-orders-api && echo pushed
```

<details><summary>result</summary>

```
pushed
```

</details>

`Bash`

```
cd /tmp && gh api repos/mdhirsch13/claude-customer-food-app/pulls/11 --jq .body > body.md && python3 - <<'EOF'
s=open('/tmp/body.md').read()
a="C=$(uuidgen); K=$(uuidgen)   # any two UUIDs"
assert a in s
s=s.replace(a,'C=$(node -p "crypto.randomUUID()"); K=$(node -p "crypto.randomUUID()")   # works in Git Bash too')
s=s.replace("6 shared, 57 API and 57 web tests","6 shared, 60 API and 57 web tests")
open('/tmp/body.md','w').write(s)
EOF
gh api -X PATCH repos/mdhirsch13/claude-customer-food-app/pulls/11 -F body=@body.md --jq .html_url
```

<details><summary>result</summary>

```
https://github.com/mdhirsch13/claude-customer-food-app/pull/11
Shell cwd was reset to /home/user
```

</details>

`memory_read`

```
{
 "path": "/channel_private/windows-setup-notes.md"
}
```

<details><summary>result</summary>

```
[updated: 2026-12-07T22:10:48.258833+00:00] [version: 9e5a27c2ebdb] (pass as if_version on your next memory_write to this path)
---
name: Windows setup notes
description: Windows/OneDrive risks found in reviews of Maxwell's local setup (SQLite, native deps)
---
- Maxwell (2026-12-07 2:10 PM PT): moved off Windows to a Mac for this project. Notes below are history; Windows risks matter mainly for r … [541 more chars]
```

</details>

_Checklist:_

```
Fix PR 11 review findings

✓ Post findings as PR comments
✓ Fix: same-key concurrency test
✓ Fix: SPEC §5/§6 as built
✓ Fix: unknown restaurant is 404
✓ Fix: stable history order
✓ Fix: cancelled order ETA and cancel step guard
✓ Fix: blank address label
✓ Fix: uuidgen in How to check
✓ Run check and push
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude → Maxwell:**

> I posted all 7 findings on [PR 11](https://github.com/mdhirsch13/claude-customer-food-app/pull/11#pullrequestreview-6232895619) and pushed the fixes to the PR branch. `npm run check` passes: 6 shared, 60 API and 57 web tests.
>
> - Six findings got one commit each.
> - The `uuidgen` fix was a change to the PR description, so I edited the "How to check" steps there.
>
> The heads-up about `crypto.randomUUID` on a phone over plain HTTP is in the review for part 2. The author thread can now check the branch and update the screenshots.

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

> ```
> Small: a cancelled order still has an ETA in the future, so the status page could show "arriving at 12:01" on a cancelled order. Use the time of cancellation as the ETA for a cancelled order. Also, a cancelAtStep of confirmed, or of a step this fulfillment type doesn't have, is ignored silently (cancelIndex > 0). A test for that case would make it a deliberate rule rather than an accident.
> ```
>
>
> Let's add a test case for this.

**Claude → Maxwell:**

> That test is already on the PR. Commit [ac16135](https://github.com/mdhirsch13/claude-customer-food-app/pull/11/commits/ac16135) adds two things to `orderTimeline.test.ts`:
>
> - A cancelled order now gives the time it was cancelled as its ETA, so it never shows a time still ahead.
> - A new test, "never cancels at confirmed, or at a step the fulfillment does not have", checks that `cancelAtStep: 'confirmed'` and `'ready_for_pickup'` on a delivery order both end up `delivered`.
>
> The comment on `cancelAtStep` now states that rule too. All the tests passed before I pushed.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

**Claude:** I told Maxwell that the test they asked for is already on PR 11, in commit ac16135, which I pushed as part of the review fixes. All the tests passed before I pushed it.

That commit makes two changes:
- **ETA:** a cancelled order now shows the time it was cancelled as its ETA, so the status page never shows an arrival time that's still ahead.
- **New test:** "never cancels at confirmed, or at a step the fulfillment does not have" checks that a delivery order set to cancel at `confirmed` or at `ready_for_pickup` still ends up `delivered`. The note on `cancelAtStep` in the code now states this rule.

The PR author's thread still has to check the branch and update the screenshots, so I've left this thread open.
