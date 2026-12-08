# Review server errors and idempotency PR

_2026-12-08 19:53 to 2026-12-08 19:59 UTC_

_Checklist:_

```
Reviewing PR 27

✱ Read the PR and the codebase review it came from
○ Review the diff and run tests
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
cd /home/user && ls; gh api repos/mdhirsch13/claude-customer-food-app/pulls/27 --jq '{title,head:.head.ref,base:.base.ref,body,additions,deletions,changed_files,state}'
```

<details><summary>result</summary>

```
claude-customer-food-app
{"additions":96,"base":"main","body":"\u003c!-- claude-projects-attribution: {\"github_login\":\"mdhirsch13\"} --\u003e\n_Requested by **Maxwell** · [project thread]([project thread link])_\n\nFirst of the fixes from the whole-codebase review (Medium 1 and Low 1). Server only; … [1705 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin claude/project-thread-282qbx main && git checkout -q -B claude/project-thread-ofyp1k origin/claude/project-thread-282qbx && git diff origin/main...HEAD --stat && git diff origin/main...HEAD -- ':!docs'
```

`memory_read`

```
{
 "path": "/channel_private/codebase-review.md"
}
```

<details><summary>result</summary>

```
apps/server/src/db/connection.ts                   |  2 +-
 .../server/src/db/repositories/ordersRepository.ts |  6 ++--
 apps/server/src/db/schema.sql                      |  1 +
 apps/server/src/http/errors.ts                     | 30 +++++++++++++++++--
 apps/server/src/routes/orderRoutes.test.ts         | 11 +++++++
 apps/server/src/services/cartService.ts            |  2 +-
 apps/server/src/s … [11629 more chars]
```

</details>

<details><summary>result</summary>

```
[updated: 2026-12-08T19:34:01.760614+00:00] [version: d69126536338] (pass as if_version on your next memory_write to this path)
---
name: Whole-codebase review (2026-12-08) and follow-ups
description: Findings after PR 26, Maxwell's decisions on each, and the PR plan
---
- Review doc: [private review doc link] (main 8145fe1). No high-severity bugs.
- Maxwell's decisions (20 … [931 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -rn "instanceof ApiError\|ApiError\b" apps/server/src apps/web/src --include=*.ts --include=*.tsx | grep -v test | head -40; echo ---; sed -n 60,200p apps/server/src/services/orderService.ts
```

<details><summary>result</summary>

```
apps/server/src/app.ts:6:import { ApiError, errorResponse } from './http/errors';
apps/server/src/app.ts:44:      throw new ApiError(404, 'NOT_FOUND', 'No such endpoint.');
apps/server/src/http/demo.ts:14:import { ApiError } from './errors';
apps/server/src/http/demo.ts:46:    throw new ApiError(500, 'SIMULATED_FAILURE', 'Demo Mode: the catalog is failing on purpose.');
apps/server/src/http/demo.t … [5349 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && cat apps/server/src/routes/orderRoutes.ts; sed -n 30,80p apps/server/src/http/demo.ts; grep -n "PlaceOrderRequest\b" -A25 packages/shared/src/*.ts | head -60
```

<details><summary>result</summary>

```
/** Order endpoints (SPEC §6). Business rules live in services/orderService.ts. */
import {
  CLIENT_ID_HEADER,
  IDEMPOTENCY_KEY_HEADER,
  PlaceOrderRequest,
  type OrderResponse,
  type OrdersResponse,
} from '@food/shared';
import { Hono, type Context } from 'hono';
import { z } from 'zod';
import { ApiError, parseOrThrow } from '../http/errors';
import { cancelAtStepFor, failOrderIfAsked, type … [5764 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -rn "dempotency\|randomUUID\|crypto.randomUUID" apps/web/src --include=*.ts --include=*.tsx | grep -v "test\." | head; grep -rln "PRICE_CHANGED\|SIMULATED_FAILURE" apps/web/src | head
```

<details><summary>result</summary>

```
apps/web/src/api/orders.ts:39:function dropsResponse(idempotencyKey: string): boolean {
apps/web/src/api/orders.ts:40:  if (readDemoSettings().scenario !== 'timeout' || droppedKeys.has(idempotencyKey)) return false;
apps/web/src/api/orders.ts:41:  droppedKeys.add(idempotencyKey);
apps/web/src/api/orders.ts:49:export async function placeOrder(body: PlaceOrderRequest, idempotencyKey: string): Promis … [699 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && cat apps/web/src/features/cart/usePlaceOrder.ts
```

<details><summary>result</summary>

```
import type { Order, PlaceOrderRequest } from '@food/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { ApiRequestError } from '../../api/client';
import { orderKeys, placeOrder } from '../../api/orders';
import { randomUuid } from '../../lib/uuid';
import { useCart } from './useCart';

/** What went wrong, in words fo … [4488 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git diff origin/main...HEAD -- docs; grep -rn "notFound" apps/server/src | grep import; grep -n "same key\|200)" apps/server/src/routes/orderRoutes.test.ts | head
```

<details><summary>result</summary>

```
diff --git a/docs/SPEC.md b/docs/SPEC.md
index 479dab7..4a244cc 100644
--- a/docs/SPEC.md
+++ b/docs/SPEC.md
@@ -99,6 +99,7 @@ New questions go here first, then move to the decision log once answered.
 | How the motion is built (added 2026-12-08, M5 part 2). §3 picks the `motion` library for the card-to-dish "expand" and the eased sheets, and §11 says the cart sheet eases out. | No animation libra … [10197 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -rn "http/" apps/server/src/services/ ; node -v; (npm ci --silent >/tmp/ci.log 2>&1; echo ci $?) && npm run check > /tmp/check.log 2>&1; echo check $?; tail -25 /tmp/check.log
```

<details><summary>result</summary>

```
apps/server/src/services/errors.ts:3: * ErrorCode (SPEC §6) and know nothing about HTTP: http/errors.ts decides
v22.23.5
ci 0
check 0
 RUN  v5.1.2 /home/user/claude-customer-food-app/apps/server


 Test Files  8 passed (8)
      Tests  92 passed (92)
   Start at  19:54:19
   Duration  2.22s (tests 55%, transform 24%, import 20%, worker 1%)


> @food/web@0.0.0 test
> vitest run


 RUN  v5.1.2 /home … [506 more chars]
```

</details>

_Checklist:_

```
Reviewing PR 27

✓ Read the PR and the codebase review it came from
✓ Review the diff and run tests (npm run check passes: 92 server, 124 web)
✓ Report findings by severity
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude asks Maxwell (decision card):** Post these findings on PR 27 and push a fix commit for each?

> - Post and fix all four: I comment on the PR, push one commit per finding to its branch, and reply under each comment with the commit.
> - Fix only the Low one: I post and fix the stuck-retry issue and leave the three nits out.
> - Post comments only: I comment on the PR and push nothing.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","note":"Card posted in this thread. Keep working; end the turn with post_message or no_reply_needed as usual. The choice reaches you later as a wake. If the person answers in words instead of tapping, or the question stops mattering, close the card with close_decision (message_id below), naming the option you took."}
```

</details>

**Claude → Maxwell:**

> I reviewed [PR 27](https://github.com/mdhirsch13/claude-customer-food-app/pull/27). It's sound, with no high or medium issues. `npm run check` passes (92 server tests, 124 web). I didn't run e2e because the app doesn't change.
>
> **Low**
> 1. **Checkout can get stuck after a reused key.** The 422 message says "Please try again", but the web client keeps the saved key until the cart changes. Tapping Place order again sends the same key and gets the same 422 every time. The fix is to drop the saved attempt when this code comes back (`usePlaceOrder.ts`), so the next tap makes a new key, plus a test.
>
> **Nits**
> 2. `http/errors.ts` re-exports `notFound`, so `catalogRoutes` now throws a `ServiceError` from a route. The PR says routes use `ApiError`. I'd import it from `services/errors`, or have routes use `ApiError`, and drop the re-export.
> 3. Nothing stops a service from importing `http/` again. A lint rule (`no-restricted-imports` for `services/**`) would enforce SPEC §3 instead of relying on habit.
> 4. The status table sends `SIMULATED_FAILURE` with 503, but no service throws it, and Demo Mode's catalog failure is a 500. The row reads as if it applied there. I'd add a comment saying that only Demo Mode throws it, with its own status.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -n "notFound\|ApiError" apps/server/src/routes/catalogRoutes.ts | head; ls apps/web/src/features/cart/ | grep -i place; cat eslint.config.* 2>/dev/null | head -80
```

<details><summary>result</summary>

```
18:import { notFound, parseOrThrow } from '../http/errors';
64:      if (!body) throw notFound('Restaurant');
71:      if (!dish) throw notFound('Dish');
PlaceOrder.module.css
PlaceOrder.test.tsx
PlaceOrder.tsx
usePlaceOrder.ts
import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default ts … [565 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 1,80p apps/web/src/features/cart/PlaceOrder.test.tsx; grep -n "it(\|422\|orderAttempt\|IDEMPOTENCY" apps/web/src/features/cart/PlaceOrder.test.tsx
```

<details><summary>result</summary>

```
import type { PlaceOrderRequest, QuoteRequest } from '@food/shared';
import { onlineManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } fr … [3102 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 80,192p apps/web/src/features/cart/PlaceOrder.test.tsx
```

<details><summary>result</summary>

```
}

const placeButton = () => screen.findByRole('button', { name: /^Place order · / });

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  sessionStorage.clear();
  localStorage.removeItem('food.demo.v1');
});

describe('Place order', () => {
  it('sends the quoted total, then empties the cart and opens the status page', async () => {
    const user = userEvent.setup();
    const { … [4184 more chars]
```

</details>

**Claude:** Preparing the fixes locally while the card is open (nothing pushed).

`Bash`

```
cd /home/user/claude-customer-food-app && git config user.email >/dev/null || true; git log -3 --format='%an <%ae> | %s' ; python3 - <<'EOF'
p='apps/web/src/features/cart/usePlaceOrder.ts'
s=open(p).read()
old="""    onError: (error) => {
"""
new="""    onError: (error) => {
      // The key already placed a different order (a client bug): a new key lets the next tap work.
      if (error instanceof ApiRequestError && error.code === 'IDEMPOTENCY_KEY_REUSED') {
        writeAttempt(null);
      }
"""
assert old in s; s=s.replace(old,new,1); open(p,'w').write(s)
p='apps/web/src/features/cart/Pla … [936 more chars]
```

<details><summary>result</summary>

```
Claude <noreply@anthropic.com> | fix(orders): refuse an idempotency key reused for a different order
Claude <noreply@anthropic.com> | refactor(server): services raise ServiceError, and HTTP maps codes to statuses
Maxwell Hirsch <[email redacted]> | Merge pull request #26 from mdhirsch13/feature/ai-photos
 RUN  v5.1.2 /home/user/claude-customer-food-app/apps/web


 Test Files  1 passed ( … [134 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git stash push apps/web/src/features/cart/usePlaceOrder.ts -q && (cd apps/web && npx vitest run src/features/cart/PlaceOrder.test.tsx 2>&1 | grep -E "Tests|✗|FAIL" | head -3); git stash pop -q && git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qam "fix(checkout): make a new key after IDEMPOTENCY_KEY_REUSED

The 422 says to try again, but the saved attempt kept the same key, so
every tap got the same 422 until the cart changed.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link] … [46 more chars]
```

<details><summary>result</summary>

```
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  src/features/cart/PlaceOrder.test.tsx > Place order > makes a new key after the server says the key was used for a different order
      Tests  1 failed | 8 passed (9)
5456f5b fix(checkout): make a new key after IDEMPOTENCY_KEY_REUSED
```

</details>

**Claude:** Now nits 2–4.

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
import re
p='apps/server/src/http/errors.ts'; s=open(p).read()
s=s.replace("\nexport { notFound } from '../services/errors';\n","",1)
s=s.replace("  SIMULATED_FAILURE: 503,\n","  // Only Demo Mode fails on purpose, and it throws ApiError with its own status (500 or 503).\n  SIMULATED_FAILURE: 503,\n",1)
open(p,'w').write(s)
p='apps/server/src/routes/catalogRoutes.ts'; s=open(p).read()
s=s.replace("import { notFound, parseOrThrow } from '../http/errors';","import { parseOrThrow } from '../http/errors';\nimport { notFound } from '../ser … [290 more chars]
```

<details><summary>result</summary>

```
} from '@food/shared';
import { Hono, type Context } from 'hono';
import { z } from 'zod';
import { failCatalogIfAsked, type ForRequest } from '../http/demo';
import { parseOrThrow } from '../http/errors';
import { notFound } from '../services/errors';

const RestaurantsQuery = FilterQuery.extend({
  category: z.string().max(40).optional(),
Checking formatting...
All matched files use Prettier cod … [8 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && C="-c user.name=Claude -c user.email=noreply@anthropic.com" && T=$'\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: [session link]' && L="  // Only Demo Mode fails on purpose, and it throws ApiError with its own status (500 or 503)."$'\n' && python3 -c "
p='apps/server/src/http/errors.ts';s=open(p).read();open(p,'w').write(s.replace('''$L''',''))" && git $C commit -qam "refactor(server): routes import notFound from services, not via http/errors

The re-export made a route's 404 look l … [430 more chars]
```

<details><summary>result</summary>

```
1377d93 docs(server): say SIMULATED_FAILURE's row in the status table is unused
0ff0716 refactor(server): routes import notFound from services, not via http/errors
5456f5b fix(checkout): make a new key after IDEMPOTENCY_KEY_REUSED

 apps/server/src/http/errors.ts | 1 +
 1 file changed, 1 insertion(+)
34-  // Only Demo Mode fails on purpose, and it throws ApiError with its own status (500 or 503). … [28 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='eslint.config.js'
import os
p=[f for f in os.listdir('.') if f.startswith('eslint.config')][0]; print(p)
s=open(p).read()
old="""  {
    files: ['apps/web/**/*.{ts,tsx}'],"""
new="""  {
    // SPEC §3: services hold the rules and never see HTTP; http/errors.ts maps their errors.
    files: ['apps/server/src/services/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['**/http/*', 'hono', 'hono/*'], message: 'Services never see HTTP (SPEC §3). Throw ServiceError.' }] },
      ], … [470 more chars]
```

<details><summary>result</summary>

```
eslint.config.js
lint-ok
1
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qam "chore(lint): stop services importing http/ or hono (SPEC §3)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && npm run check >/tmp/c2.log 2>&1; echo $?; grep -E "Tests " /tmp/c2.log; git log --oneline origin/claude/project-thread-282qbx..HEAD
```

<details><summary>result</summary>

```
1
7d482ff chore(lint): stop services importing http/ or hono (SPEC §3)
1377d93 docs(server): say SIMULATED_FAILURE's row in the status table is unused
0ff0716 refactor(server): routes import notFound from services, not via http/errors
5456f5b fix(checkout): make a new key after IDEMPOTENCY_KEY_REUSED
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -v "^$" /tmp/c2.log | grep -iE "error|warn|✖|fail" | head -20
```

<details><summary>result</summary>

```
[warn] apps/web/src/features/cart/PlaceOrder.test.tsx
[warn] Code style issues found in the above file. Run Prettier with --write to fix.
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && npx prettier --write apps/web/src/features/cart/PlaceOrder.test.tsx >/dev/null && git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qa --fixup 5456f5b && GIT_SEQUENCE_EDITOR=: git -c user.name=Claude -c user.email=noreply@anthropic.com rebase -q -i --autosquash origin/claude/project-thread-282qbx && npm run check >/tmp/c2.log 2>&1; echo $?; grep -E "Tests " /tmp/c2.log; git log --oneline origin/claude/project-thread-282qbx..HEAD
```

<details><summary>result</summary>

```
0
      Tests  6 passed (6)
      Tests  92 passed (92)
      Tests  125 passed (125)
48187ad chore(lint): stop services importing http/ or hono (SPEC §3)
4a50b52 docs(server): say SIMULATED_FAILURE's row in the status table is unused
84b85bf refactor(server): routes import notFound from services, not via http/errors
6e25a89 fix(checkout): make a new key after IDEMPOTENCY_KEY_REUSED
```

</details>

<details><summary>result</summary>

```
Acknowledged — no reply sent.
```

</details>

**Maxwell:**

> Chose "Post and fix all four" on the decision card asking "Post these findings on PR 27 and push a fix commit for each?"

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin claude/project-thread-282qbx && git rev-parse origin/claude/project-thread-282qbx && git show origin/claude/project-thread-282qbx:apps/server/src/services/orderService.ts | grep -n "already used for a different" ; git show origin/claude/project-thread-282qbx:apps/server/src/http/errors.ts | grep -n "export { notFound }\|SIMULATED_FAILURE: 503"; git show origin/claude/project-thread-282qbx:apps/server/src/services/errors.ts | grep -n "export class"
```

<details><summary>result</summary>

```
5ddf9ac12b747019f3e7bf7db6239598671abd04
98:            'This checkout was already used for a different order. Please try again.',
34:  SIMULATED_FAILURE: 503,
38:export { notFound } from '../services/errors';
8:export class ServiceError extends Error {
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && F=$'\n\n---\n_Generated by [Claude Code]([claude.ai link])_' && jq -n --arg f "$F" '{commit_id:"5ddf9ac12b747019f3e7bf7db6239598671abd04",event:"COMMENT",
body:("Independent review: one low finding and three nits. `npm run check` passes (92 server, 124 web). E2e was not run because no screen changes. Fix commits follow, one per comment." + $f),
comments:[
{path:"apps/server/src/services/orderService.ts",line:98,side:"RIGHT",body:("**Low: checkout gets stuck after this 422.** The message says \"Please try again\", but `usePlaceOrder` keeps the sav … [1425 more chars]
```

<details><summary>result</summary>

```
6248436316
4846865664 apps/server/src/services/orderService.ts:98
4846865678 apps/server/src/http/errors.ts:38
4846865691 apps/server/src/services/errors.ts:8
4846865705 apps/server/src/http/errors.ts:34
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && for i in 1 2 3 4; do git push -q origin HEAD:claude/project-thread-282qbx && break; sleep $((2**i)); done; git fetch -q origin claude/project-thread-282qbx; git log --oneline -5 origin/claude/project-thread-282qbx
```

<details><summary>result</summary>

```
48187ad chore(lint): stop services importing http/ or hono (SPEC §3)
4a50b52 docs(server): say SIMULATED_FAILURE's row in the status table is unused
84b85bf refactor(server): routes import notFound from services, not via http/errors
6e25a89 fix(checkout): make a new key after IDEMPOTENCY_KEY_REUSED
5ddf9ac fix(orders): refuse an idempotency key reused for a different order
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && F=$'\n\n---\n_Generated by [Claude Code]([claude.ai link])_' && R=repos/mdhirsch13/claude-customer-food-app/pulls/27/comments
reply(){ gh api $R/$1/replies -f body="$2$F" --jq .id; }
reply 4846865664 "Fixed in 6e25a89: \`usePlaceOrder\` clears the saved attempt on \`IDEMPOTENCY_KEY_REUSED\`, so the next tap sends a new key. The new test in \`PlaceOrder.test.tsx\` fails without the fix."
reply 4846865678 "Fixed in 84b85bf: \`catalogRoutes\` imports \`notFound\` from \`services/errors\`, and the re-export is gone."
reply 4846865691 "Fixed in 48187a … [312 more chars]
```

<details><summary>result</summary>

```
4846867825
4846868014
4846868211
4846868449
```

</details>

`memory_str_replace`

```
{
 "if_version": "d69126536338",
 "new_str": "  - PR 27 (ServiceError + 422 reused key) reviewed 2026-12-08: 1 low + 3 nits posted, Maxwell approved; 4 fix commits pushed to its branch (head 48187ad).\n  - Lighthouse/VoiceOver",
 "old_str": "  - Lighthouse/VoiceOver",
 "path": "/channel_private/codebase-review.md"
}
```

<details><summary>result</summary>

```
Edited: replaced 24 bytes with 179 bytes. [version: b3a89d5a95cd] (pass as if_version on your next edit of this path)
```

</details>

**Claude → Maxwell:**

> I posted the four findings on [PR 27](https://github.com/mdhirsch13/claude-customer-food-app/pull/27). I pushed one fix commit for each to the PR's branch and replied under each comment with its commit. `npm run check` passes: 92 server tests and 125 web tests, including a new test for the stuck checkout. The PR is ready for your merge.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

**Claude:** I posted the four findings on [PR 27](https://github.com/mdhirsch13/claude-customer-food-app/pull/27) and pushed a fix commit for each to the PR's branch. Under each comment I replied with the commit that fixes it. `npm run check` passes: 92 server tests and 125 web tests. I didn't run the browser tests because no screen changes.

- **Checkout could get stuck (low):** after the new 422 for a reused key, the app kept the same key, so every tap on Place order got the same 422 until the cart changed. Now the next tap makes a new key. A new test covers this, and it fails without the fix.
- **Error import (nit):** the catalog routes now import the "not found" error from the services folder, and the shortcut that blurred the split is removed.
- **Lint rule (nit):** a new rule stops services from importing HTTP code again, so the PR's main rule can't slip back by accident.
- **Status table comment (nit):** a comment now says the `SIMULATED_FAILURE` row is never used, because only Demo Mode sends that error, with its own status.

The PR is ready for you to merge. I'll keep this thread open until it's merged.
