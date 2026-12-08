# Review desktop top bar PR

_2026-12-08 04:34 to 2026-12-08 04:41 UTC_

`Bash`

```
cd /home/user/claude-customer-food-app && cat apps/web/src/features/search/TopBarSearch.tsx apps/web/src/features/search/useSubmitSearch.ts; git diff origin/main...HEAD -- apps/web/src/styles docs; cat apps/web/src/features/demo/DemoPill.tsx; ls apps/web/src/features/demo; cat apps/web/src/app/OfflineBanner.tsx | head -60
```

<details><summary>result</summary>

```
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useLocation } from 'react-router';
import { useDebouncedValue } from '../../lib/hooks';
import { ClearIcon, SearchIcon } from '../../ui/icons';
import { LiveSuggestions } from './LiveSuggestions';
import { useSubmitSearch } from './useSubmitSearch';
import styles from './TopBarSearch.module.css … [13403 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -rn "CartButton\b" apps/web/src --include=*.tsx | grep -v test; cat apps/web/src/features/demo/DemoPill.module.css apps/web/src/app/OfflineBanner.module.css; grep -rn "skipLink" -A8 apps/web/src/app/AppShell.module.css | head -20; ls /opt/pw-browsers; ls Designs | head -40; grep -n "^## 10" -A30 docs/SPEC.md
```

<details><summary>result</summary>

```
apps/web/src/features/cart/CartButton.tsx:7:export function CartButton({ className }: { className?: string }) {
apps/web/src/app/TopBar.tsx:5:import { CartButton } from '../features/cart/CartButton';
apps/web/src/app/TopBar.tsx:52:        <CartButton />
apps/web/src/features/home/HomeHeader.tsx:6:import { CartButton } from '../cart/CartButton';
apps/web/src/features/home/HomeHeader.tsx:33:      <C … [6643 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && node -v && (npm ci >/tmp/ci.log 2>&1; tail -3 /tmp/ci.log) && grep -n '"scripts"' -A15 package.json
```

<details><summary>result</summary>

```
v22.23.5
npm notice Changelog: https://github.com/npm/cli/releases/tag/v12.2.3
npm notice To update run: npm install -g npm@12.2.3
npm notice
13:  "scripts": {
14-    "dev": "concurrently -n api,web -c blue,magenta \"npm run dev -w @food/server\" \"npm run dev -w @food/web\"",
15-    "dev:phone": "concurrently -n api,web -c blue,magenta \"npm run dev -w @food/server\" \"npm run dev -w @food/web -- … [584 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && (npm run check >/tmp/check.log 2>&1; echo exit $?; grep -E "Tests|passed|failed|error" /tmp/check.log | tail -8); (npm run db:reset >/dev/null 2>&1; nohup npm run dev >/tmp/dev.log 2>&1 &) ; sleep 8; tail -5 /tmp/dev.log
```

<details><summary>result</summary>

```
exit 0
 Test Files  1 passed (1)
      Tests  6 passed (6)
 Test Files  7 passed (7)
      Tests  73 passed (73)
 Test Files  25 passed (25)
      Tests  103 passed (103)
[web]   VITE v8.4.1  ready in 154 ms
[web] 
[web]   ➜  Local:   http://localhost:5173/
[web]   ➜  Network: use --host to expose
[api] API listening on http://localhost:3001
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && ls node_modules | grep -i axe; grep -rn "path=" apps/web/src/app/router.tsx 2>/dev/null | head -20 || grep -rln "createBrowserRouter" apps/web/src
```

<details><summary>result</summary>

```
saxes
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && f=$(grep -rln "createBrowserRouter" apps/web/src); echo $f; grep -n "path" $f | head -20; curl -s localhost:3001/api/restaurants | head -c 300
```

<details><summary>result</summary>

```
apps/web/src/app/router.tsx
22:      { path: '/', handle: browse, element: <HomeScreen /> },
23:      { path: '/search', handle: browse, element: <SearchScreen /> },
24:      { path: '/results', handle: browse, element: <ResultsScreen /> },
25:      { path: '/categories', handle: browse, element: <CategoriesScreen /> },
26:      { path: '/restaurants/:restaurantId', handle: browse, element: <Resta … [615 more chars]
```

</details>

`Bash`

```
mkdir -p /tmp/rv && cat > /tmp/rv/shots.cjs <<'EOF'
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const out = '/tmp/rv/';
  for (const w of [1023, 1024, 1100, 1280]) {
    const p = await b.newPage({ viewport: { width: w, height: 760 } });
    await p.goto('http://localhost:5173/'); await p.waitForTimeout(1200);
    await p.screenshot({ path: out + `home-${w}.png` });
    if (w >= 1024) {
      await p.fill('#top-search-input', 'bu'); await p.waitForTimeout(900);
      await p.screenshot({ path: out + `pop-${w}.png` });
    }
    awa … [736 more chars]
```

<details><summary>result</summary>

```
[ 'x' ]
Shell cwd was reset to /home/user
```

</details>

`Read`

```
/tmp/rv/home-1024.png
```

`Read`

```
/tmp/rv/pop-1024.png
```

<details><summary>result</summary>

```
[image]
```

</details>

<details><summary>result</summary>

```
[image]
```

</details>

`Read`

```
/tmp/rv/rest-scrolled.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -n "localStorage\|KEY\|key =" apps/web/src/lib/demoMode.ts | head; grep -n "scenario" apps/web/src/lib/demoMode.ts | head -5
```

<details><summary>result</summary>

```
2: * Demo Mode settings (SPEC §8.1, D6), kept in localStorage. Server scenarios
30:export const DEMO_STORAGE_KEY = 'food.demo.v1';
45:  return useLocalStorage(DEMO_STORAGE_KEY, DEMO_OFF, isDemoSettings);
54:    const parsed: unknown = JSON.parse(localStorage.getItem(DEMO_STORAGE_KEY) ?? 'null');
2: * Demo Mode settings (SPEC §8.1, D6), kept in localStorage. Server scenarios
26:  scenario: DemoScen … [187 more chars]
```

</details>

`Bash`

```
cat > /tmp/rv/int.cjs <<'EOF'
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const out = '/tmp/rv/';
  // 1. Safari-like click: buttons/links don't take focus on mousedown
  let p = await b.newPage({ viewport: { width: 1280, height: 760 } });
  await p.addInitScript(() => {
    document.addEventListener('mousedown', (e) => {
      if (e.target.closest('a,button')) { e.preventDefault(); document.activeElement?.blur(); }
    }, true);
  });
  await p.goto('http://localhost:5173/'); await p.waitForTimeout(1000);
  await p.fill('#top-search-input' … [2807 more chars]
```

<details><summary>result</summary>

```
Exit code 1
click err locator.click: Error: strict mode violation: getByRole('link', { name: /Burger Bistro/ }) resolved to 3 elements:
safari-like click -> http://localhost:5173/
node:internal/process/promises:394
    triggerUncaughtException(err, true /* fromPromise */);
    ^

locator.click: Error: strict mode violation: getByRole('link', { name: /Burger Bistro/ }) resolved to 3 elements:
    1 … [690 more chars]
```

</details>

`Bash`

```
cd /tmp/rv && sed -i "s#p.getByRole('link', { name: /Burger Bistro/ })#p.locator('a[href=\"/restaurants/burger-bistro\"]').first()#g" int.cjs && node int.cjs
```

<details><summary>result</summary>

```
safari-like click -> http://localhost:5173/
chromium click -> http://localhost:5173/restaurants/burger-bistro
after tab focus: <button type="button" class="_clear_orpyf_45" aria-label="Clear search"><svg width="18" he
after shift-tab: top-search-input popover visible false
value after 2x Esc: 
[ null, 'false', '_r_0_' ]
banners/headers: [ 'block:top', 'none:in-main' ]
--sticky-top 109px
--sticky-t … [47 more chars]
```

</details>

`Read`

```
/tmp/rv/demo-top.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Read`

```
/tmp/rv/demo-scrolled.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -n "className" apps/web/src/ui/IconLink.tsx 2>/dev/null || grep -rn "export function IconLink" -A20 apps/web/src/ui | grep -n className; grep -n "Escape\|pointer\|click" apps/web/src/features/search/TopBarSearch.test.tsx | head
```

<details><summary>result</summary>

```
6:apps/web/src/ui/IconButton.tsx-69-  className,
12:apps/web/src/ui/IconButton.tsx-75-      className={[styles.button, styles[variant], className].filter(Boolean).join(' ')}
48:  it('opens suggestions as you type, and Escape closes them', async () => {
56:    await user.keyboard('{Escape}');
62:  it('Escape from inside the popover closes it and returns to the field', async () => {
71:    await use … [176 more chars]
```

</details>

`Bash`

```
cat > /tmp/rv/more.cjs <<'EOF'
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 760 } });
  for (const [n, u] of [['results','/results?q=bu'],['search','/search'],['cart','/cart'],['dish','/dishes/burger-bistro--rockin-burger']]) {
    await p.goto('http://localhost:5173' + u); await p.waitForTimeout(1200);
    await p.screenshot({ path: `/tmp/rv/${n}.png` });
  }
  await b.close();
})();
EOF
cd /tmp/rv && node more.cjs
```

<details><summary>result</summary>

```
Shell cwd was reset to /home/user
```

</details>

`Read`

```
/tmp/rv/results.png
```

<details><summary>result</summary>

```
[image]
```

</details>

`Read`

```
/tmp/rv/dish.png
```

<details><summary>result</summary>

```
[image]
```

</details>

_Checklist:_

```
Review desktop top bar PR

✓ Read PR 18 diff, spec §10/D11 and designs
✓ Check widths around 1024px and phone, a11y, Demo pill/offline banner
✓ Report findings and ask about posting comments and fixes
○ Post comments, push one fix per finding, reply with commits (if approved)
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude → Maxwell:**

> The PR 18 review is done. I found one real bug and one accessibility issue. Everything else checks out.
>
> **High: on a Mac, clicking a search suggestion does nothing in Safari (and Firefox).** Those browsers don't move focus to a link when you click it, so the field's "focus left" handler closes the popover on mouse-down and the click never lands. This also breaks "See all" and "Try again". I reproduced it in Chromium by imitating Safari's focus behaviour (in normal Chromium it works). The fix is to stop mouse-down inside the popover from moving focus.
>
> **Medium: the search field has `aria-expanded`, which isn't allowed on a search input.** Screen readers ignore it, and the axe audit planned for part 4 will flag it. The fix is to remove it. The live "Showing N restaurants…" status already tells screen-reader users about the suggestions.
>
> **Low, no fix proposed:**
> - On desktop, Results still shows its own search button next to the bar's field.
> - On phones the hidden bar is still mounted, so every screen fetches the categories once.
>
> **What checks out:**
> - 1023px is unchanged and 1024px switches to the bar. The phone is unchanged.
> - The offline banner sticks with the bar, and `--sticky-top` follows it, including when you resize.
> - The Demo pill sits just under the bar and goes beneath it when you scroll.
> - Tab and Escape work with the keyboard.
> - `npm run check` passes (182 tests).

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

**Claude asks Maxwell (decision card):** Post these findings on PR 18 and push fixes?

> - Post and fix both: I comment on the PR, push one small fix commit per finding (with a test for the Safari click), and reply under each comment with its commit.
> - Post comments only: I post the two findings as PR comments and leave the fixes to the author thread.
> - Skip: Nothing goes on the PR.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","note":"Card posted in this thread. Keep working; end the turn with post_message or no_reply_needed as usual. The choice reaches you later as a wake. If the person answers in words instead of tapping, or the question stops mattering, close the card with close_decision (message_id below), naming the option you took."}
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/web/src/features/search/TopBarSearch.tsx'
s=open(p).read()
s=s.replace("""      <div id={popoverId} className={styles.popover} hidden={!showing}>""","""      <div
        id={popoverId}
        className={styles.popover}
        hidden={!showing}
        // Safari and Firefox on macOS don't focus a link or button on click, so the
        // field would lose focus to nothing and close the popover before the click
        // lands. Keeping focus in the field lets the click through.
        onMouseDown={(event) => event.preventDe … [111 more chars]
```

<details><summary>result</summary>

```
});

  it('Escape from inside the popover closes it and returns to the field', async () => {
    const user = userEvent.setup();
    renderSearch();
    const input = screen.getByRole('searchbox');
    await user.type(input, 'piz');
    await screen.findByRole('link', { name: /Pizza/ });
    await user.tab();
    await user.tab();
    expect(screen.getByRole('link', { name: /Pizza/ })).toHaveFocus … [1242 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -n "aria-expanded\|^import" apps/web/src/features/search/TopBarSearch.test.tsx
```

<details><summary>result</summary>

```
1:import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
2:import { render, screen } from '@testing-library/react';
3:import userEvent from '@testing-library/user-event';
4:import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
5:import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
6:import { pizza } from '../../test/fixtures';
7:imp … [234 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'EOF'
p='apps/web/src/features/search/TopBarSearch.test.tsx'
s=open(p).read()
s=s.replace("import { render, screen } from '@testing-library/react';","import { fireEvent, render, screen } from '@testing-library/react';")
anchor="  it('closes when focus moves elsewhere', async () => {"
s=s.replace(anchor,"""  it('keeps focus in the field when a suggestion is pressed, so Safari still gets the click', async () => {
    const user = userEvent.setup();
    renderSearch();
    const input = screen.getByRole('searchbox');
    await user.type(input, … [522 more chars]
```

<details><summary>result</summary>

```
Test Files  1 passed (1)
      Tests  7 passed (7)
   Start at  04:37:27
   Duration  2.25s (tests 74%, environment 14%, import 5%, transform 4%, setup 3%)

      Tests  6 skipped (6)
   Start at  04:37:30
   Duration  568ms (environment 57%, import 21%, setup 12%, transform 9%, worker 1%)

 M apps/web/src/features/search/TopBarSearch.test.tsx
 M apps/web/src/features/search/TopBarSearch.tsx
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git stash push -q apps/web/src/features/search/TopBarSearch.tsx && npx vitest run --root apps/web src/features/search/TopBarSearch.test.tsx -t Safari 2>&1 | grep -E "Tests|AssertionError" | head; git stash pop -q; git status --short
# Safari-emulation browser check with fix (vite HMR)
cat > /tmp/rv/saf.cjs <<'EOF'
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 760 } });
  await p.addInitScript(() => {
    window.addEventListener('mousedown', … [495 more chars]
```

<details><summary>result</summary>

```
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected true to be false // Object.is equality
      Tests  1 failed | 6 skipped (7)
 M apps/web/src/features/search/TopBarSearch.test.tsx
 M apps/web/src/features/search/TopBarSearch.tsx
safari-like click -> http://localhost:5173/restaurants/burger-bistro
Shell cwd was reset to /home/user
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git checkout -q -B feature/m5-3-desktop-top-bar && git add -A apps/web/src/features/search && git commit -q -m "fix(web): let a click on a top bar suggestion through in Safari

Safari and Firefox on macOS don't focus a link or button on click, so the
field blurred to nothing and the popover closed before the click landed.
Mouse-down inside the popover now keeps focus in the field.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && python3 - <<'EOF'
p='apps/web/src/feature … [572 more chars]
```

<details><summary>result</summary>

```
diff --git a/apps/web/src/features/search/TopBarSearch.test.tsx b/apps/web/src/features/search/TopBarSearch.test.tsx
index 3c568ee..51d916f 100644
--- a/apps/web/src/features/search/TopBarSearch.test.tsx
+++ b/apps/web/src/features/search/TopBarSearch.test.tsx
@@ -51,11 +51,11 @@ describe('TopBarSearch', () => {
     const input = screen.getByRole('searchbox', { name: 'Search dishes and restaurant … [1620 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && npx prettier --write apps/web/src/features/search >/dev/null && (npm run check >/tmp/check2.log 2>&1; echo exit $?; grep -E "Tests " /tmp/check2.log) && npm run build >/tmp/build.log 2>&1; echo build $?; git add -A apps/web && git commit -q -m "fix(web): drop aria-expanded from the top bar search field

aria-expanded isn't allowed on a search input (role searchbox), so screen
readers ignore it and axe flags it. The live status already announces the
suggestions; aria-controls still points at the popover.

Co-Authored-By: Claude Opus 5.5 <noreply@anthrop … [126 more chars]
```

<details><summary>result</summary>

```
exit 0
      Tests  6 passed (6)
      Tests  73 passed (73)
      Tests  104 passed (104)
build 0
0128e79 fix(web): drop aria-expanded from the top bar search field
19683f0 fix(web): let a click on a top bar suggestion through in Safari
f0f0d80 fix(web): clear the top bar search after opening a suggestion
```

</details>

**Claude:** Both fixes are committed locally and pass checks; holding the push until Maxwell decides.

<details><summary>result</summary>

```
Acknowledged — no reply sent.
```

</details>

**Maxwell:**

> Chose "Post and fix both" on the decision card asking "Post these findings on PR 18 and push fixes?"

`Bash`

```
cd /home/user/claude-customer-food-app && git show f0f0d80:apps/web/src/features/search/TopBarSearch.tsx | grep -n "onBlur\|aria-expanded" ; git fetch -q origin feature/m5-3-desktop-top-bar && git log --oneline -1 FETCH_HEAD
```

<details><summary>result</summary>

```
75:      onBlur={(event) => {
92:          aria-expanded={showing}
f0f0d80 fix(web): clear the top bar search after opening a suggestion
```

</details>

`Bash`

```
cd /tmp/rv && cat > review.json <<'EOF'
{"commit_id":"f0f0d80","event":"COMMENT","body":"Independent review of M5 part 3 (desktop top bar, D11). Checked against SPEC §10 and the D11 row at 1023, 1024, 1100 and 1280px and on iPhone 13, with the offline banner and the Demo pill. Layout, sticky offset, phone behaviour and keyboard flow all check out, and `npm run check` and `npm run build` pass. Two findings are inline; fix commits follow. Two low items, not fixed: on desktop, Results still shows its own search button next to the bar's field, and on phones the hidden bar still mounts its search, … [1529 more chars]
```

<details><summary>result</summary>

```
Exit code 1
{"message":"Unprocessable Entity","errors":["Variable $commitOID of type GitObjectID was provided invalid value"],"documentation_url":"https://docs.github.com/rest/pulls/reviews#create-a-review-for-a-pull-request","status":"422"}gh: Unprocessable Entity (HTTP 422)
```

</details>

`Bash`

```
cd /tmp/rv && sha=$(git -C /home/user/claude-customer-food-app rev-parse f0f0d80) && sed -i "s/\"commit_id\":\"f0f0d80\"/\"commit_id\":\"$sha\"/" review.json && gh api -X POST repos/mdhirsch13/claude-customer-food-app/pulls/18/reviews --input review.json --jq .id && gh api "repos/mdhirsch13/claude-customer-food-app/pulls/18/comments?per_page=100" --jq '.[] | "\(.id) \(.line) \(.body[0:30])"'
```

<details><summary>result</summary>

```
6234430097
4836038735 75 **High: clicking a suggestion 
4836038749 92 **Medium: `aria-expanded` isn'
Shell cwd was reset to /home/user
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin feature/m5-3-desktop-top-bar && git log --oneline -1 FETCH_HEAD && git push -u origin feature/m5-3-desktop-top-bar 2>&1 | tail -2 && R=https://github.com/mdhirsch13/claude-customer-food-app/commit && F='\n\n---\n_Generated by [Claude Code]([claude.ai link])_' && \
gh api -X POST repos/mdhirsch13/claude-customer-food-app/pulls/18/comments/4836038735/replies -f body="$(printf "Fixed in [19683f0]($R/19683f0): mouse-down inside the popover keeps focus in the field, with a test. Clicking a suggestion now opens it in Chromium with S … [329 more chars]
```

<details><summary>result</summary>

```
f0f0d80 fix(web): clear the top bar search after opening a suggestion
   f0f0d80..0128e79  feature/m5-3-desktop-top-bar -> feature/m5-3-desktop-top-bar
branch 'feature/m5-3-desktop-top-bar' set up to track 'origin/feature/m5-3-desktop-top-bar'.
https://github.com/mdhirsch13/claude-customer-food-app/pull/18#discussion_r4836039805
https://github.com/mdhirsch13/claude-customer-food-app/pull/18#discus … [16 more chars]
```

</details>

`memory_str_replace`

```
{
 "if_version": "080b703fbdbb",
 "new_str": "§10 dish modal and cart drawer NOT built, flagged in SPEC row; 2 reviewer fixes 2026-12-08: popover onMouseDown preventDefault so Safari/Firefox-mac clicks land, no aria-expanded on the search input);",
 "old_str": "§10 dish modal and cart drawer NOT built, flagged in SPEC row);",
 "path": "/channel_private/project-workflow.md"
}
```

<details><summary>result</summary>

```
Edited: replaced 64 bytes with 201 bytes. [version: 263b43ebf475] (pass as if_version on your next edit of this path)
```

</details>

_Checklist:_

```
Review desktop top bar PR

✓ Read PR 18 diff, spec §10/D11 and designs
✓ Check widths around 1024px and phone, a11y, Demo pill/offline banner
✓ Report findings and ask about posting comments and fixes
✓ Post comments, push one fix per finding, reply with commits
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude → Maxwell:**

> Both findings are now on [PR 18](https://github.com/mdhirsch13/claude-customer-food-app/pull/18), each fixed in its own commit, with a reply under each comment naming the commit:
>
> - **Safari click:** fixed in [19683f0](https://github.com/mdhirsch13/claude-customer-food-app/commit/19683f0), with a new test.
> - **`aria-expanded`:** removed in [0128e79](https://github.com/mdhirsch13/claude-customer-food-app/commit/0128e79).
>
> After the fixes, `npm run check` (183 tests) and `npm run build` both pass. The PR's author thread can now verify the fixes and retake the PR media.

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
{"thread_id":"cmsg_…","resolved":true,"resolved_at":"2026-12-08T04:41:58Z","transitioned":true}
```

</details>

**Claude:** Review posted and both fixes pushed; thread resolved.
