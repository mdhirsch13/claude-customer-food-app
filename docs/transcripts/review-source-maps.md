# Review source maps PR

_2026-12-08 07:26 to 2026-12-08 07:39 UTC_

**Maxwell** (quoted by the coordinator):

> Spin up a review on M2 part 3: Home screen.
>
> Going forward, let's spin up a review for each PR once we publish it.

**Maxwell** (quoted by the coordinator):

> Add replies to the comments telling which commit addressed the issue (and continue this pattern going forward).

_Coordinator note:_

> Do an independent code review of PR 25 in mdhirsch13/claude-customer-food-app: publishes production source maps (clears Lighthouse "valid source maps"), served compressed and cached like other /assets, only fetched with devtools open. Maxwell asked for an independent review of every PR once published, and wants every fix replied to under its review comment naming the fixing commit (both attached). Check: map validity and sourceMappingURL comments, sourcesContent exposure (any secrets or server code leaking into client maps), Content-Type for .map, caching/Vary consistency with PR 21's static handler, precompress plugin coverage, CSS maps, build size/CI time impact, and tests. Report findings by severity briefly, then post a decision card asking whether to post the findings as PR comments and push fixes. If approved, push one small fix commit per finding and reply under each comment with its commit (the PR-author thread verifies after your push).

_Message from another session:_

> Review source maps PR

_Checklist:_

```
Review source maps PR

✱ Read the PR and its diff
○ Check map validity, sourcesContent exposure, headers and caching
○ Build and run tests locally
○ Report findings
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
/channel_private/perf-pass.md  (3904 bytes, updated 2026-12-08T07:26:11.249468+00:00)
  Plan and status of the post-M5 perf PRs from Maxwell's Lighthouse run
/channel_private/project-workflow.md  (11125 bytes, updated 2026-12-08T05:40:17.540012+00:00)
  How Maxwell wants the food app built, whe … [218 more chars]
```

</details>

`Bash`

```
cd /home/user && ls; gh api repos/mdhirsch13/claude-customer-food-app/pulls/25 --jq '{title,state,head:.head.ref,base:.base.ref,body,additions,deletions,changed_files}'
```

<details><summary>result</summary>

```
claude-customer-food-app
{"additions":8,"base":"main","body":"Last part of the performance pass: publish source maps. Lighthouse's best-practices audit `valid-source-maps` failed in both of Maxwell's runs, though it doesn't affect the performance score.\n\n## What changed\n\n- `build.sourcemap: true` in `apps/web/vite.config.ts`. Every chunk gets a `.map` next to it, with the original source text … [1295 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git fetch -q origin feature/perf-4-source-maps main && git checkout -q -B feature/perf-4-source-maps FETCH_HEAD 2>/dev/null; git checkout -q -B pr25 origin/feature/perf-4-source-maps && git log --oneline -3 && git diff origin/main...HEAD && cat apps/web/vite.config.ts && grep -rn "assets\|immutable\|Vary\|precompress\|\.br\|mime\|Content-Type" apps/server/src --include=*.ts | grep -v test | head -40
```

<details><summary>result</summary>

```
416c27e build: publish source maps for the web app
ae1faac Merge pull request #24 from mdhirsch13/feature/perf-3-dish-transition
def5c7b perf(web): prefetch a dish on a resting hover, not on every pass or touch
diff --git a/README.md b/README.md
index 4a2de82..5a60a5a 100644
--- a/README.md
+++ b/README.md
@@ -50,7 +50,7 @@ npm start       # one process on http://localhost:3001 serves the API and … [5235 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && cat apps/server/src/http/static.ts && ls apps/server/src/http/ && grep -rln "assets" apps/server/src --include=*.test.ts; cat package.json | head -40; ls .github/workflows 2>/dev/null && cat .github/workflows/*.yml | head -60
```

<details><summary>result</summary>

```
/** Static files: bundled photos (D10) and, in production, the built web app. */
import { serveStatic } from '@hono/node-server/serve-static';
import type { Hono } from 'hono';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { PhotoUrl } from '../services/rows';

/**
 * Photos are added by hand (D10). Missing ones are reported as null so the web
 * … [6184 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && (npm ci --silent >/dev/null 2>&1; echo ci $?) && time npm run build >/tmp/build.log 2>&1; echo build $?; tail -25 /tmp/build.log; ls apps/web/dist/assets | head -60; du -sh apps/web/dist
```

<details><summary>result</summary>

```
ci 0

real	0m5.846s
user	0m5.951s
sys	0m0.162s
build 0
dist/assets/index-UFQT5ekM.css                        27.51 kB │ gzip:   6.14 kB
dist/assets/useFulfillment-DujzfhXq.js                 0.20 kB │ gzip:   0.19 kB │ map:     0.76 kB
dist/assets/Chip-lQYgVp48.js                           0.43 kB │ gzip:   0.31 kB │ map:     1.59 kB
dist/assets/NotFoundScreen-B1Y6KpM5.js                 0.48 kB │ … [3559 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app/apps/web/dist/assets && node -e '
const fs=require("fs");const all=new Set();let bad=[];
for(const f of fs.readdirSync(".").filter(f=>f.endsWith(".js.map"))){const m=JSON.parse(fs.readFileSync(f));
 m.sources.forEach(s=>all.add(s)); if(m.sourcesContent?.length!==m.sources.length||m.sourcesContent.some(x=>x==null))bad.push(f);}
const arr=[...all];console.log("sources",arr.length,"missing content",bad);
console.log(arr.filter(s=>!s.includes("node_modules")).join("\n"));
console.log("node_modules pkgs:",[...new Set(arr.filter(s=>s.includes("node_modules")).m … [304 more chars]
```

<details><summary>result</summary>

```
sources 219 missing content []
../../src/api/cart.ts
../../src/features/cart/CartProblems.tsx
../../src/features/cart/CartTotals.tsx
../../src/features/cart/CheckoutOptions.tsx
../../src/features/cart/usePlaceOrder.ts
../../src/features/cart/PlaceOrder.tsx
../../src/features/cart/CartLineItem.tsx
../../src/features/cart/CartScreen.tsx
../../src/features/categories/CategoriesScreen.tsx
../../src/ui … [4106 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -rn "import.meta.env\|VITE_" apps/web/src | grep -v test | head; grep -oEi ".{30}(secret|api_key|password).{30}" apps/web/dist/assets/index-*.js.map | head -5; cat apps/server/package.json | grep -A8 '"scripts"'; grep -rn "webDistDir" apps/server/src --include=*.ts | grep -v test | head -3
```

<details><summary>result</summary>

```
month: !0,\n  number: !0,\n  password: !0,\n  range: !0,\n  search:
" === elem.type ||\n        \"password\" === elem.type)) ||\n      \
  "scripts": {
    "dev": "tsx watch --clear-screen=false src/index.ts",
    "start": "tsx src/index.ts",
    "db:reset": "tsx src/seed/reset.ts",
    "typecheck": "tsc -p .",
    "test": "vitest run"
  },
  "dependencies": {
    "@food/shared": "*",
apps/server/ … [265 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && (PORT=3001 npm start >/tmp/srv.log 2>&1 &) ; sleep 6; M=$(ls apps/web/dist/assets | grep -E '^index-.*\.js\.map$'); C=$(ls apps/web/dist/assets | grep -E '^Chip-.*\.js\.map$'); for enc in "br" "gzip" "identity"; do echo "== $M $enc"; curl -s -o /dev/null -D - -H "Accept-Encoding: $enc" localhost:3001/assets/$M | grep -iE "^(HTTP|content-type|content-encoding|vary|cache-control|content-length)"; done; echo "== small $C"; curl -s -o /dev/null -D - -H "Accept-Encoding: br" localhost:3001/assets/$C | grep -iE "^(HTTP|content-type|content-encoding|vary|cach … [257 more chars]
```

<details><summary>result</summary>

```
== index-B3XoZNYU.js.map br
HTTP/1.1 200 OK
cache-control: public, max-age=31536000, immutable
content-encoding: br
content-length: 544677
content-type: application/json
vary: Accept-Encoding
== index-B3XoZNYU.js.map gzip
HTTP/1.1 200 OK
cache-control: public, max-age=31536000, immutable
content-encoding: gzip
content-length: 659737
content-type: application/json
vary: Accept-Encoding … [444 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && pkill -f "tsx src/index.ts"; gh api repos/mdhirsch13/claude-customer-food-app --jq '.private,.visibility'; cp -r apps/web/dist /tmp/dist1; f=apps/web/src/lib/greeting.ts; echo "// map-only change test" >> $f; npm run build >/dev/null 2>&1; git checkout -q $f; diff <(ls /tmp/dist1/assets | grep 'js$') <(ls apps/web/dist/assets | grep 'js$') && echo "same js names"; M=$(ls /tmp/dist1/assets | grep -E '^index-.*\.js\.map$'); cmp -s /tmp/dist1/assets/$M apps/web/dist/assets/$M && echo "map same" || echo "MAP DIFFERS same name"; cmp -s /tmp/dist1/assets/${M … [60 more chars]
```

<details><summary>result</summary>

```
true
private
same js names
MAP DIFFERS same name
js identical
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -rn "sourcemapFileNames\|sourcemapExcludeSources\|sourcemapIgnoreList" node_modules/rolldown/dist/*.d.mts 2>/dev/null | head; ls node_modules/rolldown/dist | head; cat apps/server/src/http/static.test.ts | head -50
```

<details><summary>result</summary>

```
cli.d.mts
cli.mjs
config.d.mts
config.mjs
experimental-index.d.mts
experimental-index.mjs
experimental-runtime-types.d.ts
experimental-runtime.d.ts
experimental-runtime.mjs
filter-index.d.mts
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { createAp … [2039 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && d=$(dirname $(node -p "require.resolve('rolldown/package.json',{paths:['apps/web/node_modules','node_modules/vite']})" 2>/dev/null || find node_modules -path '*rolldown/package.json' | head -1)); echo $d; grep -rhoE "sourcemap(FileNames|ExcludeSources|IgnoreList|DebugIds)\??:" $d/dist/*.d.mts $d/dist/shared/*.d.mts 2>/dev/null | sort -u
```

<details><summary>result</summary>

```
/home/user/claude-customer-food-app/node_modules/rolldown
sourcemapDebugIds:
sourcemapDebugIds?:
sourcemapExcludeSources:
sourcemapExcludeSources?:
sourcemapFileNames:
sourcemapFileNames?:
sourcemapIgnoreList:
sourcemapIgnoreList?:
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && cp apps/web/vite.config.ts /tmp/vc.bak && python3 - <<'E'
p='apps/web/vite.config.ts';s=open(p).read()
s=s.replace("    sourcemap: true,\n","    sourcemap: true,\n    rolldownOptions: { output: { sourcemapFileNames: 'assets/[name]-[hash].js.map' } },\n")
open(p,'w').write(s)
E
build(){ npm run build >/dev/null 2>&1; ls apps/web/dist/assets | grep -E '^index-.*\.js(\.map)?$'; tail -c 60 apps/web/dist/assets/index-*.js; echo; }
build; echo "// map-only change" >> apps/web/src/lib/greeting.ts; build; git checkout -q apps/web/src/lib/greeting.ts; cp /tmp/v … [29 more chars]
```

<details><summary>result</summary>

```
index-BNbCjc2w.js
index-CnRlDefK.js.map
h_ as z,A as zt};
//# sourceMappingURL=index-CnRlDefK.js.map
index-B-Q2JX71.js.map
index-DmBwB515.js
h_ as z,A as zt};
//# sourceMappingURL=index-B-Q2JX71.js.map
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git status --short; npm run check >/tmp/check.log 2>&1; echo check $?; tail -5 /tmp/check.log; PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium timeout 500 npm run e2e -- --trace off >/tmp/e2e.log 2>&1; echo e2e $?; tail -6 /tmp/e2e.log
```

<details><summary>result</summary>

```
check 0

Environment  jsdom was created 29 times · 9.25s total, 45% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

e2e 0
  ✓  68 [desktop] › tests/order.spec.ts:36:1 › changing the quantity in the cart update … [243 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && gh api "repos/mdhirsch13/claude-customer-food-app/commits/416c27e/check-runs" --jq '.check_runs[]|"\(.name): \(.conclusion)"'; du -sh /tmp/dist1; git stash list | head -2; git status --short
```

<details><summary>result</summary>

```
Typecheck, lint, format and unit tests: success
End-to-end and accessibility (Playwright + axe): success
5.5M	/tmp/dist1
```

</details>

_Checklist:_

```
Review source maps PR

✓ Read the PR and its diff
✓ Check map validity, sourcesContent exposure, headers and caching
✓ Build and run tests locally (check passes, e2e 67 passed, CI green)
✓ Report findings
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude → Maxwell:**

> I reviewed [PR 25](https://github.com/mdhirsch13/claude-customer-food-app/pull/25). It works, but it has one real issue and two small ones. `npm run check` passes, e2e passed 67 tests, and CI is green.
>
> **Medium: it publishes your private source.** The PR argues "the repo is the source anyway", but the repo is private. Every map includes the full original text of about 100 web files plus `packages/shared`, comments included, for anyone who loads the site. I checked and found no secrets, no server code and no env values in it. Still, whether to publish it is your call. The fix would be `sourcemapExcludeSources`, which keeps line mapping but leaves the source text out. I expect Lighthouse still passes with only a warning, and I'd confirm that before pushing.
>
> **Low: stale maps under the one-year cache.** A map's name is taken from its script's hash. I edited only a comment and rebuilt: the script was byte-identical and kept its name, but the map changed under that same name. So devtools could keep showing an old map for a year. Fix: `sourcemapFileNames: 'assets/[name]-[hash].js.map'`. I tested it, and both names now change.
>
> **Low: no test.** Nothing checks that the build still writes maps, or that `.map` files get the right headers.
>
> **Checked and fine:** valid maps with `sourceMappingURL` on every chunk; served as `application/json` with br, gzip or plain, the immutable cache and `Vary` (same as other assets); a missing map returns 404. CSS gets no maps, but Lighthouse only audits scripts. The build takes about 0.4 s longer.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","thread_id":"cmsg_…"}
```

</details>

**Claude asks Maxwell (decision card):** Post these findings on PR 25 and push fixes?

> - Post and fix, strip source text: Comments go on the PR, then one commit per finding, and maps leave out your source text.
> - Post and fix, keep source text: Same, but maps keep the full TypeScript source. The PR text gets corrected to say the repo is private.
> - Don't post: Nothing goes on GitHub and the PR stays as it is.

<details><summary>result</summary>

```
{"message_id":"cmsg_…","note":"Card posted in this thread. Keep working; end the turn with post_message or no_reply_needed as usual. The choice reaches you later as a wake. If the person answers in words instead of tapping, or the question stops mattering, close the card with close_decision (message_id below), naming the option you took."}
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
[updated: 2026-12-08T07:26:11.249468+00:00] [version: 80eac1c23c01] (pass as if_version on your next memory_write to this path)
---
name: Performance pass (after M5)
description: Plan and status of the post-M5 perf PRs from Maxwell's Lighthouse run
---
- Started 2026-12-08 after Maxwell's Lighthouse desktop run (99/100/100/100). Same PR/commit pattern as milestones, one PR at a time.
- Plan: perf- … [3630 more chars]
```

</details>

`memory_append`

```
{
 "content": "- PR #25 review (2026-12-08): the GitHub repo is PRIVATE, so publishing sourcesContent exposes source (no secrets/server code found). Map names follow the JS hash, so a comment-only edit changes a map under the same immutable name; `rolldownOptions.output.sourcemapFileNames: 'assets/[name]-[hash].js.map'` fixes it (tested). Asked Maxwell whether to strip sourcesContent.",
 "if_version": "80eac1c23c01",
 "path": "/channel_private/perf-pass.md"
}
```

<details><summary>result</summary>

```
Appended 372 bytes. [version: d0f90978fe3d] (pass as if_version on your next edit of this path)
```

</details>

<details><summary>result</summary>

```
Acknowledged — no reply sent.
```

</details>

**Maxwell** (quoted by the coordinator):

> The repo will be made public soon. Post and fix, strip the source text. Also, let's update it to only publish source maps if we are not in production (this would account for local, dev/stage)

_Coordinator note:_

> Maxwell's answer (attached): post and fix, strip the source text. He adds one more change: publish source maps only when not in production (local, dev, stage). Decide the cleanest switch (e.g. an env var read at build time, defaulting to no maps when NODE_ENV/APP_ENV is production), and document it in the README and the PR, along with the fact that Lighthouse's source-maps audit will flag the production build. Also note the repo is going public soon. One commit per fix, with a reply under each comment naming its commit.

`close_decision`

```
{
 "chose": 0,
 "message_id": "cmsg_…"
}
```

<details><summary>result</summary>

```
{"note":"Card closed: it now shows option 0 (Post and fix, strip source text) as the answer, recorded as your note of what the person said, not as their tap. Nobody is woken.","message_id":"cmsg_…","already_decided":false,"option_index":0,"label":"Post and fix, strip source text"}
```

</details>

_Checklist:_

```
Fix source maps PR

✱ Post the three findings as PR comments
○ Strip source text from maps
○ Give maps their own content hash
○ Add tests for map output and headers
○ Publish maps only outside production, update README and PR text
○ Reply under each comment with its commit
```

<details><summary>result</summary>

```
Status updated.
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git status --short; grep -rnE "NODE_ENV|APP_ENV|process\.env\.[A-Z_]+" --include=*.ts --include=*.json --include=*.yml --include=*.md . 2>/dev/null | grep -v node_modules | grep -v "/dist/" | head -30; ls; ls apps/e2e; grep -n "webServer" -A8 apps/e2e/playwright.config.ts
```

<details><summary>result</summary>

```
apps/server/src/config.ts:8:  port: Number(process.env.PORT ?? 3001),
apps/server/src/config.ts:11:    (process.env.DEMO_MODE ?? '').trim().toLowerCase(),
apps/server/src/config.ts:13:  databaseFile: process.env.DATABASE_FILE ?? fromRoot('apps/server/data/food.db'),
apps/web/vite.config.ts:44:const API_URL = process.env.API_URL ?? 'http://localhost:3001';
apps/e2e/playwright.config.ts:11:const lau … [985 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && grep -n "sourcemap: true\|COMPRESSIBLE =" apps/web/vite.config.ts; git rev-parse HEAD; grep -niE "deploy|production|environment variable|DEMO_MODE" README.md | head -20
```

<details><summary>result</summary>

```
8:const COMPRESSIBLE = /\.(js|css|html|svg|json|map)$/;
52:    sourcemap: true,
416c27e7b49d04e4587cc912f2924c420a3fc6a3
27:No database server, Docker or environment variables are needed.
45:### Production build
62:While anything is on, a "Demo: …" pill shows at the top of every screen. Tap it to change or **Reset all**. Settings stay on this device only, and the server scenarios reach it as heade … [1309 more chars]
```

</details>

**Claude:** Now posting the three findings as PR comments.

`Bash`

```
cd /home/user/claude-customer-food-app && R=repos/mdhirsch13/claude-customer-food-app/pulls/25/comments; S=416c27e7b49d04e4587cc912f2924c420a3fc6a3; F=$'\n\n---\n_Generated by [Claude Code]([claude.ai link])_'
post(){ gh api $R -f commit_id=$S -f path=apps/web/vite.config.ts -F line=$1 -f side=RIGHT -f body="$2$F" --jq '.id'; }
post 52 "**Medium: the maps publish the full source of a private repo.** Every \`.map\` carries \`sourcesContent\`, the original text of about 100 files under \`apps/web/src\` plus \`packages/shared\`, comments included, for anyone who loads the site. The comment … [989 more chars]
```

<details><summary>result</summary>

```
4837401860
4837402071
4837402230
```

</details>

`ToolSearch`

```
{
 "query": "select:WebFetch"
}
```

`Bash`

```
mkdir -p /tmp/lh && cd /tmp/lh && npm pack lighthouse --silent 2>/dev/null | tail -1 && tar xzf lighthouse-*.tgz package/core/audits/valid-source-maps.js && grep -nE "score|sourcesContent|warning" package/core/audits/valid-source-maps.js | head -20
```

<details><summary>result</summary>

```
lighthouse-13.7.0.tgz
26:  /** Label for a possible error message indicating that the content of a source map is invalid because it is missing items in the sourcesContent attribute. */
28:    =1 {Warning: missing 1 item in \`.sourcesContent\`}
29:    other {Warning: missing # items in \`.sourcesContent\`}
99:        const sourcesContent = sourceMap.map.sourcesContent || [];
102:          if (sourc … [170 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git checkout -q -B feature/perf-4-source-maps 416c27e && git branch -D pr25 -q && sed -n 46,60p apps/web/vite.config.ts
```

<details><summary>result</summary>

```
export default defineConfig({
  plugins: [react(), precompress()],
  build: {
    // Published next to each file, so an error's stack trace in the browser
    // points at the TypeScript source. Browsers fetch a map only when devtools
    // are open, so visitors don't download them. The repo is the source anyway.
    sourcemap: true,
  },
  server: {
    port: 5173,
    // In development the API … [150 more chars]
```

</details>

`Edit`

```
/home/user/claude-customer-food-app/apps/web/vite.config.ts
--- old
// are open, so visitors don't download them. The repo is the source anyway.
    sourcemap: true,
  },
+++ new
// are open, so visitors don't download them.
    sourcemap: true,
    rolldownOptions: {
      output: {
        // Maps hold names and line positions only, not the source text, so the
        // site doesn't publish the code. Stack traces still name the original
        // file and line. Lighthous … [97 more chars]
```

`Read`

```
/home/user/claude-customer-food-app/README.md
```

<details><summary>result</summary>

```
The file /home/user/claude-customer-food-app/apps/web/vite.config.ts has been updated successfully.
```

</details>

<details><summary>result</summary>

```
44	
45	### Production build
46	
47	'''bash
48	npm run build   # builds the web app into apps/web/dist
49	npm start       # one process on http://localhost:3001 serves the API and the built app
50	npm run preview # both steps in one
51	'''
52	
53	The server sends files under `/assets` with a one-year immutable cache (their names carry a content hash) and the app page with `no-cache`, so a new build … [293 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -i 's/Source maps are published next to each script, so errors in the browser point at the TypeScript source; browsers only fetch them while devtools are open\./Source maps are published next to each script, so errors in the browser name the TypeScript file and line; they leave out the source text itself, and browsers only fetch them while devtools are open./' README.md && npm run build >/dev/null 2>&1 && node -e 'const fs=require("fs");const d="apps/web/dist/assets/";let n=0;for(const f of fs.readdirSync(d).filter(f=>f.endsWith(".js.map"))){const … [569 more chars]
```

<details><summary>result</summary>

```
maps with sourcesContent: 0
-rw-r--r-- 1 root root 855793 Dec  8 07:35 apps/web/dist/assets/index-B3XoZNYU.js.map
-rw-r--r-- 1 root root 232679 Dec  8 07:35 apps/web/dist/assets/index-B3XoZNYU.js.map.br
-rw-r--r-- 1 root root 261267 Dec  8 07:35 apps/web/dist/assets/index-B3XoZNYU.js.map.gz
Checking formatting...
All matched files use Prettier code style!
0b4a1bb build: leave the source text out o … [23 more chars]
```

</details>

`Edit`

```
/home/user/claude-customer-food-app/apps/web/vite.config.ts
--- old
sourcemapExcludeSources: true,
+++ new
sourcemapExcludeSources: true,
        // A map can change while its script doesn't (an edited comment), so it
        // gets its own content hash rather than the script's name: /assets is
        // cached for a year. The script names its map, so its hash follows.
        sourcemapFileNames: 'asse … [25 more chars]
```

`Bash`

```
cd /home/user/claude-customer-food-app && build(){ npm run build >/dev/null 2>&1; ls apps/web/dist/assets | grep -E '^index-.*\.js(\.map)?$'; }; build; echo "// map-only change" >> apps/web/src/lib/greeting.ts; build; git checkout -q apps/web/src/lib/greeting.ts; build >/dev/null; cd apps/web/dist/assets && for f in *.js; do u=$(tail -c 100 $f | grep -o 'sourceMappingURL=.*'); [ -f "${u#sourceMappingURL=}" ] || echo "BROKEN $f -> $u"; done; ls *.js | wc -l; ls *.js.map | wc -l
```

<details><summary>result</summary>

```
The file /home/user/claude-customer-food-app/apps/web/vite.config.ts has been updated successfully.
```

</details>

<details><summary>result</summary>

```
index-Df3TCxmR.js.map
index-Tx7gAt0U.js
index-Df3TCxmR.js.map
index-Tx7gAt0U.js
17
17
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && build(){ npm run build >/dev/null 2>&1; ls apps/web/dist/assets | grep -E '^index-.*\.js(\.map)?$'; }; sed -i '1i // shifted' apps/web/src/lib/greeting.ts; build; git checkout -q apps/web/src/lib/greeting.ts; cp /tmp/vc.bak /tmp/vc.keep; git stash -q; build; sed -i '1i // shifted' apps/web/src/lib/greeting.ts; build; md5sum apps/web/dist/assets/index-*.js.map; git checkout -q apps/web/src/lib/greeting.ts; git stash pop -q; git status --short
```

<details><summary>result</summary>

```
index-DqqhzXCf.js.map
index-I2Q4bKxe.js
index-B3XoZNYU.js
index-B3XoZNYU.js.map
index-B3XoZNYU.js
index-B3XoZNYU.js.map
5572653b9773dea5acc12e3357bfaea7  apps/web/dist/assets/index-B3XoZNYU.js.map
 M apps/web/vite.config.ts
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && npx prettier --check apps/web/vite.config.ts >/dev/null && git commit -qam "build: give each source map its own content hash

Maps were named after their script, whose hash doesn't cover the map, so
moving a line in the source changed a map under the same year-cached URL.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && git log --oneline -1; sed -n 50,140p apps/server/src/http/static.test.ts
```

<details><summary>result</summary>

```
f3d68fb build: give each source map its own content hash
      expect(res.status).toBe(404);
      expect(res.headers.get('Cache-Control')).toBeNull();
    }
  });

  it('lets browsers keep hashed assets for a year, but always revalidate the app page', async () => {
    const asset = await app.request('/assets/app.js');
    expect(asset.headers.get('Cache-Control')).toBe('public, max-age=31536000, … [2344 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && ls apps/e2e/tests; cat apps/e2e/tests/first-paint.spec.ts | head -40; sed -n 1,31p apps/e2e/playwright.config.ts
```

<details><summary>result</summary>

```
a11y.spec.ts
cart-rules.spec.ts
desktop.spec.ts
dish-open.spec.ts
first-paint.spec.ts
focus.spec.ts
helpers.ts
order.spec.ts
search.spec.ts
import { expect, test } from '@playwright/test';
import { isDesktop } from './helpers';

/*
 * Chrome records a first contentful paint only for content it paints at a
 * non-zero opacity. If everything on Home's first frame fades in from 0, it may
 * record no … [1893 more chars]
```

</details>

`Write`

```
/home/user/claude-customer-food-app/apps/e2e/tests/source-maps.spec.ts
import { expect, test } from '@playwright/test';
import { isDesktop } from './helpers';

/*
 * Lighthouse's valid-source-maps audit fails when a large script has no map.
 * Every script Home runs names a map that loads and parses, and the maps leave
 * out the source text (the repo is not published … [1124 more chars]
```

`Edit`

```
/home/user/claude-customer-food-app/apps/server/src/http/static.test.ts
--- old
it('still compresses when Accept-Encoding has q-values
+++ new
it('serves source maps like scripts: compressed, varying by encoding, kept a year', async () => {
    const res = await app.request('/assets/app-abc123.js.map', {
      headers: { 'Accept-Encoding': 'br' },
    });
    expect(res.headers.get('Content-Encoding')).toBe('br');
    expect(res.headers.ge … [449 more chars]
```

`Edit`

```
/home/user/claude-customer-food-app/apps/server/src/http/static.test.ts
--- old
writeFileSync(join(webDistDir, 'assets', 'app.js.br'), 'brotli bytes');
+++ new
writeFileSync(join(webDistDir, 'assets', 'app.js.br'), 'brotli bytes');
  writeFileSync(join(webDistDir, 'assets', 'app-abc123.js.map'), '{"version":3}');
  writeFileSync(join(webDistDir, 'assets', 'app-abc123.js.map.br'), 'brotli map bytes');
```

<details><summary>result</summary>

```
File created successfully at: /home/user/claude-customer-food-app/apps/e2e/tests/source-maps.spec.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>result</summary>

```
The file /home/user/claude-customer-food-app/apps/server/src/http/static.test.ts has been updated successfully.
```

</details>

<details><summary>result</summary>

```
The file /home/user/claude-customer-food-app/apps/server/src/http/static.test.ts has been updated successfully.
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && npx prettier --write apps/e2e/tests/source-maps.spec.ts apps/server/src/http/static.test.ts >/dev/null && npx vitest run src/http/static.test.ts --root apps/server 2>&1 | tail -4; npx eslint apps/e2e/tests/source-maps.spec.ts apps/server/src/http/static.test.ts && npm run typecheck -w @food/e2e 2>&1 | tail -2; PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium npm run e2e -- --trace off source-maps 2>&1 | tail -4
```

<details><summary>result</summary>

```
Tests  10 passed (10)
   Start at  07:36:49
   Duration  474ms (transform 35%, tests 33%, import 31%, worker 1%)

> tsc -p .

  ✓  2 [desktop] › tests/source-maps.spec.ts:9:1 › every script on Home has a valid source map without the source text (1.1s)

  1 skipped
  1 passed (5.8s)
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git add -A apps/e2e/tests/source-maps.spec.ts apps/server/src/http/static.test.ts && git status --short && git commit -qm "test: cover source maps in the build and their headers

e2e checks every script on Home names a map that loads, parses and leaves
out the source text; the static test checks maps get the scripts' headers.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && git log --oneline -1
```

<details><summary>result</summary>

```
A  apps/e2e/tests/source-maps.spec.ts
M  apps/server/src/http/static.test.ts
5ab966f test: cover source maps in the build and their headers
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && sed -n 44,72p apps/web/vite.config.ts
```

<details><summary>result</summary>

```
const API_URL = process.env.API_URL ?? 'http://localhost:3001';

export default defineConfig({
  plugins: [react(), precompress()],
  build: {
    // Published next to each file, so an error's stack trace in the browser
    // points at the TypeScript source. Browsers fetch a map only when devtools
    // are open, so visitors don't download them.
    sourcemap: true,
    rolldownOptions: { … [805 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'E'
p='apps/web/vite.config.ts';s=open(p).read()
s=s.replace("""const API_URL = process.env.API_URL ?? 'http://localhost:3001';
""","""const API_URL = process.env.API_URL ?? 'http://localhost:3001';

/**
 * Source maps are published by every build except production's, so local, dev
 * and stage builds can be debugged in the browser. Production is built with
 * APP_ENV=production. (Vite sets NODE_ENV=production for every build, so that
 * can't tell them apart.)
 */
const PUBLISH_SOURCE_MAPS = process.env.APP_ENV?.trim().toLowerCase() !== 'p … [650 more chars]
```

<details><summary>result</summary>

```
52:const PUBLISH_SOURCE_MAPS = process.env.APP_ENV?.trim().toLowerCase() !== 'production';
60:    sourcemap: PUBLISH_SOURCE_MAPS,
67:        // A map can change while its script doesn't (a line moved in the source), so it
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && cp apps/web/vite.config.ts /tmp/vc4 && sed -i "s|^const PUBLISH_SOURCE_MAPS|console.log('NODE_ENV at config:', process.env.NODE_ENV);\nconst PUBLISH_SOURCE_MAPS|" apps/web/vite.config.ts && npm run build 2>&1 | grep NODE_ENV; cp /tmp/vc4 apps/web/vite.config.ts
```

<details><summary>result</summary>

```
NODE_ENV at config: production
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && APP_ENV=production npm run build >/dev/null 2>&1 && echo "prod maps: $(ls apps/web/dist/assets | grep -c '\.map')"; grep -c sourceMappingURL apps/web/dist/assets/*.js | grep -v ':0' | head -2; APP_ENV=stage npm run build >/dev/null 2>&1 && echo "stage maps: $(ls apps/web/dist/assets | grep -c '\.js\.map$')"; npm run build >/dev/null 2>&1 && echo "default maps: $(ls apps/web/dist/assets | grep -c '\.js\.map$')"; npx prettier --check apps/web/vite.config.ts
```

<details><summary>result</summary>

```
prod maps: 0
stage maps: 17
default maps: 17
Checking formatting...
All matched files use Prettier code style!
```

</details>

**Claude:** Now the README.

`Bash`

```
cd /home/user/claude-customer-food-app && python3 - <<'E'
p='README.md';s=open(p).read()
old="Source maps are published next to each script, so errors in the browser name the TypeScript file and line; they leave out the source text itself, and browsers only fetch them while devtools are open."
assert old in s
new="""Outside production, source maps are published next to each script, so errors in the browser name the TypeScript file and line. They leave out the source text itself, and browsers only fetch them while devtools are open.

Build for production with `APP_ENV=production`, which publish … [488 more chars]
```

<details><summary>result</summary>

```
Checking formatting...
All matched files use Prettier code style!
### Production build

'''bash
npm run build   # builds the web app into apps/web/dist
npm start       # one process on http://localhost:3001 serves the API and the built app
npm run preview # both steps in one
'''

The server sends files under `/assets` with a one-year immutable cache (their names carry a content hash) and the app p … [1477 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && git commit -qam "build: publish source maps only outside production

APP_ENV=production builds write no maps; local, dev and stage builds (APP_ENV
unset or anything else) keep them. Vite sets NODE_ENV=production for every
build, so it can't be the switch. README notes Lighthouse's source-map check
fails on production builds as a result.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: [session link]" && git log --oneline -5 && npm run check >/tmp/check.log 2>&1; echo check $?; PLAYWRIGHT_ … [132 more chars]
```

<details><summary>result</summary>

```
062b41e build: publish source maps only outside production
5ab966f test: cover source maps in the build and their headers
f3d68fb build: give each source map its own content hash
0b4a1bb build: leave the source text out of published source maps
416c27e build: publish source maps for the web app
check 0
e2e 0
  ✓  72 [desktop] › tests/source-maps.spec.ts:9:1 › every script on Home has a valid sourc … [70 more chars]
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && for i in 1 2 3 4; do git push -q origin feature/perf-4-source-maps && break; sleep $((i*2)); done; git log origin/feature/perf-4-source-maps --oneline -1
```

<details><summary>result</summary>

```
062b41e build: publish source maps only outside production
```

</details>

**Claude:** Replies under each comment, then the PR body.

`Bash`

```
cd /home/user/claude-customer-food-app && R=repos/mdhirsch13/claude-customer-food-app/pulls/25/comments; F=$'\n\n---\n_Generated by [Claude Code]([claude.ai link])_'
rep(){ gh api $R/$1/replies -f body="$2$F" --jq .id; }
rep 4837401860 "Fixed in 0b4a1bb: \`sourcemapExcludeSources: true\`. Maps now hold names and line positions only (the main map drops from 2.8 MB to 856 KB raw). Lighthouse 13.7's \`valid-source-maps\` scores only on missing maps, so it still passes and lists a \"missing sourcesContent\" warning. Separately, 062b41e stops production builds (\`APP_ENV=production\`) from pu … [672 more chars]
```

<details><summary>result</summary>

```
4837433202
4837433403
4837433605
```

</details>

`Bash`

```
cd /home/user/claude-customer-food-app && gh api repos/mdhirsch13/claude-customer-food-app/pulls/25 --jq .body > /tmp/body.md && python3 - <<'E'
p='/tmp/body.md';s=open(p).read()
s=s.replace("""- `build.sourcemap: true` in `apps/web/vite.config.ts`. Every chunk gets a `.map` next to it, with the original source text (`sourcesContent`), referenced by a `sourceMappingURL` comment. Stack traces in the browser now point at the TypeScript files.""",
"""- `build.sourcemap` in `apps/web/vite.config.ts`, **except in production builds**. Every chunk gets a `.map`, referenced by a `sourceMappingURL` com … [2086 more chars]
```

<details><summary>result</summary>

```
2
Last part of the performance pass: publish source maps. Lighthouse's best-practices audit `valid-source-maps` failed in both of Maxwell's runs, though it doesn't affect the performance score.

## What changed
https://github.com/mdhirsch13/claude-customer-food-app/pull/25
```

</details>

`memory_str_replace`

```
{
 "if_version": "d0f90978fe3d",
 "new_str": " Maxwell (2026-12-08): strip source text, and publish maps only outside production; repo goes public soon. Pushed 0b4a1bb (sourcemapExcludeSources), f3d68fb (hashed map names), 5ab966f (e2e source-maps.spec + static test), 062b41e (APP_ENV=production build => no maps; NODE_ENV can't be used, Vite sets it to production in every build). Lighthouse valid-source-maps fails on production builds by design.",
 "old_str": " Asked Maxwell whether to strip sourcesContent.",
 "path": "/channel_private/perf-pass.md"
}
```

<details><summary>result</summary>

```
Edited: replaced 47 bytes with 403 bytes. [version: 2d1bcb9b4820] (pass as if_version on your next edit of this path)
```

</details>

_Checklist:_

```
Fix source maps PR

✓ Post the three findings as PR comments
✓ Strip source text from maps (0b4a1bb)
✓ Give maps their own content hash (f3d68fb)
✓ Add tests for map output and headers (5ab966f)
✓ Publish maps only outside production, update README and PR text (062b41e)
✓ Reply under each comment with its commit
```

<details><summary>result</summary>

```
Status updated.
```

</details>

**Claude → Maxwell:**

> I pushed four fixes to [PR 25](https://github.com/mdhirsch13/claude-customer-food-app/pull/25). The three findings are posted as comments, each with a reply naming the commit that fixed it. `npm run check` passes and e2e passed 68 tests.
>
> - **Production builds publish no source maps.** Build production with `APP_ENV=production` (in PowerShell: `$env:APP_ENV='production'; npm run build`). Builds without it, like local, dev and stage, still publish maps. I couldn't use `NODE_ENV`, because Vite sets it to production for every build. As a result, Lighthouse's source-maps check will fail on the production build. The README and the PR text both say so.
> - **Maps no longer include your source text.** I confirmed in Lighthouse's code that the check only fails when a map is missing, so missing source text gives just a warning.
> - **Each map gets its own hash** in its file name, and **new tests** cover both the maps and their headers.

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
{"thread_id":"cmsg_…","resolved":true,"resolved_at":"2026-12-08T07:39:12Z","transitioned":true}
```

</details>

**Claude:** I pushed four fixes to [PR 25](https://github.com/mdhirsch13/claude-customer-food-app/pull/25). The three review findings are posted as comments, and each has a reply naming the commit that fixed it. `npm run check` passes and the end-to-end tests passed (68).

- **No source maps in production (062b41e):** build production with `APP_ENV=production`. In PowerShell that's `$env:APP_ENV='production'; npm run build`. Local, dev and stage builds leave it unset and still publish maps. I couldn't use `NODE_ENV` for this, because Vite sets it to production for every build.
- **Lighthouse on production:** its "Page has valid source maps" check will now fail on the production build. This is expected, and the README and the PR description both say so.
- **Source text removed (0b4a1bb):** the maps no longer include your code, only names and line positions. Lighthouse's own code only fails the check when a map is missing, so on other builds missing source text just shows as a warning. The main map went from 2.8 MB to 856 KB.
- **Maps get their own hash (f3d68fb):** before, moving a line could change a map without changing its file name, while that name is cached for a year. Now both the map's name and its script's name change.
- **New tests (5ab966f):** one checks that every script on Home has a working map without source text. The other checks the headers a map is served with.

The screenshot in the PR is from before these fixes, when the maps still carried the source text. The PR description says so.
