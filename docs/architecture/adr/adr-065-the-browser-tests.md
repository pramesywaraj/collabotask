# ADR-065: The Browser Tests — What Playwright Covers, and How It Runs Here and in CI

- **Status:** Accepted (2026-12-19). Settled in a grilling session before any code, as step 4b of [`handoff-after-design.md`](../../handoff/handoff-after-design.md). The plan that builds it is [`handoff-sign-in-screens.md`](../../handoff/handoff-sign-in-screens.md).
- **Date:** 2026-12-19
- **Scope:** the browser tests, from the first one on. It settles:
  - **what earns a Playwright test**, so every later branch applies one rule (§1)
  - **who tests what**: Vitest, Go and Playwright (§2)
  - **where the servers come from**, and **where the test data comes from** (§3, §4)
  - **dev server or production build**, and the console-error guard (§5)
  - **the browsers** (§6), **the CI job** (§7) and **the password examples both halves share** (§8)

  It **settles** two lines and **narrows** none: `frontend-architecture.md`'s *Later: … Playwright with Login and Register*, and the handoff's *Decide in that branch: whether the tests start the Go backend and Postgres themselves, or expect them running* (§3). It **adds a job** to the CI workflow of [`handoff-ci-workflow.md`](../../handoff/handoff-ci-workflow.md) and a third required check to the ruleset on `main` (§7).
- **Upstream edits:** none. No product behaviour changes. The shared password examples live beside the SRS, and UC-01 links to them ([ADR-064](adr-064-the-sign-in-screens-forms-password-limit-and-return-address.md) *Downstream edits*).

## Context

Until now nothing in the repository drives a browser. Vitest runs the app's logic in jsdom, a pretend browser that applies no CSS and sends no real request. The Go tests run the server alone. **Nothing proves that the pieces connect**: that the cookie the API sets reaches the app, that CORS lets it through, that the redirect lands, that the production build's CSP lets the app talk to the API. Sign-in is where all of those meet, and it is the first flow worth clicking through.

Four facts shaped the choices:

- **The cookie crosses a port.** The app is on `localhost:3000` and the API on `localhost:8080`, cross-origin as in production (ADR-061 §7). For plain-http development the API runs with `COOKIE_SECURE=false` and `COOKIE_NAME=token`, because the real `__Host-token` needs HTTPS (SRS §3.5).
- **A CSP mistake shows only in a production build.** The policy is a `<meta>` tag added by `vite/csp.ts` to builds, not to `pnpm dev` (ADR-061 §6). On the dev server everything works; in production a missing origin blocks a request, and nothing on the page says so. The scaffold's *left open* list already names one: *the `ws://` origin in the CSP is unproven.*
- **Two of ADR-019 §10's three target devices run WebKit.** An iPhone and an iPad use Safari's engine whatever browser is installed. WebKit's cookie rules are the strictest, and sign-in depends on one cookie.
- **The repository is public.** Actions minutes are free (CI handoff), and an uploaded report can be downloaded by anyone signed in to GitHub.

## Decision

### 1. What earns a Playwright test

A journey gets a Playwright test when it is **all three** of these:

1. **A journey a person actually takes**, from the first click to what they see at the end, and it is **common, or costly when it breaks**. *Costly* covers the rare ones: a session that expires mid-work, access lost while a board is open, a shared link opened while signed out. Few people meet them on a given day, and those who do lose work or get stuck.
2. **It needs the real stack to be proven**: the cookie between browser and API, CORS, the live updates over the WebSocket, the CSP, a layout at a real width. If a faked API can prove it, it belongs one level down (§2).
3. **It is one scenario**, not one per variation. *Sign in with a wrong password* is one test, not one per kind of wrong.

**What does not get one:** a rule's details and edge cases, every error wording, and pixel-level looks.

**Written the way a person sees the page.** Tests find things by role and visible name (`getByRole('button', { name: 'Sign in' })`, `getByLabel('Email')`), not by CSS classes or hidden test IDs. A test then breaks only when something a person would notice changes. An element a test cannot find this way usually cannot be found by a screen reader either, so the tests check accessibility as they go.

**Where this points later.** ADR-050's own headline promises *Everyone sees each change the moment it happens.* The most valuable journey the rule will eventually admit is two people on one board, one moving a card and the other seeing it move: Playwright can run two signed-in browsers in one test. That is the board branch's, not this one's.

### 2. Who tests what

Each rule is tested once, in the cheapest kind of test that can see it.

| Kind | What it holds |
|---|---|
| **Vitest** | `checkPasswordRules` on every case, including non-English; the 72-byte limit; each zod schema and each ADR-032 §7 wording; ADR-032's behaviour rules on the forms against a faked API (errors only on press, live after, focus on the first error, the 409 on the email field, values kept, the ticking checklist, the screen-reader wiring); the guard building `next`; the background check, including the 2.13 loop (a cached profile and a 401 must leave the form showing) |
| **Go** | The server's four rules and the 72-byte limit, against the same examples as Vitest (§8) |
| **Playwright** | The seven journeys below, and nothing finer |

**4b's seven journeys:**

1. **Register** a new account → you land signed in, on the workspace list. Proves the cookie end to end.
2. **Sign in** with an existing account → you land on `/`.
3. **A wrong password** → *Wrong email or password.*, and you stay on Login.
4. **A taken email** on Register → the message is on the email field.
5. **A signed-out link:** open `/workspaces` → sent to `/login?next=…` → sign in → back at `/workspaces`.
6. **Already signed in, opening `/login`** → sent on.
7. **Layout:** at 1440 wide the picture side shows; at 390 it does not. Only a real browser applies CSS.

If a journey fails, the cause is a connection, because the rules were proven below it.

### 3. Playwright starts the API and the app, and reuses ones already running

- **Playwright's `webServer` list starts two servers:** the API (`go run ./cmd/api` in `collabotask-backend/`) and the app. It waits for each to answer, and stops what it started. **`reuseExistingServer` is on locally and off in CI**, so a running `go run` and `pnpm dev` are used as they are, and CI always starts clean.
- **Postgres is not started by Playwright.** Locally it is your `docker compose up -d postgres`, already running for development. In CI it is a **`services: postgres` container** on the job, which GitHub starts, health-checks and deletes. Playwright is poor at starting and cleaning up containers, and both places have a better way.
- **The API's test settings** are set by the config for servers it starts: `COOKIE_SECURE=false`, `COOKIE_NAME=token`, and `AUTH_BCRYPT_COST=4`, the lowest bcrypt allows, so each registration costs a few milliseconds, not a quarter of a second. Locally the API also reads `collabotask-backend/.env`, which holds your `DB_PORT` (5433 if another Postgres holds 5432). In CI the job's `env` holds the database settings and a JWT secret.
- **Locally, a reused API keeps its own settings**, including bcrypt cost 12. Tests still pass: they are only slower.

### 4. Each test makes its own data

- **Unique `e2e-<time>-<random>@example.test` addresses**, and nothing is cleaned up. `.test` is reserved for testing, so these can never be a real person's. Every test is independent, so they can run in any order or at once.
- **A test that needs an account creates it by calling `POST /auth/register`** with Playwright's `request` helper and the `X-CSRF-Protection` header, then signs in through the page. That is fast, and it skips the form being tested elsewhere.
- **In CI** the database is empty at the start and thrown away with the machine at the end.
- **On your machine** the test accounts stay in your dev database. They never appear in anyone's workspace, and `DELETE FROM users WHERE email LIKE 'e2e-%@example.test'` clears them.
- **A separate test database** (`collabotask_e2e`, with its own API port) is not needed while no test reads data it did not create. A later branch that does can add it, and these tests would still work in it.

### 5. The dev server locally, the production build in CI, and the console-error guard

- **Locally Playwright serves `pnpm dev`**: quick, and reuse works with the server you already run. **In CI it serves `pnpm build && pnpm preview`**, the files that will ship, with the CSP. So **every PR checks the CSP, automatically**; nobody has to remember. The preview already uses port 3000, the one CORS allows (`vite.config.ts`).
- **To check the production build on your machine**, which matters when a change touches the API address, a new server the app talks to, or a library that adds scripts or styles, run **`CI=1 pnpm test:e2e`**: Playwright then builds, previews and tests as CI does. Stop your dev server first, since both use port 3000. By hand, `pnpm build && pnpm preview` and the browser's console, as frontend-architecture.md says.
- **The build in CI needs `VITE_API_URL` and `VITE_WS_URL`**, or `vite/csp.ts` fails it by design. The job sets them.
- **The console-error guard.** The browser reports a CSP block only as a console error, with nothing on the page. A fixture every test uses **fails the test on any console error or uncaught page error**. It turns a silent block into a red check, and catches React warnings we would otherwise miss.
  - **One exemption, found in the design:** the browser also logs `Failed to load resource: the server responded with a status of 401` for an HTTP error the app handles on purpose, and the signed-out background check (ADR-064 §6) and a wrong password both produce one. **The guard ignores those lines for 4xx statuses**; the test asserts what the page shows instead. A CSP violation, a script error and a React error still fail. The wording of that line differs between Chromium and WebKit, so the filter is checked in both.
- **The cost of the split:** a CSP failure may first show in CI. The `CI=1` command reproduces it.

### 6. Chromium and WebKit, in both places

Chromium covers Chrome, Edge and Android. **WebKit covers Safari and every browser on an iPhone or iPad**, and is where the sign-in cookie is most likely to break. Both run every test, locally and in CI, so nothing differs. Firefox is left out: nothing in the ADRs targets it, it behaves like Chromium for what is tested here, and adding it is one line.

**A limit:** Playwright's WebKit is close to Safari, not identical, and it does not replace ADR-019 §10's checks on real devices. Those stay by hand, for touch and dragging, which this branch does not involve.

### 7. A required `e2e` job in the CI workflow

- **A fourth job, `e2e`, beside `backend` and `frontend`, running at the same time.** It runs when **either** half changed, reusing the `changes` job's two answers, and always on a push to `main`. A change to the Go API can break sign-in as surely as one to the form. Any change inside either folder triggers it, however small: a one-line change to the axios client, the CSP plugin or a CORS setting is tiny and can break sign-in completely, so *too small to matter* is the judgement the tests replace. A PR that changes only `docs/` skips it. Skipping it for Markdown-only changes inside the two folders is a possible later refinement.
- **It is required.** The user adds `e2e` to the ruleset on `main` after the PR, as was done for `changes`. A job that is not required gets ignored once it has been red a few times. Its name is in a comment in `ci.yml`, as the other three are.
- **What the job does:** the `postgres:16-alpine` service; Go and Node from `go.mod` and `.nvmrc`; `pnpm install --frozen-lockfile`; the two browsers downloaded with their system libraries; `pnpm test:e2e`.
- **On failure, Playwright's report is uploaded** (screenshots, traces and an HTML page) as an artifact on that run, kept 7 days, and nothing is uploaded when it passes. The repository is public, so anyone signed in to GitHub can download it, and a trace holds the requests, cookie included. That is safe because everything in it is throwaway: `@example.test` accounts, test passwords, and a JWT secret used only by this job on a machine that is gone afterwards. **The rule that keeps it safe: the `e2e` job never receives a real secret.** A comment in the workflow says so.
- **A failed test is retried once in CI, never locally.** A test that passes on the retry is reported *flaky* instead of hidden, so it can be fixed without blocking a PR on a one-off.
- **The browsers are not cached.** Playwright's own guidance is that restoring the cache takes about as long as downloading, and the system libraries must be installed either way.
- **Cost:** about 2 to 3 minutes, side by side with `backend` (about 3) and `frontend` (under 1). A frontend-only PR waits about 2 minutes longer than before. The empty database is about 15 seconds of that.

### 8. The password examples both halves share

ADR-032 §10 requires the browser and the server to count the four rules exactly alike. They are two implementations (TypeScript with `\p{…}`, Go with `unicode.…`), and nothing compares them: each suite would pass against its own examples while the Unicode tables, or a later edit, drift apart.

**One file of examples, `docs/spesifications/001-password-rule-cases.json`, read by both test suites.** Each entry is a password and the result each check must give; a second list holds the 72-byte cases (72 letters pass, 73 fail, 18 emoji pass, 19 fail). The SRS defines the rules, so their examples sit beside it with its number, and UC-01 links to them. Neither half reads the other's folder: each reads the spec, as `pnpm check:tokens` reads the exported tokens. **CI's `backend` and `frontend` filters both add that path.** It belongs to this ADR because it is a testing decision, not a product one.

## Options considered

### Where the servers come from
- **Playwright starts everything, Postgres included, with `docker compose`.** One command, but slow on every run and fragile around Docker.
- **Playwright starts nothing**, and the three are started by hand or by CI steps. The config would know nothing about them, and a run would fail with a refused connection when one is forgotten.

### Test data
- **A separate test database with its own API port.** Isolation nothing needs yet, at the cost of a second port, a CORS setting and a setup step.
- **Empty the tables before each run.** On a dev database this wipes your own data. Not acceptable.

### What is served
- **The dev server everywhere.** The CSP is never tested.
- **The production build everywhere.** A build before every local run, and a collision with a dev server on port 3000.

### Browsers
- **Chromium only.** No coverage of an engine two of three target devices run.
- **All three.** Slower, and Firefox is untargeted.

### The CI job
- **Inside the `frontend` job.** A backend change that breaks sign-in would merge green, and Go would need setting up there.
- **A job that is not required.** Ignored after a few red runs.
- **Skipping Markdown-only changes now.** A second filter step, about eight lines, to save minutes on rare README PRs. Left for later.

### Where to put the shared examples
- **Inside `collabotask-backend/`**, read by the frontend. The frontend would depend on the backend's layout.
- **`docs/architecture/`**, beside the token export. The rules are a product decision in the SRS, not an architecture choice.
- **No shared file.** Drift goes unnoticed.

## Out of scope

- **Journeys that need a screen not built yet:** 2.13, the WebSocket, the board. Each is added by the branch that builds it, under §1's rule.
- **Firefox**, **a separate test database**, **skipping Markdown-only PRs**, and a **hint cookie or session endpoint** for the signed-in check (ADR-064 *Options considered*).
- **Touch, dragging and real devices**, which ADR-019 §10 keeps by hand.
- **Rate limiting.** When it is built, the tests will need the limit raised, since every test signs in from one address (ADR-064 §8).

## Downstream edits this ADR requires

- **`.github/workflows/ci.yml`:** the `e2e` job; the examples file added to the `backend` and `frontend` filters.
- **ADR index:** a line in *Frontend architecture*.
- **frontend-architecture.md:** *Tooling* gains the browser tests, and its *Later:* line goes.
- **`collabotask-frontend/README.md`:** `pnpm test:e2e`, and the one-time browser install.
- **`docs/handoff/handoff-ci-workflow.md`:** its line *Playwright joins this workflow in 4b* gets a pointer here.
- **On GitHub, the user:** add `e2e` as a required check in the ruleset on `main`.
- **`docs/build-log.md`:** an entry when the branch is built.
