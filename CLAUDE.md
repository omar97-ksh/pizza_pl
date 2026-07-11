# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- **Install deps**: `npm install`.
- **Install browsers** (first-time / CI, required before tests can run): `npx playwright install`.
- **Run the app**: `npm run start` — runs `tsx api/server.ts` directly (no build step); serves API + UI at http://localhost:3000.
- **Type-check** (no script defined; run directly): `npx tsc --noEmit` — there is no root `tsconfig.json`, so it uses compiler defaults.
- **Run all tests**: `npx playwright test` — auto-starts the app via the `webServer` config, so you do NOT need a server running first. Runs on Chromium, Firefox, and WebKit.
- **Single file / test / project**: `npx playwright test tests/ui/menu.spec.ts`, `npx playwright test -g "TC:24"`, `npx playwright test --project=chromium`.
- **Debug / view results**: `npx playwright test --headed --project=chromium`, `npx playwright show-report` (reporter is `html`).

Note: the README mentions `npm run dev` and `npm run build` — these scripts do **not** exist. Only `start` is defined.

## Architecture

A single Express server (`api/server.ts`) serves both the REST API and the static frontend from `ui/`. There is no bundler, framework, or database — the frontend is vanilla JS talking to the API on the same origin.

- **`model/Model.ts`** — the shared type source of truth: `menu_entry` and `order`. Order `status` is a union: `'RECEIVED' | 'DELIVERING' | 'DELIVERED' | 'CANCELED'`.
- **`api/database.ts`** — the "database" is in-memory arrays (`dailyMenu`, `orders`) plus helpers (`findOrderById`, `addOrder`, `updateOrderById`, `generateOrderId`). **State resets on every server restart**, seeded with orders `order-001` (RECEIVED), `order-002` (DELIVERING), `order-003` (DELIVERED). Tests rely on these seeds.
- **`api/server.ts`** — all routes and all validation live here. Endpoints: `GET /api/daily-menu`, `GET /api/orders/:id`, `POST /api/orders`, `PUT /api/orders/:id`. PUT treats every field as optional (partial update).
- **`ui/`** — `index.html` + `script.js` + assets. `script.js` exposes some functions on `window` (e.g. `updateQuantity`, `removeFromCart`, `updateOrderStatus`) because the DOM uses inline `onclick` handlers. Missing pizza images fall back to an inline base64 SVG placeholder via an `<img onerror>` handler.

### Key contract gotcha

The customer-name field is `sender` in the API and the data model, **not** `name` (the README examples showing `"name"` in order bodies are wrong). The UI's cart maps to `{ sender, contents: [{ name, quantity }] }`. Every response is wrapped as `{ success, data, message }` (or `{ success: false, error, message }` on failure) — clients and tests check `success` and read `data`.

## TypeScript standards

Derived from the existing `.ts` files — match these when adding or editing TypeScript:

- **Formatting**: 4-space indentation, single quotes, semicolon-terminated statements.
- **Modules**: ES module `import` / `export` syntax (tsx runs it directly even though `package.json` is `"type": "commonjs"` — do not switch to `require`).
- **Types**: define shared shapes as `type` aliases in `model/Model.ts`, lowercase-named (`order`, `menu_entry`), with fields separated by commas. Prefer the standard utility types already in use — `Partial<order>`, `Omit<order, 'id'>` — over hand-written variants.
- **Literals**: narrow string literals with `as const` (e.g. `status: 'RECEIVED' as const`) rather than widening to `string`.
- **Functions**: helpers are exported `const` arrow functions with explicit return types (e.g. `export const findOrderById = (id: string): order | undefined => {...}`). Express handlers are inline arrow callbacks wrapped in `try/catch`, using early returns for validation failures.
- **No `any`, no non-null assertions** — nothing in the codebase uses them; keep it that way. Model absent values with `| undefined` / `| null` (as `findOrderById` and `updateOrderById` do) and handle both branches.

## Code guidelines

- Types come from `model/Model.ts` — import `menu_entry` / `order` from there rather than redeclaring shapes. Type names are lowercase (`order`, `menu_entry`) by existing convention.
- All request validation lives inline in the route handlers in `api/server.ts`; follow the existing pattern (validate → early-return a `{ success: false, error, message }` with the right status code). Valid statuses are gated against the `['RECEIVED','DELIVERING','DELIVERED','CANCELED']` list; POST forces new orders to `RECEIVED`.
- Always return the `{ success, data, message }` envelope for success and `{ success, error, message }` for failure — the UI and tests depend on it.
- `sender` is trimmed server-side; a blank/whitespace-only `sender` is rejected.

## Testing

Tests live in `tests/` and are Playwright specs (`*.spec.ts`). `TEST_PLAN.md` is the authoritative spec: **52 plain-language test cases (TC:01–TC:52)**. Consult it before writing tests — each new test should map to a TC and carry its `TC:NN` prefix in the test name. Groups:

- **API (TC:01–TC:22)** — `daily-menu` (5 pizzas, each with name/description/image, expected names), `GET` order by id (found `order-001` / not-found), `POST` create + full validation matrix (missing/blank sender, missing/empty contents, bad item name, zero/negative quantity), and `PUT` partial updates + their validation (invalid status, empty contents, bad item, non-existent id, blank sender).
- **UI (TC:23–TC:48)** — menu rendering, cart add/remove/quantity, Place Order enable/disable rules (needs both a name and ≥1 item), place-order success/error flow, order lookup (incl. Enter key, empty field, not-found), status-badge styling, status-transition buttons (RECEIVED→DELIVERING/CANCELED, DELIVERING→DELIVERED, terminal states show no buttons), and theme toggle with localStorage persistence.
- **Cross-browser / general (TC:49–TC:52)** — TC:49 (all 3 browsers) and TC:51 (mobile) are handled via `playwright.config.ts` projects, not separate specs; TC:50 (auto-dismiss notifications after ~3s) and TC:52 (XSS-safety of the name field) are optional/security cases.

Currently only `tests/ui/menu.spec.ts` (TC:23–TC:25) is implemented. When adding specs, follow the layout `TEST_PLAN.md` prescribes and put each TC in its designated file:

| File | TCs |
| --- | --- |
| `tests/api/daily-menu.spec.ts` | TC:01–03 |
| `tests/api/orders-get.spec.ts` | TC:04–05 |
| `tests/api/orders-create.spec.ts` | TC:06–13 |
| `tests/api/orders-update.spec.ts` | TC:14–22 |
| `tests/ui/menu.spec.ts` | TC:23–25 |
| `tests/ui/cart.spec.ts` | TC:26–29 |
| `tests/ui/place-order-button.spec.ts` | TC:30–33 |
| `tests/ui/place-order-flow.spec.ts` | TC:34–36 |
| `tests/ui/order-lookup.spec.ts` | TC:37–41 |
| `tests/ui/status-transitions.spec.ts` | TC:42–45 |
| `tests/ui/theme.spec.ts` | TC:46–48 |
| `tests/general/misc.spec.ts` | TC:50, TC:52 |

Guidance from the plan:
- **`api/` vs `ui/` split** — API specs hit the endpoints directly via Playwright's `request` fixture (fast, no browser); UI specs drive the browser. Keep them separate so they can run independently.
- **Shared code** goes in `tests/fixtures/` — `helpers.ts` for reusable actions (e.g. `createOrder()`, `lookupOrder()`) and `selectors.ts` for centralized element selectors / test data — to avoid repeating order-creation and selector strings across specs.
- One file per functional area; keep each spec small and matched to its TC group.

Conventions from the existing spec: wait for async-rendered content before asserting (the menu loads from the API — e.g. `await expect(page.locator('#menu-container .menu-item')).toHaveCount(5)` in `beforeEach`).
