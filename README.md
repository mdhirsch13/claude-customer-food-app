# Customer Food App

A mobile-first food ordering web app: browse restaurants and dishes, search and filter, pick sizes and options, build a cart, place an order and follow it until it arrives. It is a demo, so the restaurants, dishes and prices are made up, and nothing is charged.

- **Front end:** React 19 + Vite SPA (`apps/web`)
- **Back end:** Hono HTTP API on Node (`apps/server`)
- **Database:** SQLite via better-sqlite3, created and seeded automatically
- **Shared contract:** zod schemas and TypeScript types used by both sides (`packages/shared`)

The full specification, including every product decision and the reason for it, is in [`docs/SPEC.md`](docs/SPEC.md). The original designs are in [`designs/`](designs).

## What you can do

- **Browse:** Home lists categories and the restaurants open now. Restaurants list their whole menu by category, with chips that jump to a category and follow the scroll, and each dish has its sizes and options.
- **Search and filter:** suggestions as you type, recent searches, and Results with filters (rating, price, delivery time, offers) kept in the URL, so Back and shared links work.
- **Cart:** quick add from any card, or choose options on the dish page. Adding from a second restaurant asks first. The cart is priced by the server, flags anything that changed (sold out, new price, restaurant closed), and offers delivery or pickup.
- **Order:** Place order sends the cart once, safely retried with the same key, and the status page follows it step by step. Orders keeps your history, with **Order again**.
- **Fail on purpose:** Demo Mode (below) plays out slow networks and every failure the spec lists.
- **Any screen size:** designed for phones first. From 1024px a top bar adds inline search, dish grids grow to four columns, a dish opens as a modal over the menu, and the cart as a drawer.
- **Accessible:** keyboard and screen reader friendly, with reduced motion respected. axe checks every screen and dialog in the e2e suite.

## Requirements

- **Node.js 24** (24.15 or later), the version in `.nvmrc`. Check with `node -v`, or run `nvm use` if you have nvm.
  - Node 22.22.2+ and 26+ also work. Node 25 and older 22 or 24 releases don't: `npm install` stops with `EBADENGINE`.
- npm 10+, which ships with Node.

No database server, Docker or environment variables are needed.

## Run it

```bash
npm install
npm run dev
```

Then open **http://localhost:5173**. To try it on a phone on the same Wi-Fi, run `npm run dev:phone` instead and open the "Network" address that Vite prints.

`npm run dev` starts two processes together:

| Process | URL | What it does |
|---|---|---|
| `api` | http://localhost:3001 | The API. On first start it creates `apps/server/data/food.db` and fills it with seed data. |
| `web` | http://localhost:5173 | The Vite dev server, with hot reload. It forwards `/api` and `/images` to the API. |

### Production build

```bash
npm run build   # builds the web app into apps/web/dist
npm start       # one process on http://localhost:3001 serves the API and the built app
npm run preview # both steps in one
```

The server sends files under `/assets` with a one-year immutable cache (their names carry a content hash) and the app page with `no-cache`, so a new build shows up on the next load. The build also writes Brotli and gzip copies of text files, and the server sends whichever the browser accepts. Outside production, source maps are published next to each script, so errors in the browser name the TypeScript file and line. They leave out the source text itself, and browsers only fetch them while devtools are open.

Build for production with `APP_ENV=production`, which publishes no source maps (local, dev and stage builds leave it unset or set it to something else):

```bash
APP_ENV=production npm run build          # macOS, Linux, Git Bash
$env:APP_ENV='production'; npm run build  # PowerShell
```

Lighthouse's best-practices check "Page has valid source maps" fails on a production build for that reason. That is expected; it passes on any other build.

Every response carries browser security headers (a Content Security Policy that allows only this origin, `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy` and a `Permissions-Policy`), and the API refuses request bodies over 64 KB. HTTPS, and with it HSTS, is left to whatever hosts the app.

### Demo Mode

There is no kitchen, payment provider or flaky network to make things go wrong, so the app can fail on purpose. Open the Home menu (top left), then **Demo Mode**:

- **Slow network:** every response waits 1.5s or 5s, to show loading states.
- **Scenario:** one failure at a time, such as the restaurant closing, an item selling out, prices going up, the server failing to place the order, the order timing out, the restaurant cancelling, or the device going offline. Each has a note saying what you'll see. Offline and the order timeout are played out by the app itself, since a server can't fake its own unreachability.

While anything is on, a "Demo: …" pill shows at the top of every screen. Tap it to change or **Reset all**. Settings stay on this device only, and the server scenarios reach it as headers, so they never affect anyone else. To make the server ignore them, start it with `DEMO_MODE=false` (`0` or `off` work too).

### Reset the data

```bash
npm run db:reset
```

This deletes the database file's contents and reseeds it. The server also reseeds automatically when the schema or the menu data (in `apps/server/src/seed/`) changes. Either way every order is deleted too, so Orders starts empty: the database only holds demo data, and old orders would point at dishes that may no longer exist.

## Test and check

```bash
npm test              # unit and API tests (Vitest), in every workspace
npm run typecheck     # TypeScript, strict mode, every workspace
npm run lint          # ESLint
npm run format:check  # Prettier, without changing files (npm run format fixes them)
npm run check         # all four, in that order
```

To run one workspace's tests, use `npm test -w @food/server` (or `@food/web`, `@food/shared`). To watch while you work, use `npx vitest` inside that workspace folder.

End-to-end flows and accessibility scans (Playwright with axe) run against the production build, on a fresh in-memory database, at iPhone 13 size and at 1280px:

```bash
npx playwright install chromium   # once, downloads the browser
npm run e2e                       # builds the app, starts it on port 4310, runs every flow
npm run e2e -- --project=phone    # one width only (or desktop); add --ui to watch them run
```

The HTML report lands in `apps/e2e/playwright-report/`. `npm run check` doesn't include them, because they need a browser and a build. CI runs both on every pull request.

What the tests cover today:

- **`packages/shared`**: filters round-tripping through the URL, and query validation.
- **`apps/server`**: every catalog endpoint, the cart quote (prices, delivery fee, stale lines, a closed restaurant, pickup it doesn't offer, bad requests), and orders (placing at the server's price, a retried idempotency key returning the first order, refusing a changed total or a flagged cart, reading only your own orders, status moving along an injected clock), and each Demo Mode scenario (what it changes, that browsing stays as it is when only the cart is meant to fail, and that a cancelled order stays cancelled when read later without the header), called in-process with `app.request()` against an in-memory SQLite database. Each response is validated against the shared zod schema, so the API and its contract can't drift. Seed data invariants are checked too, such as one default size per sized dish. Static serving (photos, their cache header, and the production app's page fallback) is tested against temporary folders.
- **`apps/web`**: the time-of-day greeting, the earliest opening time, dish prices with sizes, options and quantity, and which required choices are missing, the cart merging lines and keeping quantities in range, the "Start a new order?" dialog focusing Keep and replacing the cart only on Start new order, the shared confirm dialog making Keep the filled primary at the same size as the other button (D12), the cart screen totalling from the server quote (and quoting again after a change, or retrying when it fails), flagging sold-out lines, changed prices and a closed restaurant, switching to pickup and disabling an option the restaurant doesn't offer, changing quantities, removing lines and keeping focus in the list, quick add using the default size and options or opening the details when a choice is needed, the cart sheet sliding away after an add unless it has focus (a failure stays until closed), the cart bar showing only on browse screens with items in the cart, arrow-key focus in the radio group, the address sheet keeping itself open while the arrow keys change the address, opening it from the side menu, the Filters dialog applying a draft only on Filter, recent searches, placing an order with the quoted total (then emptying the cart and opening its status), retrying a failed order with the same idempotency key and a changed total with a new one, the dish page showing the card's picture while it loads, the cart badge bumping only when its count changes, the desktop top bar's search (suggestions as you type, Escape and focus leaving close them, Enter opening Results or a category), the order status page (tracker with the step underway marked, cancelled and not-found states, polling only while active), the client id surviving reloads, the Orders list (in progress before past, empty and error states, and the side menu link), the Demo Mode panel (saving settings, sending them as headers, the pill, and Reset all), Demo offline failing before anything is sent, a timed-out order found again by Check again with the same key, Order again refilling the cart (asking first when the cart has items), and dialogs returning focus to the button that opened them (Testing Library, the way a user would use it).
- **`apps/e2e`** (`npm run e2e`): in a real browser at phone and desktop width, browsing to a restaurant, quick add, the cart, placing an order and finding it in Orders; changing a quantity; searching (the top bar on desktop) and opening a suggestion; Keep current cart in Start a new order?; the sold-out and offline Demo Mode scenarios; focus staying clear of the offline banner; search, menu and cart showing once per screen; and axe scans (WCAG 2.2 A and AA) of every screen and every dialog, sheet and overlay.

## Architecture

```
Browser (React SPA)                         Node (one process in production)
┌───────────────────────────────┐            ┌──────────────────────────────────────┐
│ screens (features/*)          │  /api/*    │ routes/    parse input, shape output │
│ TanStack Query: server state  │ ─────────▶ │ services/  pricing, search, orders   │
│ localStorage: cart, address,  │  JSON,     │ db/        SQL repositories          │
│   recent searches, Demo Mode  │  zod-typed │ SQLite (better-sqlite3), auto-seeded │
└───────────────────────────────┘            └──────────────────────────────────────┘
                  ▲                                         ▲
                  └────────── packages/shared (zod schemas) ┘
```

- **One contract.** Every request and response has a zod schema in `packages/shared`. The server validates input with it and the web app parses responses with it, so the two can't drift apart quietly.
- **The server owns prices.** The cart lives on the device, but the server quotes it (`POST /api/cart/quote`) and places orders at the quoted total. A changed price or a sold-out dish comes back as a problem on its cart line instead of a surprise at checkout.
- **Orders are idempotent.** Each Place order carries a key. A retry after a timeout returns the first order rather than a second one.
- **Server state vs client state.** TanStack Query caches everything that comes from the API. The cart, the chosen address, recent searches and Demo Mode settings are client state in `localStorage`, shared across tabs.
- **URLs are state.** Search queries, filters and categories live in the URL, so Back, reload and deep links all work.

SPEC §3 explains why this stack was picked, and §7 explains the state split.

## Project layout

```
apps/
  server/src/
    routes/         HTTP only: parse input, call a service, shape the response
    services/       business rules (search semantics, cart pricing, mapping rows to API shapes)
    db/             schema.sql, connection, repositories (all SQL lives here)
    http/           JSON errors, and serving photos and the built web app
    seed/           fictional catalog data and the seeding script
  web/src/
    app/            router, app shell (focus management, offline banner)
    api/            fetch client and TanStack Query hooks
    features/       one folder per screen: home, search, results, restaurant, dish, ...
    ui/             design-system primitives: Button, Chip, Dialog, Skeleton, ...
    styles/         design tokens and global CSS
    lib/            small hooks and helpers (localStorage, recent searches, addresses)
  e2e/tests/        Playwright flows and axe scans, at phone and desktop width
packages/
  shared/src/       API schemas and types, filter URL format, money formatting
docs/SPEC.md        the specification and decision log
docs/prompts/       the prompts that made the menu photos
designs/            the design PNGs
CLAUDE.md           conventions for working in this repo
.github/workflows/  CI: check, build and e2e on every pull request
```

Dependencies flow one way: `web → shared ← server`. Inside the server: `routes → services → repositories`.

## Dependencies and why

| Package | Why |
|---|---|
| `react`, `react-dom`, `react-router` | UI and URL-driven screens, so Back, deep links and filters in the URL all work |
| `@tanstack/react-query` | Server state: caching, retries, and loading and error states without hand-written effects |
| `@radix-ui/react-dialog` | Accessible dialogs and sheets: focus trap, Escape to close, scroll lock |
| `@fontsource/sen` | Self-hosted font that matches the designs, with no request to a third party |
| `zod` | One schema gives runtime validation on the server and in the web app, and static types for both |
| `hono`, `@hono/node-server` | Small, typed HTTP server that tests can call without opening a port |
| `better-sqlite3` | Fast, synchronous SQLite with prebuilt binaries for Windows, macOS and Linux |
| `tsx` | Runs the server's TypeScript directly, so there is no separate server build step |
| `concurrently` (dev) | One `npm run dev` for both processes, on every OS |
| `vite`, `vitest`, Testing Library, `jsdom` (dev) | Build tool and tests that share one configuration |
| `typescript`, `typescript-eslint`, `eslint`, `prettier` (dev) | Types, linting, formatting |
| `@playwright/test` (dev) | End-to-end flows in a real browser, at phone and desktop sizes |
| `sharp` (dev, server) | Makes the card-size copies of the menu photos (`npm run photos:copies -w @food/server`); only needed when photos change |
| `@axe-core/playwright` (dev) | Runs the axe accessibility rules inside those pages, so the audit is repeatable rather than a one-off |

## Troubleshooting

- **`npm install` fails with `EBADENGINE`, or `npm run dev` says `Cannot find module ...concurrently...`.** Your Node is too old (for example Node 18). Install Node 24 LTS (on Windows: the installer from nodejs.org, or `nvm install 24` with nvm-windows), check `node -v`, then delete `node_modules` and run `npm install` again. `.npmrc` sets `engine-strict` so an old Node now stops the install up front.
- **`npm install` fails building `better-sqlite3`.** It shouldn't need building: the package bundles Node-API binaries for Windows, macOS and Linux (x64 and arm64), which work on every Node version this repo supports, with no download or compiler. If it still tries to compile, you're on another platform (for example 32-bit Windows or FreeBSD) and need a C++ toolchain.
- **Port already in use.** Set `PORT=3002` for the API. If you change it in development, also set `API_URL=http://localhost:3002` for the web server.
- **Menu photos.** The app serves bundled WebPs, plus card-size copies of the dish and restaurant photos, from `apps/server/public/images/`. To replace one, save a WebP over `dishes/<restaurant-id>/<slug>.webp` (1200×1200, in that restaurant's style; a test checks every dish on every menu has one), `restaurants/<id>.webp` (1600×900) or `categories/<id>.webp` (512×512); the slugs and ids are in the seed data in `apps/server/src/seed/`. Then run `npm run photos:copies -w @food/server` to remake the smaller copies that cards use (`<name>.600w.webp` for dishes, `<name>.800w.webp` for restaurants); `npm run check` fails until you do. The API adds a version taken from each photo's content to its URL (`?v=…`), so a replaced photo shows up on the next page load, and browsers keep versioned photos for a year. Missing photos fall back to illustrations. [Image credits](apps/server/public/images/CREDITS.md) identify the generators.

## Status

| Milestone | Scope | State |
|---|---|---|
| M1 | Design review, architecture, `docs/SPEC.md` | Done |
| M2 | Catalog API, database and seed, browsing screens (Home, Search, Results, Filters, Categories, Restaurant, Dish), loading, empty and error states | Done, in five PRs |
| M3 | Cart, quick add, second-restaurant prompt, cart and checkout screen | Done, in four PRs |
| M4 | Placing orders, Demo Mode failure scenarios, order status and history | Done: orders API, Place order, the status page, order history, Demo Mode with every §8.1 scenario, and Order again |
| M5 | Motion, desktop layout and top bar (D11), equal "Start a new order?" buttons (D12), an animated in-progress step on the order tracker (D13), accessibility audit, Playwright end-to-end flows | Done, in five PRs: equal confirm buttons (D12), the animated tracker step (D13), motion (dish cards expand into the dish page, dialogs ease out, the cart badge bumps, reduced motion fades), the desktop top bar (D11), Playwright flows with an axe audit of every screen and dialog, CI, and this README |
| Performance | Caching and compression, first paint on phones, route splitting, a smooth first dish open, source maps (SPEC §1, Performance pass) | Done, in five PRs (#21 to #25) |
| Photos | AI-generated photos (D14), each restaurant's dishes in its own style (D15), unique dish names and allergens (D16) | Done |
| Review follow-ups | Fixes and SPEC updates from a whole-codebase review: domain errors in services, security headers, choice labels, the ⋯ menu, the cart sheet's exit, the desktop dish modal and cart drawer | Done, in seven PRs (#27 to #31, #33, #34) |

D14 closes the photo decision (D10). From 1024px, a dish opened in the app shows as a modal over the screen it came from, and the cart as a drawer from the right (SPEC §10); a deep link, a reload or a phone opens them as pages.

## How it was built

Built with Claude Code, one milestone at a time, with a review stop after each. [`CLAUDE.md`](CLAUDE.md) holds the conventions it followed.

- **Spec first.** M1 wrote `docs/SPEC.md`: a review of the designs, the architecture, and every open question as a numbered decision (D1 to D9). Later decisions (D10 onward) and changes were added as dated rows in its decision log, never edited in silently.
- **Small pull requests.** Each milestone was split into PRs of a few small commits, each with screenshots or GIFs of what changed.
- **Photo pipeline.** The menu photos are AI-generated (D14, D15 and D19). The prompts that made them are in [`docs/prompts/`](docs/prompts/README.md), in the order they were run, and [image credits](apps/server/public/images/CREDITS.md) name the generator of each file.
- **Independent review.** A separate Claude session reviewed each PR against the spec, without seeing how it was written. It pushed one commit per finding and replied under each comment, and the PR description lists those fixes.
- **Transcripts.** Every working session, the build thread and each review thread, is in [`docs/transcripts/`](docs/transcripts/README.md), with the kickoff message and notes on what was trimmed or redacted.
