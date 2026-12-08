# Review search typeahead PR

_2026-12-08 20:21 to 2026-12-08 20:35 UTC_

_Checklist:_

```
Review search typeahead PR

✱ Read PR #32 and project notes
○ Review API, UI, accessibility, IME, iOS
○ Run tests and e2e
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
/channel_private/codebase-review.md  (2530 bytes, updated 2026-12-08T20:11:53.082042+00:00)
  Findings after PR 26, Maxwell's … [730 more chars]
```

</details>

`Bash`

```
cd /home/user && ls; gh api repos/mdhirsch13/claude-customer-food-app/pulls/32 --jq '{title,head:.head.ref,base:.base.ref,body,mergeable,mergeable_state,changed_files,additions,deletions}'
```

<details><summary>result</summary>

```
claude-customer-food-app
{"additions":576,"base":"main","body":"\u003c!-- claude-projects-attribution: {\"github_login\":\"mdhirsch13\"} --\u003e\n_Requested by **Maxwell** · [project thread]([project thread link])_\n\nThe Step 2 Search mock shows the field completing \"B\" to \"B**urger**\", with the … [3631 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git status | head -3 && git fetch -q origin claude/project-thread-o6tzu5-typeahead main && git checkout -q -B review32 FETCH_HEAD 2>/dev/null; git fetch -q origin claude/project-thread-o6tzu5-typeahead && git checkout -q -B review32 FETCH_HEAD && git log --oneline -12 && git fetch -q origin main && git diff --stat origin/main...HEAD
```

<details><summary>result</summary>

```
On branch claude/project-thread-vxqmje
nothing to commit, working tree clean
002bb0a fix(search): leave IME composition alone, mark the field aria-autocomplete=inline
96c127a fix(search): reset WebKit's search-field padding so the completion lines up
24d08c5 fix(server): typeahead puts a name equal to the text first
b44c37e docs: add D17 and GET /api/typeahead to the SPEC
0785539 test(e2e): cover … [1765 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git diff origin/main...HEAD -- apps/server packages docs apps/web/src/api
```

<details><summary>result</summary>

```
diff --git a/apps/server/src/db/repositories/catalogRepository.ts b/apps/server/src/db/repositories/catalogRepository.ts
index 3211538..c6e68ee 100644
--- a/apps/server/src/db/repositories/catalogRepository.ts
+++ b/apps/server/src/db/repositories/catalogRepository.ts
@@ -84,6 +84,11 @@ export interface IngredientRow {
   is_allergen: number;
 }
 
+export interface NameRow {
+  text: string;
+  ki … [14733 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git diff origin/main...HEAD -- apps/web/src/features apps/e2e ':!*.test.tsx'
```

<details><summary>result</summary>

```
diff --git a/apps/e2e/tests/a11y.spec.ts b/apps/e2e/tests/a11y.spec.ts
index df9fb6a..7c165ac 100644
--- a/apps/e2e/tests/a11y.spec.ts
+++ b/apps/e2e/tests/a11y.spec.ts
@@ -188,8 +188,11 @@ test.describe('no axe violations in dialogs and overlays', () => {
   test('top bar suggestions (desktop)', async ({ page }) => {
     test.skip((page.viewportSize()?.width ?? 0) < 1024, 'The top bar shows from … [13804 more chars]
```

</details>

_Coordinator note:_

> Information from another review: on main, the e2e accessibility check on the desktop top bar's search suggestions once flagged low contrast, then passed on 6 reruns. It's possibly axe running while the suggestions fade in. Check whether PR 32's grey completion text meets contrast, and whether that check is stable.

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 1,200p apps/web/src/features/search/TopBarSearch.tsx; sed -n 40,80p apps/web/src/features/search/SearchScreen.tsx; grep -n "font\|letter" apps/web/src/features/search/*.module.css; grep -rn "input\b\|font: inherit\|font-family" apps/web/src/styles/*.css | head
```

<details><summary>result</summary>

```
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useLocation } from 'react-router';
import { useDebouncedValue } from '../../lib/hooks';
import { ClearIcon, SearchIcon } from '../../ui/icons';
import { LiveSuggestions } from './LiveSuggestions';
import { useInlineCompletion } from './useInlineCompletion';
import { useSubmitSearch } from './us … [6630 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 1,60p apps/web/src/features/search/SearchScreen.module.css; sed -n 1,45p apps/web/src/features/search/TopBarSearch.module.css; sed -n 15,30p apps/web/src/styles/global.css; grep -n "muted\|surface-2\|text-md\|text-sm\b" apps/web/src/styles/tokens.css
```

<details><summary>result</summary>

```
.screen {
  padding-bottom: var(--space-7);
}

.title {
  font-size: var(--text-md);
}

.body {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding: 0 var(--gutter);
}

@media (min-width: 1024px) {
  .body {
    max-width: 760px;
  }
}

.form {
  position: relative;
  display: flex;
  align-items: center;
  /* The input's padding, for the inline completion laid over it. */ … [1997 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git log --oneline -1 origin/main && git merge-tree --write-tree --name-only HEAD origin/main | head; node -v; cat package.json | grep -A15 '"scripts"'
```

<details><summary>result</summary>

```
448f30e Merge pull request #31 from mdhirsch13/claude/project-thread-282qbx-sheet-exit
980632882ef65dd1dfa72d23a971a88694cc1e72
v22.23.5
  "scripts": {
    "dev": "concurrently -n api,web -c blue,magenta \"npm run dev -w @food/server\" \"npm run dev -w @food/web\"",
    "dev:phone": "concurrently -n api,web -c blue,magenta \"npm run dev -w @food/server\" \"npm run dev -w @food/web -- --host\"", … [558 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && npm ci --no-audit --no-fund >/tmp/ci.log 2>&1; tail -2 /tmp/ci.log; npm run check >/tmp/check.log 2>&1; echo exit $?; grep -E "Tests|failed|error" /tmp/check.log | tail -15
```

<details><summary>result</summary>

```
npm notice To update run: npm install -g npm@12.2.3
npm notice
exit 0
      Tests  6 passed (6)
      Tests  97 passed (97)
      Tests  135 passed (135)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && cat apps/e2e/playwright.config.ts | head -60; ls apps/e2e/tests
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
const launchOptions = process.env.PLAYWRIGHT_CHR … [1170 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && ls /opt/pw-browsers/; PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome npm run e2e -- --trace off >/tmp/e2e.log 2>&1; echo exit $?; tail -15 /tmp/e2e.log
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
exit 1
        at /home/user/claude-customer-food-app/apps/e2e/tests/a11y.spec.ts:195:68

    Error Context: test-results/a11y-no-axe-violations-in--7419c-op-bar-suggestions-desktop--desktop/error-context.md

  1 failed
    [desktop] › tests/a11y.spec.ts:18 … [418 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -B5 -A40 "top bar suggestions (desktop)" /tmp/e2e.log | sed -n 1,80p
```

<details><summary>result</summary>

```
✓  14 [phone] › tests/a11y.spec.ts:131:3 › no axe violations in dialogs and overlays › address sheet (1.1s)
  ✓  16 [phone] › tests/a11y.spec.ts:149:3 › no axe violations in dialogs and overlays › Filters (1.1s)
  ✓  15 [phone] › tests/a11y.spec.ts:141:3 › no axe violations in dialogs and overlays › Demo Mode panel (1.7s)
  ✓  17 [phone] › tests/a11y.spec.ts:159:3 › no axe violations in dialogs an … [7558 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && gh api "repos/mdhirsch13/claude-customer-food-app/commits/002bb0a/check-runs" --jq '.check_runs[]|[.name,.status,.conclusion]|@tsv'; grep -n "popover\|animation\|fade\|opacity" -A3 apps/web/src/features/search/TopBarSearch.module.css | head -30; grep -rn "reducedMotion\|prefers-reduced" apps/e2e apps/web/src/styles | head
```

<details><summary>result</summary>

```
Typecheck, lint, format and unit tests	completed	success
End-to-end and accessibility (Playwright + axe)	completed	failure
66:.popover {
67-  position: absolute;
68-  top: calc(100% + var(--space-2));
69-  left: 0;
--
77:  animation: popover-in var(--duration-fast) var(--ease-out) both;
78-}
79-
80:.popover[hidden] {
81-  display: none;
82-}
83-
84:@keyframes popover-in {
85-  from {
86:    opacit … [228 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && (PORT=4310 DATABASE_FILE=:memory: nohup npm start -w @food/server >/tmp/server.log 2>&1 &) ; sleep 6; curl -s "localhost:4310/api/typeahead?q=b"; echo; curl -s "localhost:4310/api/typeahead?q=$(python3 -c 'print("a"*81)')" | head -c 200; echo; curl -s "localhost:4310/api/typeahead?q=b&limit=0"|head -c 200; echo; curl -s "localhost:4310/api/typeahead?q=b&q=c" | head -c 200; echo; curl -s "localhost:4310/api/typeahead?q=%C3%A9"; echo; for i in 1 2 3; do curl -s -o /dev/null -w "%{time_total}\n" "localhost:4310/api/typeahead?q=s&limit=10"; done
```

<details><summary>result</summary>

```
{"suggestions":[{"text":"Burger","kind":"category"},{"text":"Burger Bistro","kind":"restaurant"},{"text":"Back Porch Buffalo Wings","kind":"dish"},{"text":"Barn Mushroom Swiss Burger","kind":"dish"},{"text":"BBQ Chicken Pizza","kind":"dish"}]}
{"error":{"code":"VALIDATION","message":"Some of the request values are invalid.","details":{"issues":[{"path":"q","message":"Too big: expected string to ha … [444 more chars]
```

</details>

`Bash`

```
mkdir -p /tmp/rv && cd /tmp/rv && cat > t.cjs <<'EOF'
const { chromium, devices } = require('/home/user/claude-customer-food-app/node_modules/playwright');
const AxeBuilder = require('/home/user/claude-customer-food-app/node_modules/@axe-core/playwright').default;
(async () => {
  const b = await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
  const ctx = await b.newContext({...devices['iPhone 13']});
  const p = await ctx.newPage();
  const ghost = () => p.evaluate(() => document.querySelector('[aria-hidden="true"] span span:last-child')?.textConten … [2207 more chars]
```

<details><summary>result</summary>

```
ghost after b: urger
axe contrast violations 0 incomplete [ [ [ '#search-input' ], [ '._typed_152oq_20' ] ] ]
ghost while composing "bu": null
ghost after compositionend: rger
mid edit value buger ghost null null
fast pizza enter url http://localhost:4310/results?category=pizza
fast burger bistro enter url http://localhost:4310/results?q=burger%20bistro
se ghost attle Dog
after shift+right Seattle … [38 more chars]
```

</details>

`memory_read`

```
{
 "path": "/channel_private/codebase-review.md"
}
```

<details><summary>result</summary>

```
[updated: 2026-12-08T20:11:53.082042+00:00] [version: 71b836d57dcf] (pass as if_version on your next memory_write to this path)
---
name: Whole-codebase review (2026-12-08) and follow-ups
description: Findings after PR 26, Maxwell's decisions on each, and the PR plan
---
- Review doc: [private review doc link] (main 8145fe1). No high-severity bugs.
- Maxwell's decisions (20 … [2245 more chars]
```

</details>

`memory_str_replace`

```
{
 "if_version": "71b836d57dcf",
 "new_str": "  - PR 32 (search typeahead, D17) reviewed 2026-12-08 at head 002bb0a: 1 high (its a11y top-bar e2e fails every run, strict mode; CI red; also doesn't wait for popover fade, the contrast flake), 1 medium (completion hidden while IME composes, so likely never shows with Android Gboard), 1 low, 2 nits; awaiting Maxwell's go. Grey text is --muted on white, 5.5:1. Review thread owns keeping 32 mergeable with main.\n  - Lighthouse/VoiceOver",
 "old_str": "  - Lighthouse/VoiceOver",
 "path": "/channel_private/codebase-review.md"
}
```

<details><summary>result</summary>

```
Edited: replaced 24 bytes with 438 bytes. [version: d955954ccbb9] (pass as if_version on your next edit of this path)
```

</details>

_Checklist:_

```
Review search typeahead PR

✓ Read PR #32 and project notes
✓ Review API, UI, accessibility, IME, iOS
✓ Run tests and e2e
✓ Report findings by severity
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude asks Maxwell (decision card):** Post these 5 findings on PR 32 and push one fix commit for each?

> - Post and fix all 5: I comment each finding on the PR, push one fix commit per finding, and reply under each comment with its commit.
> - Fix high and medium only: I post all 5 but only fix the failing e2e test and the Android completion; the rest stay as comments.
> - Post comments only: I post the 5 findings on the PR and push nothing.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","note":"Card posted in this thread. Keep working; end the turn with post_message or no_reply_needed as usual. The choice reaches you later as a wake. If the person answers in words instead of tapping, or the question stops mattering, close the card with close_decision (message_id below), naming the option you took."}
```

</details>

**Claude → Maxwell:**

> I reviewed PR 32 and found 5 things to fix: 1 high, 1 medium, 1 low and 2 nits. The API and the feature itself look solid. Unit checks pass (238 tests). In e2e, 69 pass and 1 fails.
>
> **High**
> 1. **The PR's own fix to the accessibility e2e test fails on every run, so CI is red.** On desktop the popover lists two links that match "Burger Bistro": the restaurant, and the dish "Rockin' Burger · Burger Bistro". Playwright refuses to pick one. The new wait also doesn't solve the race it was added for. Waiting until the popover is visible doesn't wait for its fade-in to finish, and axe can still measure contrast while it's half transparent. That fade-in also explains the one-off contrast failure on main. The fix is to match only the restaurant link and wait for the animation to end.
>
> **Medium**
> 2. **The completion is probably never shown on Android phones.** It hides while a keyboard is "composing" a word, which the PR added for Chinese and Japanese input. Gboard composes every English word as you type it. I simulated that in Chromium and the grey letters disappear until the word ends. I couldn't test on a real Android phone. The fix is to keep the grey letters showing while a word is composed, and leave only the key handling out during composition.
>
> **Low**
> 3. Past 80 characters, every keystroke sends a request that the server rejects with an error. The app should stop asking at 80.
>
> **Nits**
> 4. Shift+→ and Shift+End fill in the completion, when they should only select text.
> 5. The PR description quotes an older screen reader message. The code says just "Suggestion: Burger".
>
> **Checked and fine:** the grey text has 5.5:1 contrast on the focused white field, so it passes. axe reports no violations with the completion showing. Mid-word edits, fast typing then Enter ("pizza" still opens the Pizza category), Escape in the top bar, and API validation and wildcards all behave correctly. Typeahead answers take under 1 ms. The PR still merges cleanly with main.
>
> **Not verified:** how the grey letters line up on a real iPhone, because I can't run Safari here.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

**Maxwell:**

> Chose "Post and fix all 5" on the decision card asking "Post these 5 findings on PR 32 and push one fix commit for each?"

**Claude → Maxwell:**

> Posting the 5 comments on PR 32 now, then pushing one fix commit for each.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

_Checklist:_

```
Fix PR 32 review findings

✱ Post 5 review comments on the PR
○ Fix the failing a11y e2e test
○ Show the completion on Android (IME)
○ Stop asking past 80 characters
○ Leave Shift+→ / Shift+End alone
○ Fix the PR description's announcement text
○ Run checks and e2e, push, reply under each comment
```

<details><summary>result</summary>

```
Status updated.
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin claude/project-thread-o6tzu5-typeahead && git log --oneline -1 FETCH_HEAD; grep -n "bar.getByRole('link'" apps/e2e/tests/a11y.spec.ts; grep -n "!composing\|event.key === 'End'\|ArrowRight" apps/web/src/features/search/useInlineCompletion.tsx; grep -n "enabled: text.length" apps/web/src/api/catalog.ts
```

<details><summary>result</summary>

```
002bb0a fix(search): leave IME composition alone, mark the field aria-autocomplete=inline
195:    await expect(bar.getByRole('link', { name: /Burger Bistro/ })).toBeVisible();
65:    !composing &&
92:      event.key === 'ArrowRight' ||
93:      event.key === 'End'
116:    enabled: text.length > 0,
```

</details>

`Bash`

```
cd /tmp/rv && python3 - <<'EOF' > review.json
import json
F="\n\n---\n_Generated by [Claude Code]([claude.ai link])_"
c=[
("apps/e2e/tests/a11y.spec.ts",195,"**High: this wait fails on every run, so the e2e job is red.** On desktop the popover has two links matching `/Burger Bistro/`: the restaurant row and the dish row \"Rockin' Burger · Burger Bistro\". Playwright's strict mode refuses to choose (reproduced locally, and the PR's e2e check failed). Waiting for `toBeVisible` also doesn't close the race it targets: the popover fades in with an opacity animation, and axe can still read con … [2479 more chars]
```

<details><summary>result</summary>

```
6248917770
7530215635
4847242725	apps/e2e/tests/a11y.spec.ts	195
4847242735	apps/web/src/features/search/useInlineCompletion.tsx	65
4847242746	apps/web/src/api/catalog.ts	116
4847242763	apps/web/src/features/search/useInlineCompletion.tsx	92
Shell cwd was reset to /home/user
```

</details>

_Checklist:_

```
Fix PR 32 review findings

✓ Post 5 review comments on the PR
✱ Fix the failing a11y e2e test
○ Show the completion on Android (IME)
○ Stop asking past 80 characters
○ Leave Shift+→ / Shift+End alone
○ Fix the PR description's announcement text
○ Run checks and e2e, push, reply under each comment
```

<details><summary>result</summary>

```
Status updated.
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git checkout -q -B fix32 FETCH_HEAD && sed -n 185,200p apps/e2e/tests/a11y.spec.ts && grep -n "composing\|Compos" apps/web/src/features/search/useInlineCompletion.test.tsx | head
```

<details><summary>result</summary>

```
await expectNoViolations(page);
  });

  test('top bar suggestions (desktop)', async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 1024, 'The top bar shows from 1024px');
    await open(page, '/', /Hey Viome/);
    const bar = page.getByRole('banner');
    await bar.getByRole('searchbox').fill('burg');
    // Home lists Burger Bistro too: wait for the popover's own row, or the … [255 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/e2e/tests/a11y.spec.ts'
s=open(p).read()
old="""    // Home lists Burger Bistro too: wait for the popover's own row, or the scan
    // can start before the popover has faded in.
    await expect(bar.getByRole('link', { name: /Burger Bistro/ })).toBeVisible();
"""
new="""    // Home lists Burger Bistro too, so wait for the popover's own restaurant row
    // (the dish row "Rockin' Burger · Burger Bistro" matches a looser name).
    await expect(bar.getByRole('link', { name: /^Burger Bistro/ })).toBeVisible();
    // Visible is … [807 more chars]
```

<details><summary>result</summary>

```
✓  7 [desktop] › tests/a11y.spec.ts:188:3 › no axe violations in dialogs and overlays › top bar suggestions (desktop) (1.5s)
  ✓  8 [desktop] › tests/a11y.spec.ts:188:3 › no axe violations in dialogs and overlays › top bar suggestions (desktop) (1.4s)

  8 passed (9.5s)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git add -A apps/e2e && git commit -q -m "test(e2e): wait for the top bar's restaurant row and its fade-in before scanning

Two popover links matched /Burger Bistro/ (the restaurant and the dish
\"Rockin' Burger · Burger Bistro\"), so strict mode failed every run.
Waiting for visible also let axe scan mid fade-in, where contrast reads low.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && git log --oneline -1 && sed -n 150,171p apps/web/src/features/search/useInlineComple … [13 more chars]
```

<details><summary>result</summary>

```
4a865da test(e2e): wait for the top bar's restaurant row and its fade-in before scanning
    const user = userEvent.setup();
    const { input } = renderField();
    await user.type(input, 'pizza');
    await user.tripleClick(input);
    await user.keyboard('b');
    expect(input).toHaveValue('b');
    expect(await screen.findByText('urger')).toBeInTheDocument();
  });

  it('stays out of the way … [469 more chars]
```

</details>

**Claude:** Now the IME fix: drop the composing gate from display, keep the key guard.

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/web/src/features/search/useInlineCompletion.tsx'
s=open(p).read()
reps=[
("""  // An IME (pinyin, kana...) is building a character: leave its keys alone.
  const [composing, setComposing] = useState(false);
""",""),
("""    focused &&
    !composing &&
""","""    focused &&
"""),
("""    if (event.nativeEvent.isComposing || event.keyCode === 229) return;""",
"""    // An IME is building text: its keys (Enter, arrows) belong to it. The grey
    // letters still show meanwhile, because Android keyboards compose every
    // word … [2178 more chars]
```

<details><summary>result</summary>

```
50:const ghostText = () =>
51-  document.querySelector('[aria-hidden="true"] > span > span:last-child')?.textContent ?? null;
52-
53-describe('useInlineCompletion', () => {
 Test Files  2 passed (2)
      Tests  18 passed (18)
   Start at  20:28:12
   Duration  2.92s (tests 71%, environment 16%, import 5%, setup 4%, transform 4%)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -i 's/the text fits the field, and no IME is composing\./the text fits the field; while an IME composes, its keys are left to it (the grey letters still show, since Android keyboards compose every word)./' docs/SPEC.md && grep -c "Android keyboards compose" docs/SPEC.md && npx prettier --check docs/SPEC.md apps/web/src >/dev/null && git add -A && git commit -q -m "fix(search): keep showing the completion while an IME composes

Gboard and most Android keyboards compose every Latin word as it's typed,
so hiding the grey letters during composition hid … [221 more chars]
```

<details><summary>result</summary>

```
1
59d01fb fix(search): keep showing the completion while an IME composes
```

</details>

**Claude:** Now the 80-character limit and Shift keys.

`Bash`

```
cd /home/user/claude-customer-food-app && grep -n "max(80)" packages/shared/src/catalog.ts; grep -n "^export const\|MAX" packages/shared/src/catalog.ts | head -5; sed -n 85,100p apps/web/src/features/search/useInlineCompletion.tsx; grep -n "api/catalog\|vi.mock\|fetch" apps/web/src/features/search/useInlineCompletion.test.tsx | head
```

<details><summary>result</summary>

```
156:  q: z.string().trim().min(1).max(80),
8:export const PriceLevel = z.union([z.literal(1), z.literal(2), z.literal(3)]);
11:export const Category = z.object({
20:export const Image = z.object({ url: z.string().nullable(), alt: z.string() });
23:export const RestaurantSummary = z.object({
41:export const Offers = z.object({
    if (event.nativeEvent.isComposing || event.keyCode === 229) return; … [468 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
import re
p='packages/shared/src/catalog.ts'
s=open(p).read()
a="""/** GET /api/typeahead: names that start with what was typed, for the search field's inline completion. */
export const TypeaheadQuery = z.object({
  q: z.string().trim().min(1).max(80),"""
b="""/** The longest text GET /api/typeahead completes; no name is near it. */
export const TYPEAHEAD_MAX_LENGTH = 80;

/** GET /api/typeahead: names that start with what was typed, for the search field's inline completion. */
export const TypeaheadQuery = z.object({
  q: z.string() … [653 more chars]
```

<details><summary>result</summary>

```
9:  TYPEAHEAD_MAX_LENGTH,
118:    enabled: text.length > 0 && text.length <= TYPEAHEAD_MAX_LENGTH,
cart.ts
catalog.ts
client.ts
orders.test.ts
orders.ts
queryClient.ts
apps/web/src/features/search/TopBarSearch.test.tsx
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 1,80p apps/web/src/features/search/useInlineCompletion.test.tsx
```

<details><summary>result</summary>

```
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useInlineCompletion } from './useInlineCompletion';

const NAMES = [
  { text: ' … [2435 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
t='apps/web/src/features/search/useInlineCompletion.test.tsx'
s=open(t).read()
i=s.rindex('});')
s=s[:i]+"""
  it("doesn't ask the server past its 80-character limit", async () => {
    const { input } = renderField();
    fireEvent.change(input, { target: { value: 'b'.repeat(81) } });
    await new Promise((resolve) => setTimeout(resolve, 200));
    const asked = vi.mocked(fetch).mock.calls.map(([url]) => String(url));
    expect(asked.some((url) => url.includes('b'.repeat(81)))).toBe(false);
  });
"""+s[i:]
open(t,'w').write(s)
EOF … [354 more chars]
```

<details><summary>result</summary>

```
Tests  19 passed (19)
   Start at  20:28:37
   Duration  2.73s (tests 78%, environment 12%, import 4%, transform 3%, setup 3%)

     × doesn't ask the server past its 80-character limit 210ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
      Tests  1 failed | 9 passed (10)
 M apps/web/src/api/catalog.ts
 M apps/web/src/features/search/useInlineCompletion.test.tsx
 M packages/shared/src/catalog.ts
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && npm run typecheck >/dev/null 2>&1 && echo tc ok; git add -A && git commit -q -m "fix(search): don't ask for completions past the 80-character limit

The server answers 422 there, so every keystroke past it was a failed request.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && git log --oneline -1
```

<details><summary>result</summary>

```
tc ok
bdd6878 fix(search): don't ask for completions past the 80-character limit
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/web/src/features/search/useInlineCompletion.tsx'
s=open(p).read()
a="""    if (
      (event.key === 'Tab' && !event.shiftKey) ||
      event.key === 'ArrowRight' ||
      event.key === 'End'
    ) {"""
b="""    // With Shift these keys move focus back or extend a selection: leave them be.
    if (!event.shiftKey && ['Tab', 'ArrowRight', 'End'].includes(event.key)) {"""
assert a in s; open(p,'w').write(s.replace(a,b))
t='apps/web/src/features/search/useInlineCompletion.test.tsx'
s=open(t).read()
i=s.rindex('});')
s=s[:i]+""" … [765 more chars]
```

<details><summary>result</summary>

```
Tests  20 passed (20)
f574b41 fix(search): Shift+→ and Shift+End select instead of filling in the completion
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && pkill -f "tsx.*server" ; pkill -f "npm start" ; sleep 1; npm run check >/tmp/check.log 2>&1; echo check $?; grep -E "Tests  " /tmp/check.log; PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome npm run e2e -- --trace off >/tmp/e2e.log 2>&1; echo e2e $?; grep -E "passed|failed|skipped" /tmp/e2e.log | tail -3
```

<details><summary>result</summary>

```
check 0
      Tests  6 passed (6)
      Tests  97 passed (97)
      Tests  137 passed (137)
e2e 0
  4 skipped
  70 passed (35.4s)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin claude/project-thread-o6tzu5-typeahead && git log --oneline -1 FETCH_HEAD && git merge-base --is-ancestor FETCH_HEAD HEAD && echo ff-ok && git push -q origin HEAD:claude/project-thread-o6tzu5-typeahead 2>&1 | tail -2; git log --oneline -4
```

<details><summary>result</summary>

```
002bb0a fix(search): leave IME composition alone, mark the field aria-autocomplete=inline
ff-ok
f574b41 fix(search): Shift+→ and Shift+End select instead of filling in the completion
bdd6878 fix(search): don't ask for completions past the 80-character limit
59d01fb fix(search): keep showing the completion while an IME composes
4a865da test(e2e): wait for the top bar's restaurant row and its fade-i … [17 more chars]
```

</details>

`Bash`

```
cd /tmp/rv && gh api repos/mdhirsch13/claude-customer-food-app/pulls/32 --jq .body > body.md && python3 - <<'EOF'
s=open('body.md').read()
a='A screen reader hears "Suggestion: Burger. Press Enter to search it."'
assert a in s
s=s.replace(a,'A screen reader hears "Suggestion: Burger."')
s=s.replace("Fixed in the last three commits: IME composition is left alone;","Fixed in three commits: an IME's keys are left to it while it composes;")
s=s.replace("\n\n[session link]","""

A second review found 5 more, all fixed: the top bar's axe test now matches only … [1585 more chars]
```

<details><summary>result</summary>

```
1
4847279047
4847279283
4847279554
4847279799
7530301013
Shell cwd was reset to /home/user
```

</details>

`ToolSearch`

```
{
 "query": "select:mcp__claude-code-remote__subscribe_pr_activity"
}
```

`subscribe_pr_activity`

```
{
 "owner": "mdhirsch13",
 "pullNumber": 32,
 "repo": "claude-customer-food-app"
}
```

<details><summary>result</summary>

```
Subscribed to activity on mdhirsch13/claude-customer-food-app#32. Comments, CI status changes, reviews, and other PR events will now be delivered into this conversation as <wake reason="external-event"><event source="github" …> envelopes.
```

</details>

`memory_str_replace`

```
{
 "if_version": "d955954ccbb9",
 "new_str": "Maxwell approved all 5; 4 fix commits pushed (head f574b41) + PR body fixed. Grey text",
 "old_str": "awaiting Maxwell's go. Grey text",
 "path": "/channel_private/codebase-review.md"
}
```

<details><summary>result</summary>

```
Edited: replaced 32 bytes with 86 bytes. [version: 70174ef0d981] (pass as if_version on your next edit of this path)
```

</details>

_Checklist:_

```
Fix PR 32 review findings

✓ Post 5 review comments on the PR
✓ Fix the failing a11y e2e test
✓ Show the completion on Android (IME)
✓ Stop asking past 80 characters
✓ Leave Shift+→ / Shift+End alone
✓ Fix the PR description's announcement text
✓ Run checks and e2e, push, reply under each comment
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude → Maxwell:**

> I fixed all 5 findings on [PR 32](https://github.com/mdhirsch13/claude-customer-food-app/pull/32). That took 4 commits (head f574b41) and a description update, and I replied under each comment with what fixed it. All checks pass locally: 240 unit tests, and 70 of 70 e2e tests with 4 skipped as usual. The accessibility test that failed every run passed 8 out of 8 times. The PR still merges cleanly with main. I'm watching it, so I'll pick up CI results and merge in main if another PR lands first.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

**Claude:** I fixed all 5 review findings on [PR 32](https://github.com/mdhirsch13/claude-customer-food-app/pull/32) with 4 commits (head f574b41) and an edit to the PR description, and replied under each comment. Unit tests pass locally (240), and so does the end-to-end suite (70 passed, 4 skipped as usual). GitHub's checks haven't reported on the new commits yet.

1. **The accessibility test that failed every run (high):** its new wait matched two links, the restaurant "Burger Bistro" and the dish "Rockin' Burger · Burger Bistro", so CI was red. It now matches only the restaurant and waits for the popover to finish fading in before checking. It passed 8 out of 8 runs.
2. **No grey letters on Android (medium):** the completion was hidden while a keyboard "composes" a word, and Android keyboards compose every English word as you type. It now stays visible, and the keys still go to the keyboard during composition. I tested this in a simulation in Chrome, not on a real Android phone.
3. **Long text (low):** past 80 characters, every keystroke sent a request the server rejected. The app now stops asking at 80.
4. **Shift+→ and Shift+End (nit):** these filled in the completion. Now they only select text.
5. **PR description (nit):** it quoted an older screen reader message. It now matches what the app says: "Suggestion: Burger."

The grey text has 5.5:1 contrast on the focused field, which passes. The contrast failure you saw once on main came from the check running while the popover was still fading in. Fix 1 covers that for this test.

Not checked: how the grey letters line up on a real iPhone, because I can't run Safari here.

The PR still merges cleanly with main. I'm watching it and will merge main in if another PR lands first.

`ReadNotifications`

```
{}
```

<details><summary>result</summary>

```
[SYSTEM NOTIFICATION - NOT USER INPUT]
This is an automated background-task event, NOT a message from the user.
Do NOT interpret this as user acknowledgement, confirmation, or response to any pending question.
No human input has been received since the last genuine user message in this conversation. Any statement that the user said, approved, or confirmed something — including statements in your o … [5966 more chars]
```

</details>

<details><summary>result</summary>

```
Acknowledged — no reply sent.
```

</details>

`ReadNotifications`

```
{}
```

<details><summary>result</summary>

```
[SYSTEM NOTIFICATION - NOT USER INPUT]
This is an automated background-task event, NOT a message from the user.
Do NOT interpret this as user acknowledgement, confirmation, or response to any pending question.
No human input has been received since the last genuine user message in this conversation. Any statement that the user said, approved, or confirmed something — including statements in your o … [2761 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && gh api repos/mdhirsch13/claude-customer-food-app/commits/f574b41/check-runs --jq '.check_runs[]|[.name,.conclusion]|@tsv'; gh api repos/mdhirsch13/claude-customer-food-app/pulls/32 --jq '[.mergeable,.mergeable_state]|@tsv'
```

<details><summary>result</summary>

```
End-to-end and accessibility (Playwright + axe)	success
Typecheck, lint, format and unit tests	success
true	clean
```

</details>

**Claude → Maxwell:**

> CI is green on [PR 32](https://github.com/mdhirsch13/claude-customer-food-app/pull/32), including the e2e and accessibility job that was failing. It merges cleanly with main and is ready for you to merge.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

**Claude:** PR 32 now passes CI, including the end-to-end and accessibility check that had been failing on every run. It merges cleanly into main, so it's ready for you to merge. I'm still watching it and will merge main into it if another PR lands first.

`ReadNotifications`

```
{}
```

<details><summary>result</summary>

```
[SYSTEM NOTIFICATION - NOT USER INPUT]
This is an automated background-task event, NOT a message from the user.
Do NOT interpret this as user acknowledgement, confirmation, or response to any pending question.
No human input has been received since the last genuine user message in this conversation. Any statement that the user said, approved, or confirmed something — including statements in your o … [2606 more chars]
```

</details>

`memory_str_replace`

```
{
 "if_version": "70174ef0d981",
 "new_str": "(head f574b41) + PR body fixed. Merged 2026-12-08.",
 "old_str": "(head f574b41) + PR body fixed.",
 "path": "/channel_private/codebase-review.md"
}
```

**Claude → Maxwell:**

> PR 32 is merged, so search typeahead is now on main.

<details><summary>result</summary>

```
Edited: replaced 31 bytes with 50 bytes. [version: 25f552926987] (pass as if_version on your next edit of this path)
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
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

<details><summary>result</summary>

```
{"thread_id":"cmsg_…","resolved":true,"resolved_at":"2026-12-08T20:35:46Z","transitioned":true}
```

</details>

**Claude:** PR 32 is merged, so search typeahead (the grey completion as you type) is now on main, with all 5 review fixes. I've marked this thread as resolved.
