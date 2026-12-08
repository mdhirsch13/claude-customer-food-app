# Review CLAUDE.md and prompts PR

_2026-12-08 22:13 to 2026-12-08 22:17 UTC_

_Checklist:_

```
Reviewing PR 41 (CLAUDE.md, prompts, designs rename)

✱ Read the PR diff and project notes
○ Compare docs/prompts with the originals
○ Check Designs path references, links, CLAUDE.md accuracy, personal info
○ Post findings and ask about comments and fixes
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
/channel_private/MEMORY.md  (727 bytes, updated 2026-12-08T20:40:20.857669+00:00)
  Project memory index
/channel_private/ai-photos.md  (3691 bytes, updated 2026-12-08T15:33:01.252901+00:00)
  Status of the AI-generated images PR, the carousel category rule, paused e2e fla…
/channel_private/codebase-review.md  (4851 bytes, updated 2026-12-08T22:08:17.030894+00:00)
  Findings after PR 26, Maxwell's … [895 more chars]
```

</details>

`Bash`

```
cd /home/user && ls; gh api repos/mdhirsch13/claude-customer-food-app/pulls/41 --jq '{title,head:.head.ref,base:.base.ref,state,body,changed_files,additions,deletions}'
```

<details><summary>result</summary>

```
claude-customer-food-app
{"additions":586,"base":"main","body":"## What\n\nMakes the photo pipeline and the working conventions reviewable from the repo itself.\n\n- **`docs/prompts/`** has the four prompts that made the menu photos, copied word for word. They are the original 55 images (Antigravity), the 97 restaurant-specific dish photos, and the two re-shoot rounds (Burger Bistro and seeded bun … [1650 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin claude/project-thread-282qbx-prompts main && git checkout -q -B review FETCH_HEAD 2>/dev/null; git checkout -q origin/claude/project-thread-282qbx-prompts 2>&1 | tail -1; git log --oneline origin/main..HEAD; git diff --stat origin/main...HEAD; git config core.ignorecase
```

<details><summary>result</summary>

```
Exit code 1
8b2b3fb docs: add CLAUDE.md, and link it and the prompts from the README and SPEC
30b3caa docs: add the image prompts under docs/prompts and link them from the credits
342b47b chore: rename Designs/ to designs/
 .prettierignore                                    |   2 +-
 CLAUDE.md                                          |  40 ++++
 README.md                                          | … [933 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git status | head -3; for f in antigravity-food-images chatgpt-reshoot-burger-bistro-and-buns chatgpt-reshoot-no-drinks chatgpt-restaurant-dish-images; do echo "== $f"; diff <(cat /mnt/project-files/prompts/$f.md) docs/prompts/$f.md && echo identical; done; echo; grep -rn "Designs" --exclude-dir=node_modules --exclude-dir=.git . | grep -v "^./docs/prompts/" ; echo ---; git diff origin/main...HEAD -- CLAUDE.md README.md docs/SPEC.md .prettierignore apps/server/public/images/CREDITS.md docs/prompts/README.md
```

<details><summary>result</summary>

```
HEAD detached at origin/claude/project-thread-282qbx-prompts
nothing to commit, working tree clean
== antigravity-food-images
identical
== chatgpt-reshoot-burger-bistro-and-buns
identical
== chatgpt-reshoot-no-drinks
identical
== chatgpt-restaurant-dish-images
identical

docs/prompts/README.md:14:The prompts are kept as they were run, so they name the paths and branches of the time: the design PNG … [10786 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -nEi "<user>|maxwell|hirsch|@gmail|onedrive|C:\\\\|Users|/home/|token|api[_-]?key|password|session_|claude.ai/code" docs/prompts/*.md | head -30; echo ---SCRIPTS; node -e 'for (const p of ["package.json","apps/server/package.json","apps/web/package.json"]) {const j=require("./"+p); console.log(p, JSON.stringify(j.scripts,null,0))}'; cat .npmrc; grep -n engines -A2 package.json
```

<details><summary>result</summary>

```
---SCRIPTS
package.json {"dev":"concurrently -n api,web -c blue,magenta \"npm run dev -w @food/server\" \"npm run dev -w @food/web\"","dev:phone":"concurrently -n api,web -c blue,magenta \"npm run dev -w @food/server\" \"npm run dev -w @food/web -- --host\"","build":"npm run build -w @food/web","start":"npm run start -w @food/server","preview":"npm run build && npm start","db:reset":"npm run db:re … [921 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && ls; ls e2e* apps 2>/dev/null; cat e2e/package.json 2>/dev/null | head -20; grep -rn "4310\|PLAYWRIGHT_CHROMIUM_PATH\|iPhone 13\|1280" --include=*.ts --include=*.json -l . --exclude-dir=node_modules | head; grep -rn "3001\|5173" apps/server/src apps/web/vite.config.* 2>/dev/null | head -5
```

<details><summary>result</summary>

```
CLAUDE.md
README.md
apps
designs
docs
eslint.config.js
package-lock.json
package.json
packages
tsconfig.base.json
apps:
e2e
server
web
apps/e2e/playwright.config.ts
apps/server/src/config.ts:8:  port: Number(process.env.PORT ?? 3001),
apps/server/src/photos/photo-copies.json:73:  "dishes/rose-garden/veggie-burger.webp": "997551734c5919deb2cc7f7bf53216482ec7ac2031e35f71b500e2be246d0946",
apps/web/v … [123 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && cat apps/e2e/package.json; cat apps/e2e/playwright.config.ts; ls -a; ls .github/workflows; ls apps/server/src apps/server/src/http apps/server/src/photos; grep -rn "photo-copies\|photoCopies" apps/server/src --include=*.test.ts -l
```

<details><summary>result</summary>

```
{
  "name": "@food/e2e",
  "version": "0.0.0",
  "private": true,
  "description": "End-to-end flows and accessibility scans (Playwright + axe) against the production build.",
  "type": "module",
  "scripts": {
    "e2e": "playwright test",
    "typecheck": "tsc -p ."
  },
  "devDependencies": {
    "@axe-core/playwright": "^4.14.1",
    "@playwright/test": "^1.65.2",
    "@types/node": "^24.19.4" … [1869 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -n "hono\|http/\|no-restricted" eslint.config.js | head; grep -rn "class ServiceError" apps/server/src; grep -rn "export function useCart" apps/web/src | head -2; find apps/web/src -name tokens.css; grep -n "\-\-motion" apps/web/src/styles/tokens.css | head -3; node -e 'const j=require("./apps/web/package.json");console.log(j.dependencies)'; grep -rln "startViewTransition" apps/web/src | head -3; grep -rn "pathname.startsWith('/api/')" apps/e2e | head -2; grep -rn "'\*\*/api/\*\*'" apps/e2e | head
```

<details><summary>result</summary>

```
18:    // SPEC §3: services hold the rules and never see HTTP; http/errors.ts maps their errors.
21:      'no-restricted-imports': [
26:              group: ['**/http/*', 'hono', 'hono/*'],
apps/server/src/services/errors.ts:8:export class ServiceError extends Error {
apps/web/src/features/cart/cartFeedback.ts:46:export function useCartFeedback(): CartFeedback | null {
apps/web/src/api/cart.ts:24: … [431 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -rn "useCart\b\|function useCart\|useCart =" apps/web/src | head -5; grep -rln "ViewTransition\|view-transition" apps/web/src | head -5; grep -rn "startsWith('/api/')\|/api/\*\*\|route(" apps/e2e/tests | head -8; grep -rn "localStorage" apps/web/src --include=*.ts | grep -v test | head -4
```

<details><summary>result</summary>

```
apps/web/src/api/cart.ts:24:export function useCartQuote(request: QuoteRequest | null) {
apps/web/src/features/orders/useOrderAgain.tsx:6:import { useCart } from '../cart/useCart';
apps/web/src/features/orders/useOrderAgain.tsx:35:  const { cart, dispatch } = useCart();
apps/web/src/features/cart/cartFeedback.ts:46:export function useCartFeedback(): CartFeedback | null {
apps/web/src/features/cart … [861 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 5,20p apps/e2e/tests/dish-open.spec.ts; sed -n 1,20p apps/web/src/features/cart/useCart.ts | grep -n "version\|v[0-9]" ; grep -n "copies\|fail" apps/server/src/photos/copies.test.ts | head -8; grep -rln "own photo\|every dish" apps/server/src --include=*.test.ts
```

<details><summary>result</summary>

```
* Opening a dish the first time used to switch to a skeleton, which the view
 * transition captured, and then jump to the real page mid-animation. The dish
 * route now waits briefly for the dish, so the page opens with its content.
 */
/** Delays the dish API, then opens Margherita from Pansi and reports whether its skeleton ever showed. */
async function openMargherita(page: Page, open: (link: L … [738 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && cat apps/server/public/images/CREDITS.md | head -30; ls apps/server/public/images; for d in categories restaurants dishes; do echo $d $(find apps/server/public/images/$d -maxdepth 1 -type f -name '*.webp' | grep -v -- '-[0-9]*w' | wc -l); done; find apps/server/public/images/dishes -mindepth 2 -name '*.webp' | grep -vE -- '-[0-9]+w\.webp' | wc -l
```

<details><summary>result</summary>

```
# Image credits

The original 55 menu photos were AI-generated on 2026-12-07. The restaurant-specific dish photos were added on 2026-12-08. The prompts used for every round, including the re-shoots, are in [`docs/prompts/`](../../../../docs/prompts/README.md).

| Generator | Files |
| --- | --- |
| Google Antigravity, `gemini-3.1-flash-image` | All eight images in `categories/` and the `rose-garde … [549 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && for f in docs/prompts/*.md; do echo "== $f"; head -12 "$f"; done; grep -n "12\b\|36\b\|twelve" docs/prompts/chatgpt-reshoot-*.md | head; grep -c "^### \|^- \*\*\|^[0-9]*\. " docs/prompts/chatgpt-reshoot-*.md
```

<details><summary>result</summary>

```
== docs/prompts/README.md
# Image prompts

These are the prompts that made the menu photos, copied here word for word so the photo pipeline can be reviewed. The decisions behind them are D14 to D16 in the [decision log](../SPEC.md#decision-log), and [CREDITS.md](../../apps/server/public/images/CREDITS.md) says which generator made which files.

| Order | Prompt | Given to | What it produced |
| -- … [8124 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git log --format='%h %an <%ae>' origin/main..HEAD; git ls-remote origin pr-media | head -1; grep -n "Dependencies and why" README.md; grep -rn "reseed\|schema.*hash\|seedVersion\|SEED_VERSION" apps/server/src/db/*.ts apps/server/src/seed/*.ts | grep -v test | head -5; gh api "repos/mdhirsch13/claude-customer-food-app/commits/$(git rev-parse HEAD)/check-runs" --jq '.check_runs[]|"\(.name) \(.status) \(.conclusion)"'; gh api "repos/mdhirsch13/claude-customer-food-app/pulls?state=open" --jq '.[]|"\(.number) \(.head.ref) \(.title)"'; grep -n "claude/\|Desi … [62 more chars]
```

<details><summary>result</summary>

```
8b2b3fb Claude <noreply@anthropic.com>
30b3caa Claude <noreply@anthropic.com>
342b47b Claude <noreply@anthropic.com>
4f76005cd1ab9cffab8da1ceb5b28e59e844e38a	refs/heads/pr-media
163:## Dependencies and why
apps/server/src/seed/reset.ts:1:/** `npm run db:reset`: deletes all data (including orders) and reseeds. */
apps/server/src/seed/seed.ts:33: * A fingerprint of the seed catalog. The server resee … [520 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git log origin/main --format='%an <%ae>' | sort | uniq -c; git log origin/main --format='%cn <%ce>' | sort | uniq -c; git ls-tree -r --name-only origin/pr-media | head -3; git log --format=%P -1 $(git rev-list --max-parents=0 origin/pr-media | head -1)
```

<details><summary>result</summary>

```
340 Claude <noreply@anthropic.com>
     66 Maxwell Hirsch <[email redacted]>
      7 t <a@b>
    340 Claude <noreply@anthropic.com>
     39 GitHub <noreply@github.com>
     27 Maxwell Hirsch <[email redacted]>
      7 t <a@b>
fatal: Not a valid object name origin/pr-media
fatal: ambiguous argument 'origin/pr-media': unknown revision or path not in the working tree.
Use '--' t … [131 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 212,237p docs/SPEC.md | cat -A | cut -c1-90 | sed 's/\$$//' | sed 's/M-b//g' | head -0; sed -n 212,237p docs/SPEC.md; grep -n "^## \|decision-log\|Decision log" docs/SPEC.md | head -30
```

<details><summary>result</summary>

```
│   │       ├── app/          router, layout shell, desktop overlays, offline banner, top bar
│   │       ├── features/     home/, search/, results/, categories/, catalog/, restaurant/, dish/,
│   │       │                 cart/, orders/, address/, demo/, not-found/
│   │       │                 each: screen components + hooks + feature-local components
│   │       ├── ui/           design-system … [2411 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -nE "^\| D1[3-8]" docs/SPEC.md | cut -c1-220; sed -n 200,211p docs/SPEC.md
```

<details><summary>result</summary>

```
53:| D13 | **Animate the order step that is underway (M5).** | 2026-12-08 | On the order status tracker, the next step not yet reached (Preparing after Confirmed, then On the way or Ready for pickup) shows an in-progress
54:| D14 | **Ship AI-generated menu photos.** | 2026-12-07 | Supersedes D9 and closes D10. Google Antigravity (gemini-3.1-flash-image) generated all eight category images and four … [1804 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 54,56p docs/SPEC.md; grep -n "drink\|seeded\|sesame" docs/SPEC.md | head
```

<details><summary>result</summary>

```
| D14 | **Ship AI-generated menu photos.** | 2026-12-07 | Supersedes D9 and closes D10. Google Antigravity (gemini-3.1-flash-image) generated all eight category images and four restaurant interiors. OpenAI image generation in Codex supplied the other ten interiors and all 33 dish photos. See the image credits for file attribution. |
| D15 | **Give each restaurant its own dish photos, in its own st … [1640 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && for f in CLAUDE.md README.md docs/prompts/README.md apps/server/public/images/CREDITS.md docs/SPEC.md; do grep -oE '\]\([^)#]+' "$f" | sed 's/](//' | grep -v '^http' | sort -u | while read l; do [ -e "$(dirname $f)/$l" ] || echo "BROKEN $f -> $l"; done; done; echo done; sed -n 1,30p apps/server/src/http/static.ts | grep -n "md\|extension\|webp"
```

<details><summary>result</summary>

```
done
```

</details>

`memory_read`

```
{
 "path": "/channel_private/restaurant-dish-photos.md"
}
```

<details><summary>result</summary>

```
[updated: 2026-12-08T19:08:24.556622+00:00] [version: 97cf43b2c077] (pass as if_version on your next memory_write to this path)
---
name: Per-restaurant dish photos (D15, D16) and menu data rules
description: How menu photos, allergens and dish names work after PR 26; what's still paused
---
- PR #26 MERGED 2026-12-08 ~19:08 UTC. It contains:
  - AI photos (D14);
  - per-restaurant dish photos (D1 … [1388 more chars]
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

`Bash`

```
sleep 60; gh api "repos/mdhirsch13/claude-customer-food-app/commits/8b2b3fb/check-runs" --jq '.check_runs[]|"\(.name) \(.status) \(.conclusion)"'
```

_Coordinator note:_

> PR 41 has already merged, and a force-push history rewrite of main is about to happen. Don't push anything or open a PR until it's done. You may keep reviewing read-only. If you find anything, report it and ask Maxwell, and any fixes must branch from the new main after the rewrite.

<details><summary>result</summary>

```
Typecheck, lint, format and unit tests completed success
End-to-end and accessibility (Playwright + axe) in_progress null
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
[updated: 2026-12-08T05:40:17.540012+00:00] [version: 026dcaadc63a] (pass as if_version on your next memory_write to this path)
---
name: Project workflow and setup
description: How Maxwell wants the food app built, where files live, and architecture choices
---
- Take-home: mobile web food-ordering app; reviewers judge LLM usage (transcripts), architecture, phone UX.
- Work in milestones (M1 spec … [10849 more chars]
```

</details>

`memory_str_replace`

```
{
 "if_version": "026dcaadc63a",
 "new_str": "use designs/ PNGs (in repo; renamed from Designs/ in PR 41, 2026-12-08). Repo now has CLAUDE.md and docs/prompts/ (image prompts, verbatim copies of /mnt/project-files/prompts/).",
 "old_str": "use Designs/ PNGs (in repo).",
 "path": "/channel_private/project-workflow.md"
}
```

`Bash`

```
sleep 45; gh api "repos/mdhirsch13/claude-customer-food-app/commits/8b2b3fb/check-runs" --jq '.check_runs[]|"\(.name) \(.status) \(.conclusion)"'
```

<details><summary>result</summary>

```
Edited: replaced 28 bytes with 178 bytes. [version: 77f9e9295ddd] (pass as if_version on your next edit of this path)
```

</details>

_Coordinator note:_

> The history rewrite is done (main is now 464ae38). Re-fetch, and branch any fixes from the new main. Don't reuse old local branches.

<details><summary>result</summary>

```
Typecheck, lint, format and unit tests completed success
End-to-end and accessibility (Playwright + axe) completed success
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin main && git log -1 --format='%h %s' origin/main && git diff --stat 8b2b3fb origin/main | tail -2; git log origin/main --format='%ae' | sort | uniq -c
```

<details><summary>result</summary>

```
464ae38 Merge pull request #41 from mdhirsch13/claude/project-thread-282qbx-prompts
     73 12789524+mdhirsch13@users.noreply.github.com
      7 a@b
    349 noreply@anthropic.com
```

</details>

_Checklist:_

```
Reviewing PR 41 (CLAUDE.md, prompts, designs rename)

✓ Read the PR diff and project notes
✓ Compare docs/prompts with the originals
✓ Check Designs path references, links, CLAUDE.md accuracy, personal info
✓ Post findings and ask about a follow-up PR
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude asks Maxwell (decision card):** Fix the PR 41 review findings in a follow-up PR?

> - Follow-up PR for findings 1 to 3: I branch from the new main and open one small docs PR with one commit per finding. Finding 4 waits for your answer.
> - Leave main as it is: Nothing changes; the findings stay in this thread for reference.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","note":"Card posted in this thread. Keep working; end the turn with post_message or no_reply_needed as usual. The choice reaches you later as a wake. If the person answers in words instead of tapping, or the question stops mattering, close the card with close_decision (message_id below), naming the option you took."}
```

</details>

**Claude → Maxwell:**

> I found nothing serious in PR 41: two low findings and two nits. It merged before I could comment, and the new main (464ae38) has the same files I reviewed.
>
> **Checked and fine:**
> - All four prompts in `docs/prompts/` match the originals in the project files exactly, and none of them contain personal information.
> - The only remaining `Designs/` mentions are inside the original prompt text, and `docs/prompts/README.md` explains them.
> - Every relative link works.
> - Every command, port, path and rule in CLAUDE.md matches the code.
> - CI passed.
>
> **Findings:**
> 1. **Low:** CLAUDE.md says "Commit with the GitHub noreply address" but never gives the address. It should name `12789524+mdhirsch13@users.noreply.github.com`.
> 2. **Low:** The photo rules (no drinks, plain buns, every named ingredient visible) are written only in CLAUDE.md and the prompts. The SPEC's decision log doesn't have them, even though CLAUDE.md says that's where decisions go. Also, "D14 to D16" is cited for the photos, but D16 is about dish names and allergens. I'd add a dated D19 row for the photo rules.
> 3. **Nit:** In the SPEC layout tree, the notes beside `designs/` and `CLAUDE.md` don't line up with the other notes.
> 4. **Nit, needs your answer:** `docs/prompts/README.md` says the re-shoots were made in ChatGPT, but CREDITS.md says Codex made all 97 photos. Which did you use?
>
> Also, main still has 7 commits by a placeholder author, `t <a@b>`. It's not your email, so nothing private is exposed, but they'll be visible once the repo is public.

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
