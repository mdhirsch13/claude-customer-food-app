# CLAUDE.md

Notes for Claude Code (and anyone else) working in this repo. The product and architecture are in [`docs/SPEC.md`](docs/SPEC.md); how to run things is in the [README](README.md).

## Commands

- `npm install`, then `npm run dev` (API on 3001, web on 5173). Node `^22.22.2 || ^24.15.0 || >=26`; `.npmrc` has `engine-strict=true`.
- `npm run check` runs typecheck, lint, Prettier and every unit test. Run it before each commit.
- `npm run e2e` builds the app, serves it on 4310 with an in-memory database, and runs Playwright with axe at iPhone 13 and 1280px sizes. In a cloud container, set `PLAYWRIGHT_CHROMIUM_PATH` to the installed Chromium.
- `npm run db:reset` rebuilds the SQLite database from the seed. The server also reseeds by itself when the schema or the seed data changes, which clears orders.
- `npm run photos:copies -w @food/server` remakes the card-size photo copies after any photo changes; `npm run check` fails until you do.

## Layout and rules

- `packages/shared` holds the zod schemas and types for every request and response. `apps/web` and `apps/server` depend on it, never on each other.
- Server layers: `routes → services → db`. Routes do HTTP only. Services hold the rules, throw `ServiceError` with a code, and never import `http/` or `hono` (ESLint enforces it). `http/errors.ts` maps codes to statuses. Repositories hold SQL and nothing else.
- Money is integer cents. Prices and totals always come from the server; the cart's snapshot is only for instant rendering.
- Web: TanStack Query for server state, `useCart()` over a versioned localStorage store for the cart, CSS Modules with tokens in `styles/tokens.css`, Radix only for dialogs. Motion is View Transitions plus CSS keyframes, with the `--motion` token set to 0 under reduced motion. No animation library.
- Never fade in everything on a screen's first frame: a fully transparent first frame gives Lighthouse no First Contentful Paint.
- In Playwright, match API routes on `pathname.startsWith('/api/')`. A `'**/api/**'` glob also matches Vite's `/src/api/` modules.
- Every new dependency needs a reason in the README's "Dependencies and why" table.

## The SPEC

- `docs/SPEC.md` is the source of truth. When code and SPEC differ, decide which is better and update the SPEC to say so.
- Product decisions go in the decision log as new dated rows (D1, D2, ...). Gaps the designs leave open go in "Decided defaults". Add rows; never edit an old decision silently, mark it superseded instead.
- The design PNGs are in `designs/`. The Figma file can't be read by automated tools, so use the PNGs.

## Photos

- Every dish on every menu has its own photo at `apps/server/public/images/dishes/<restaurant>/<slug>.webp`, in that restaurant's style (D15). A seed test checks it.
- Photo rules: no side drinks, plain unseeded buns unless the description names seeds, and every named ingredient visible (D19).
- The prompts that made the photos are in [`docs/prompts/`](docs/prompts/README.md), and the generators are credited in `apps/server/public/images/CREDITS.md`.

## Pull requests

- One feature branch per change, off `main`. Open one PR at a time, made of small commits (one step or fix each), each one non-breaking.
- Every PR with a visible change includes screenshots or GIFs. They live on the orphan branch `pr-media` and are linked from the PR body.
- Each PR gets an independent review. Every fix for a review comment gets a reply under that comment naming the fixing commit.
- Commit with your GitHub noreply address (GitHub → Settings → Emails → "Keep my email addresses private"), never a personal email, because the repo is public. Claude Code commits as `Claude <noreply@anthropic.com>`.
