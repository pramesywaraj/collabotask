# CollaboTask Frontend Architecture

> **Scope:** the React + Vite SPA (`collabotask-frontend/`). The public zone (landing only) is a separate Astro (SSG) site. This document covers the app zone only.

## Guiding principle

> **The hard problems in a real-time Kanban app are WebSocket state, optimistic drag-and-drop, and concurrent-user reconciliation. None of these are solved by rendering strategy.** Every architectural decision below exists to solve one of those three problems cleanly.

The server is always the source of truth. Clients are optimistic and reconcile via the authoritative WS broadcast.

---

## Zone split

| Zone | Technology | Responsibility |
|---|---|---|
| Public | **Astro** (SSG) | Landing only — SEO-indexed, no auth, no API calls |
| App | React + Vite SPA | Login, register + the Kanban app — auth-gated, real-time |

No authenticated SSR in Phase 1 — the httpOnly `__Host-token` cookie is host-only and cannot be forwarded from any server (`collabotask.com` or otherwise) to the Go API at `api.collabotask.com` (ADR-008). Both zones are effectively CSR-only for auth. The app zone is CSR by design; the public zone is static by design.

---

## Stack

| Concern | Decision | Why |
|---|---|---|
| Build tool | Vite | Native ESM HMR (~50ms), no server-side compilation in dev, strict CSP possible (no inline scripts) |
| Framework | React 19 | shadcn's current components are written for it ([ADR-061](adr/adr-061-the-app-zone-scaffold.md) §2) |
| Router | React Router v8, **data mode** (`createBrowserRouter`) | Nested routes, `loader` for prefetch. Not framework mode, which writes inline scripts that break the strict CSP ([ADR-061](adr/adr-061-the-app-zone-scaffold.md) §1) |
| Server state | TanStack Query | REST cache; WS events patch it directly; no refetch flash |
| WS + UI state | Zustand | Push-only presence (no REST equivalent); WS connection lifecycle; ephemeral UI |
| HTTP client | axios | Interceptors for CSRF header + global 401 handling; upload progress for Phase 2 |
| UI components | shadcn/ui (Radix) + Tailwind v4 | Radix primitives (accessible), you own the code, no lock-in. Tailwind v4 is CSS-first, the format ADR-017 §9 is written in |
| Drag-and-drop | dnd-kit | — |

---

## Folder structure

Settled in [ADR-063](adr/adr-063-the-app-zone-folder-structure.md) (2026-12-17). Four layers, and imports only go down: `app/` → `pages/` → `features/` → shared code (`components/`, `hooks/`, `lib/`). **Features never import each other**; a page puts two together. File and folder names are kebab-case, exports are named, import paths start with `@/` (or `./` for a file in the same folder) and carry no extension. ESLint and `pnpm check` enforce all of it.

```
src/
  main.tsx               ← entry; sets data-density before the first render
  app/
    router.tsx           ← createBrowserRouter: the route tree, each route `lazy` (data mode, ADR-061 §1)
    guard.tsx            ← layout: the sign-in check, the WS connect, the session-ended screen
    shell.tsx            ← layout: the sidebar + <Outlet/>
    index-redirect.tsx   ← / → the remembered workspace
  pages/                 ← page files only, each exporting Component (and loader); grouped by the feature that owns most of it
    auth/                ← login.tsx, register.tsx
    workspace/           ← workspace-list.tsx (2.3), workspace-boards.tsx (2.4)
    board/               ← board.tsx
    card/                ← card-detail.tsx
    errors/              ← not-found.tsx
    dev/                 ← component-gallery.tsx
  features/              ← each created with its first file; a file becomes a folder past ~150 lines
    auth/                ← signing in and out: api.ts (login, register, logout), schemas.ts, password-rules.ts, sign-in-error.ts, hooks/, components/ (the split layout, the forms, the password checklist)
    workspace/           ← api.ts, types.ts, hooks/ (useWorkspaces…), components/ (WorkspaceTile, MemberList, InviteForm)
    board/               ← everything on the board's surface: columns, card tiles, dragging (useMoveCard), use-board-events.ts
    card/                ← the card's detail: api.ts, hooks/ (useCard), components/ (CardDetail, CardForm)
  components/
    ui/                  ← shadcn's parts only (its CLI writes here)
    common/              ← ours: icon-button, logo, board-mark, tabular-number, icons.ts
    forms/               ← ours: form-message (more folders by purpose as they arrive)
  hooks/                 ← use-current-user.ts, use-media-query.ts
  lib/
    api.ts               ← axios instance (base URL, credentials, CSRF interceptor, 401 → session-ended flag)
    query-client.ts      ← TanStack Query client (stale times, retry config)
    session.ts           ← User, fetchProfile, profileQuery: the signed-in user, app-wide
    ws-store.ts          ← Zustand: WS connection + rooms + presence + subscribe(); features apply their own frames
    ui-store.ts          ← Zustand: modals, drag state, toasts
    identity-hues.ts     ← the eight hues × five tones × two themes (ADR-052, ADR-053)
  styles/
    tokens.css           ← ADR-017 §9 and its extensions: :root, .dark, [data-density="coarse"] (ADR-061 §3, §5)
```

---

## Tooling

Settled in [ADR-061](adr/adr-061-the-app-zone-scaffold.md) (2026-12-11), before the scaffold.

- **Node 24 LTS and pnpm**, pinned in `.nvmrc`, `engines` and `packageManager`.
- **Poppins from Fontsource**: `@fontsource/poppins` 400, 500 and 600, bundled by Vite and served from our own origin (ADR-017 §6). No build of Poppins carries `tnum`.
- **Tests:** Vitest, Testing Library and jsdom. **Lint and format:** ESLint (`typescript-eslint`, `react-hooks`, `jsx-a11y`) and Prettier.
- **`pnpm check`** runs the types, the lint, the token check and the tests. **`pnpm check:tokens`** reads `docs/architecture/tokens/collabotask-tokens.json` and confirms that every theme and density token has its CSS variable, or its entry in `identity-hues.ts`, with the same value in Light, Dark, Fine and Coarse. Its short list of deliberate differences (for example `--accent: transparent`, ADR-051 §8) names the ADR for each one.
- **The token values are written by hand** in `styles/tokens.css`: the file's exact hex, each with the Tailwind step it equals in a comment (`--border: #E7E5E4; /* stone-200 */`). Only values that change with the theme or the density are variables (ADR-051 §8 rule 3).
- **A gallery at `/dev/components`**, in development only (`import.meta.env.DEV`): every restyled part, every variant and state, with switches for Light / Dark and Fine / Coarse, to compare with the Penpot file's *Components* page, in the same order. Hover, pressed and focus are forced with a `data-force` attribute (`hover` / `active` / `focus`), which three variant overrides in `index.css` honour; nothing else sets it. A normal build leaves it out. `pnpm build:gallery` (`VITE_GALLERY=true`) keeps it, to check the toasts, dialogs and menus under the CSP; that build is never deployed.
- **Development is cross-origin, as production is.** Vite runs on port 3000 (`strictPort`), the backend's default dev origin. `.env.example` holds `VITE_API_URL=http://localhost:8080/api/v1` and `VITE_WS_URL=ws://localhost:8080/ws` (the WebSocket is outside `/api/v1`, `router.go`). The backend runs with `COOKIE_SECURE=false` and `COOKIE_NAME=token`. No Vite proxy.
- **Forms are react-hook-form + zod, for every form** ([ADR-064](adr/adr-064-the-sign-in-screens-forms-password-limit-and-return-address.md) §1). `mode: "onSubmit"` with `reValidateMode: "onChange"`, unless a form's own rules say otherwise. Each form's schema and its wordings are in `features/<name>/schemas.ts`. `components/ui/field.tsx` is shadcn's Field, written by hand and trimmed: it does not link an error to its input, so each form passes the `id` and `aria-describedby` itself. The form message is `components/forms/form-message.tsx`, and `lib/clear-form-message.ts` clears it when a field changes, only while one shows.
- **Browser tests are Playwright's**, in `e2e/`, run with `pnpm test:e2e` in Chromium and WebKit, and not part of `pnpm check` ([ADR-065](adr/adr-065-the-browser-tests.md)). §1 there says what earns one: a journey a person takes, that needs the real stack, one scenario each. Playwright starts the API and the app, or reuses running ones locally; Postgres must already be up. Every test fails on a console error, except the browser's own line for a 4xx.
- **CI** is `.github/workflows/ci.yml`: `changes`, `backend`, `frontend` (`pnpm check`) and `e2e` (the browser tests on the production build).

## Density, digits and the CSP

- **Density is an attribute** ([ADR-061](adr/adr-061-the-app-zone-scaffold.md) §5). The Fine values are in `:root`; the Coarse values under `:root[data-density="coarse"]`. `main.tsx` sets the attribute from `matchMedia('(pointer: coarse)')` before the first render and follows its `change` event. The gallery's switch sets it by hand. Dark is `.dark` on `<html>`; no theme switch ships in Phase 1 (ADR-017 §7), and the app starts in Light + Fine.
- **`TabularNumber`** ([ADR-061](adr/adr-061-the-app-zone-scaffold.md) §4) renders each digit in its own 8px box, centred, so a number keeps its width as it changes. It is used for the column header's count and the card composer's character count only. `tabular-nums` is not used: Poppins has no tabular figures.
- **The CSP** ([ADR-061](adr/adr-061-the-app-zone-scaffold.md) §6) is a `<meta>` tag a small Vite plugin adds to the production build only: `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'` plus the origins of `VITE_API_URL` and `VITE_WS_URL`, `base-uri 'self'; form-action 'self'`. The plugin is `vite/csp.ts`; a build fails, naming the variable, if either is missing or not an absolute URL. Styles allow inline because Sonner and Radix's scroll lock inject `<style>` tags; scripts never do. `dangerouslySetInnerHTML` is an ESLint error that needs a written reason to switch off. Check a change with `CI=1 pnpm test:e2e`, which runs the browser tests on the production build as the `e2e` job does, or by hand with `pnpm build && pnpm preview` and the console. At deployment the same policy becomes a response header.

---

## The logo and the brand files

[ADR-049](adr/adr-049-the-logo.md) settles the logo. The source files are in `brand/` at the repository's root.

- **`components/common/logo.tsx`** draws the mark as an **inline SVG**, not an `<img>`, so its fills can read `--logo-still` and `--logo-moving` and follow Dark. The mark is `aria-hidden`. **The name is real text**, Poppins 600 in `--logo-name`, so a screen reader reads *CollaboTask*. It takes a `size`:
  - **32 with a 20px name**: 2.3's app bar, and above the Sign in and Register forms
  - **28 with a 17.5px name, at both densities**: the sidebar's top row, where it sits beside the toggle
  - the gap is 8 in both (`gap-2`, the design file's `spacing.icon-gap`)
  - below 24 the component draws the straight version, and it never goes below 16 (ADR-049 §2, §5)
- **The browser and phone icons** are copied from `brand/` into **`public/`** in both the Vite app and the Astro landing, and linked in each `<head>`:
  ```html
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="manifest" href="/manifest.webmanifest">
  ```
  The manifest lists `icon-192.png` and `icon-512.png` (`"purpose": "any"`), and `icon-512.png` again with `"purpose": "maskable"`.
- **`components/common/board-mark.tsx`** ([ADR-053](adr/adr-053-the-board-in-its-colour.md) §2) is the logo's straight mark, three `<rect>`s, in a board's `.mark` tone. It takes a hue and a size: 16 in the sidebar's rows and on 2.3's workspace tiles, 20 in the board's bar and on board tiles. It is `aria-hidden`. It replaces the sidebar's square, the tile's rail and the strip under the bar.
- **The state drawings** ([ADR-055](adr/adr-055-the-state-drawings-and-their-shape.md)) are nine React components made from `brand/illustrations/states/*.svg` once `shapes.py --write` has added each one's shape. Each is an inline SVG, 288 × 192, with two paths: the shape in `var(--illustration-shape)`, then the drawing in `var(--illustration-drawing)` with `fill-rule="evenodd"`. `aria-hidden`, because the title under it says the same. They are not `<img>`s, because both colours follow the theme. The sign-in drawings stay `<img>`s, light in both themes (ADR-050).
- **`logo.svg`, `logo-dark.svg` and `logo-mono.svg`** have the name outlined, so they need no font. They are for places outside the app: the README, emails, a link preview. The app itself uses `logo.tsx`.

## The sign-in screens: a split from 1024 up

[ADR-050](adr/adr-050-login-and-register-split-screen.md) splits Login and Register, as [ADR-051](adr/adr-051-design-review-outcome.md) §1 and [ADR-053](adr/adr-053-the-board-in-its-colour.md) §4 changed it.

- **`pages/auth/login.tsx` and `pages/auth/register.tsx` render one shared layout**, `features/auth/components/auth-layout.tsx`. Its fixed sizes are Tailwind values, not variables (ADR-051 §8 rule 3).
  - From `lg` (1024) up it is a grid, `lg:grid-cols-[560px_1fr]`, and **both sides start 136 from the top** (`lg:pt-[136px]`), not centred vertically.
  - The first column holds the form, at most 400 wide and centred across the column, under the logo and a 28/36 heading at 600. The second is an `<aside>` filled `var(--scene-side)`. It comes after the form in the page's order, so the keyboard and a screen reader reach the form first.
  - The `<aside>` is `hidden lg:block`, so below `lg` the screen is the form alone, centred both ways.
- **The `<aside>` holds one block**, centred across the side, at most 720px (`max-w-[720px]`) wide, with 24px (`p-6`) inside its edges:
  - the headline, a `<p>` at 20/28, weight 600, in `var(--scene-heading)`. It is not a heading: the page's heading stays the form's.
  - the line, 8px below, a `<p>` at 16/24 in `var(--scene-text)`
  - the drawing, 24px below
- **`--scene-side`, `--scene-heading` and `--scene-text` hold the same values in `:root` and `.dark`**, because the side stays light in Dark.
- **The drawing is an `<img>`**: `<img src="/illustrations/login.svg" alt="" width="1536" height="1024" loading="lazy" class="h-auto w-full">`, with `register.svg` on Register.
  - Its plum is inside the file, because it never follows the theme.
  - `alt=""` hides it from screen readers.
  - `loading="lazy"` stops a phone, where the side is hidden, from downloading it.
- **The files** are copied from `brand/illustrations/` into the Vite app's `public/illustrations/` at the scaffold. `brand/illustrations/source/` holds the user's originals and is not shipped.

---

## Route tree

```
pages/auth/login.tsx                  → /login
pages/auth/register.tsx               → /register
app/guard.tsx                         ← layout: auth check + WS connect
  app/index-redirect.tsx              → /  — redirects to the remembered workspace, else /workspaces
  pages/workspace/workspace-list.tsx  → /workspaces  (2.3 — no sidebar)
  app/shell.tsx                       ← layout: the sidebar + <Outlet/>; remembers this workspace
    pages/workspace/workspace-boards.tsx  → /workspaces/:wsId  (2.4)
    pages/board/board.tsx             → /workspaces/:wsId/boards/:boardId
      pages/card/card-detail.tsx      → …/cards/:cardId — card detail modal over board
pages/errors/not-found.tsx            → *  (the 404, signed in or not — ADR-057 §9)
pages/dev/component-gallery.tsx       → /dev/components  (the gallery; development only, left out of a normal build — ADR-061; kept by `pnpm build:gallery`)
```

**The route tree is wired in data mode** ([ADR-061](adr/adr-061-the-app-zone-scaffold.md) §1). The files above are where each route's module lives (ADR-063 §2), not a convention a tool reads: `app/router.tsx` builds the tree with `createBrowserRouter`, each route `lazy`, and the guard's data function is `loader`. `useParams` and `useLoaderData` are typed by hand.

**Two screens replace silent redirects** ([ADR-057](adr/adr-057-the-other-ux-fixes.md) §9). An address the app doesn't have renders `not-found.tsx`, the catch-all, outside the guard, so a typo before sign-in doesn't send you to *Sign in* first; its *Go to your workspaces* does that if needed. A workspace whose detail is refused (403 or 404) renders *This workspace can’t be opened.* as the workspace layout route's error element, in 2.3's frame with no sidebar, instead of redirecting. Both use the state stack and ADR-055's drawings. **2.4's tab is in the URL**: `?view=archived` selects *Archived*, so 2.12's *See archived boards* can link to it (ADR-057 §8).

**The sidebar's layout route** (`app/shell.tsx`, [ADR-034](adr/adr-034-side-menu.md)) wraps 2.4 and the board, so the sidebar stays mounted as you move between them. When it opens, it writes the remembered workspace to `localStorage`, keyed by user id. 2.3 is `pages/workspace/workspace-list.tsx`, so it sits outside that layout and has no sidebar.

**The entry route** (`app/index-redirect.tsx`, `/`) reads the remembered workspace and redirects there, or to `/workspaces` if there is none. Sign-in lands on `/`, unless it carries a `next` path, from the guard or from 2.13 (*axios instance*, below). `/workspaces` itself never redirects, so *All workspaces* always reaches 2.3. If the remembered workspace's detail is refused (403 or 404), the value is cleared and the app goes to `/workspaces`. After `removed_from_workspace` it is cleared too, if it names that workspace.

The guard layout route (`app/guard.tsx`):
1. Runs its `loader` on every navigation into the authenticated subtree.
2. Calls `queryClient.ensureQueryData(['profile'])` — cache hit is instant; network only on a miss (`profileQuery` has `staleTime: Infinity`: no profile edit in Phase 1, and sign-in and logout clear the cache).
3. On 401 → `throw redirect('/login?next=<path + query>')`, URL-encoded, or plain `/login` when the path is `/` (same-origin; login lives in the app zone). So a link opened while signed out comes back after sign-in ([ADR-064](adr/adr-064-the-sign-in-screens-forms-password-limit-and-return-address.md) §5).
4. On success → connects the WS via `wsStore.connect()`.

Card detail (`$cardId`) is a **URL-based modal**: the board renders underneath, the card opens as a drawer on top. Browser back closes it. Card data comes from the `['kanban', boardId]` cache — no extra fetch.

---

## State ownership

```
TanStack Query cache              Zustand
────────────────────────          ─────────────────────────────
['profile']                       wsStore.socket
['workspaces']                    wsStore.status (idle|connecting|connected|…)
['workspace', wsId]               wsStore.joinedRooms: Set<boardId>
['boards', wsId]                  wsStore.presence: Map<boardId, User[]>
['board', boardId]                uiStore.openCardId
['kanban', boardId]  ←── patched  uiStore.dragging { cardId, sourceColumnId }
['board-members', boardId]        uiStore.toasts
['invitees', boardId]             uiStore.sidebarOpen  ← persisted (localStorage)
                                  uiStore.sessionEnded ← set by the 401 handler (2.13)
```

**`['boards', wsId]` has two readers.** 2.4's Active grid shows all of it. The sidebar shows only the boards whose `access_status` is `JOINED`, filtered in a selector, so the request is made once ([ADR-034](adr/adr-034-side-menu.md) §8). It is refetched after you join, leave, create, archive or unarchive a board, and patched when the open board's `BOARD_UPDATED`, `BOARD_ARCHIVED` or `ACCESS_REVOKED` arrives.

**Two per-device values live in browser storage, not in either column:** the last workspace (`localStorage`, keyed by user id) and `uiStore.sidebarOpen`, which only applies from 1024 up. Both are conveniences ([ADR-034](adr/adr-034-side-menu.md) §3, §6). Read them inside `try`/`catch`, and fall back to the defaults when they're missing: the sidebar open, and 2.3.

**Rule:** if it has a REST endpoint you can `GET` → TanStack Query. If it arrives only via WS push with no REST equivalent → Zustand.

WS events that touch data with a REST equivalent (board members, kanban) patch the TanStack Query cache directly — they do not move the data to Zustand.

---

## axios instance (`lib/api.ts`)

```ts
const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,                   // sends httpOnly cookie on every request
  timeout: 10000,                          // ADR-018: a request that hangs becomes a failure, not a frozen Busy
})

// CSRF header on all mutations — required by SRS §3.5; missing it → 403
client.interceptors.request.use(config => {
  if (!['get', 'head', 'options'].includes(config.method ?? '')) {
    config.headers['X-CSRF-Protection'] = '1'
  }
  return config
})

// Global 401 handler — mid-session expiry only.
// Profile calls are excluded: the guard's loader owns first-load 401s
// so they go through React Router's redirect, not a hard navigation.
// /auth/ calls are excluded too: a wrong password is a 401, and Login shows it itself.
// It does not navigate: it raises a flag, and the authenticated layout shows 2.13 (ADR-038 §13).
client.interceptors.response.use(
  res => res,
  err => {
    const url = err.config?.url ?? ''
    const handledElsewhere = url.startsWith('/auth/') || url.includes('/user/profile')
    if (err.response?.status === 401 && !handledElsewhere) {
      useUiStore.getState().setSessionEnded(true)
    }
    return Promise.reject(err)
  }
)
```

**Session expired, 2.13 ([ADR-038](adr/adr-038-board-states-group-d.md) §13).** Replaced 2026-11-23: the handler used to assign `window.location.href = '/login'`, which looked like a crash and lost the page you were on.
- While `uiStore.sessionEnded` is set, the guard renders the 2.13 page in place of its outlet and closes the WebSocket. Nothing moves until the person presses *Sign in*.
- *Sign in* goes to `/login?next=<path>`, where `<path>` is the current `location.pathname + location.search`, URL-encoded.
- After a successful sign-in, Login or Register navigates to `next` **only if it is a same-site path**, through `safeNext` (`lib/safe-next.ts`): the value must start with `/`, and resolved with `new URL` against the page's origin it must keep that origin (2026-12-15: a text rule alone lets `/<tab>/evil.com` through, because browsers drop the tab). Anything else, including a value `new URL` can't parse, is ignored, and sign-in lands on `/` as before. This check stops an open redirect.
- A first-load 401 does not reach this handler: the guard's `loader` redirects to `/login?next=…` itself (*Route tree*, above). Both routes in read `next` through `safeNext`, and the link between Login and Register carries it across.
- **A wrong password does not set the flag** (2026-12-15). The backend answers it with 401, so the handler skips `/auth/` calls; otherwise one typo on Login would open the app onto 2.13 after the right password.
- **A successful sign-in clears the flag and the cache** (2026-12-15). Login and Register both call `useUiStore.getState().setSessionEnded(false)` and `queryClient.clear()` before they navigate, in one shared hook, `use-finish-sign-in.ts` (ADR-064 §6).
  - Nothing else clears the flag, so without the first call, signing in again after an expiry lands on 2.13 once more.
  - An expiry skips logout's `queryClient.clear()`, so without the second, someone else signing in on the same tab would get the previous person's cached profile from the guard's `ensureQueryData(['profile'])`, and their cached workspaces.
- **Login and Register draw the form at once and check in the background** (`use-redirect-if-signed-in.ts`, ADR-064 §6). The check is always a fresh request (`staleTime: 0`, `retry: false`), never the cached profile: after an expiry the cache still says *signed in*, and trusting it would send 2.13's *Sign in* straight back to 2.13.
  - A 200 goes to `next` with `replace`, so Back does not return to Login.
  - A 401 removes the cached profile and leaves the form. Any other failure just leaves the form.

---

## Data flow for every board mutation

```
1. User acts (drag, click, type)
2. useMutation.onMutate  → snapshot TQ cache → apply optimistic update → UI instant
3. axios                 → REST mutation (CSRF header automatic via interceptor)
4. useMutation.onError   → restore snapshot → UI reverts → toast error
5. WS event arrives      → queryClient.setQueryData → all clients converge on server truth
```

The WS event reaches the originating client too (SRS §5.2 broadcast rule includes sender). If the server adjusted the position (e.g. rebalanced fractional positions), this corrects the optimistic state silently.

**Confirmed actions that take you somewhere else are not optimistic** ([ADR-040](adr/adr-040-menus-and-the-confirmation.md) §13). Deleting a card or a column follows the flow above: the confirmation closes at once and the object is in flight. *Delete workspace*, *Archive board* and *Leave board* wait instead. The confirm button goes Busy until the response arrives, and then:
- **after *Delete workspace*:** navigate to `/workspaces`, with no toast. If the remembered workspace names this one, clear it first
- **after *Archive board*:** navigate to `/workspaces/:wsId`, with a toast that offers *Undo*. *Undo* is the same request with `is_archived: false` (US-12c; ADR-040 §5). It shows *Undoing…*, then invalidates `['boards', wsId]` and navigates back to the board; a 200 with no change counts as done ([ADR-044](adr/adr-044-the-sidebar-sliding-over-and-the-toast.md) §10)
- **after *Leave board*:** navigate to `/workspaces/:wsId`, with no toast, since leaving by choice shows nothing (ADR-030)

On a failure the dialog stays open with its button back at rest, and the error is reported as any other mutation's.

**A card's due date is a day, not a moment** ([ADR-041](adr/adr-041-the-card-drawers-pickers.md) §12; SRS §3.6). Send the picked day as `` `${day}T00:00:00Z` `` and read it back as `due_date.slice(0, 10)`. Never pass it through `new Date()` for display, or a teammate in another time zone sees a different day. The date wording function (ADR-037 §5, ADR-038 §6) compares that day with the viewer's local today, written as `YYYY-MM-DD`. Clearing sends `due_date: null`.

**Move card to… is one component in three places** (ADR-041 §1–§3; ADR-019 §6). In the card drawer it expands in place under *Column*. From the card ⋯, picking *Move card to…* closes the `DropdownMenu` and opens a `Popover` on the same trigger from 640 up, or replaces the bottom `Sheet`'s content below 640. `M` on a focused card opens the `Popover` at the card. It asks for a column, then a place, and picking the place sends the move, with the target position computed exactly as a drop computes it (UC-15). After a move from the board, focus follows the card to its new place and a polite live region says where it went (*Moved to Done, at the bottom.*). From the drawer, the drawer stays open.

**Forms** ([ADR-042](adr/adr-042-the-forms.md)). One `FormFrame` component renders a shadcn `Dialog` from 640 up (448 wide, no close button, `onInteractOutside` prevented, so pressing outside does nothing) and a full-height `Sheet` below, with *Close* in its head and one full-width button. Escape, *Cancel* and *Close* close it without asking. Every form follows the same rules:
- **Trim every value before checking it and before sending it.** The server doesn't trim names or titles, so two spaces would pass a 2-character minimum. A password is the exception: it is never trimmed, because a space is a legal character.
- **A minimum length is checked as you type; a missing value on submit.** The Primary button stays plum at rest and pressing runs the checks ([ADR-057](adr/adr-057-the-other-ux-fixes.md) §11); the *not satisfied* look is left only on *Delete workspace*'s typed confirmation. Fields stop at 255 characters (names, titles) and 1,000 (descriptions), so a too-long error never shows.
- **A server failure is the `Form message`**, the last line above the buttons, and every value is kept. 403 after a role change has its own wording.
- **Creating puts you inside what you made**: after *Create workspace*, `/workspaces/:newId`; after *Create board*, the new board.
- **Board settings sends only what changed** (UC-12b's PATCH). Nothing changed closes the form with no request.

**A board's colour** ([ADR-052](adr/adr-052-the-direction-and-the-new-hues.md) §3–§6, [ADR-053](adr/adr-053-the-board-in-its-colour.md); SRS §4.3). Eight hues (brick … mulberry), each with five tones per theme: `mark`, `tint`, `ink`, `ground`, `column`, in one TypeScript constant. `background_color` stores the hue's **Light mark** (`#7D3D38` … `#6F3757`). `hueFromBoard(board)` reads it by case-insensitive exact match and otherwise falls back to the hue derived from the board id; there is no table of older values. Create a board starts on `firstFreeHue(boards)`, the first hue in ADR-052's order that no active board in the workspace uses (brick when all are used), computed from the board list the page already holds. **The board route sets `--board-canvas` and `--board-column`** on its root element to the hue's `ground` and `column` for the current theme, so every surface that reads them follows; `:root`'s neutral values are the fallback while the hue isn't known. People keep `hash(id) % 8`, with `tint` and `ink`.

**The workspace list carries its boards** ([ADR-053](adr/adr-053-the-board-in-its-colour.md) §6; SRS UC-05, backend item 7). `['workspaces']` holds `boards: [{id, title, background_color}]` per workspace, for 2.3's row of board marks, and `board_count` is its length. So creating, archiving, unarchiving or deleting a board, and joining or leaving a private one, invalidate `['workspaces']` as well as `['boards', wsId]`, in the same `onSettled`.

**Adding a card** ([ADR-056](adr/adr-056-the-card-composer.md)). *Add card* becomes one `CardComposer` per column. Which column's composer is open, and each column's unsent draft (title, due date, assignee), sit in the board's Zustand store: opening another column's composer closes the first and keeps its draft if it isn't empty, until the page changes. Enter sends one UC-14 request with the optional `assigned_to` and `due_date`, through the optimistic path above, at the column's end; the composer then closes and focus returns to *Add card*. A failure restores the composer with everything in it. The field has `maxlength="500"`, a count shows from 450, and the value is trimmed before sending. The pickers are the drawer's (ADR-041), in a `Popover` from 640 up and a `Sheet` below.

**Keys on the board** ([ADR-057](adr/adr-057-the-other-ux-fixes.md) §7). One `useBoardKeys` hook: `N` opens the composer in the focused column, `Enter` opens the focused card, `M` opens *Move card to…*, `Esc` closes the innermost picker, composer or drawer. The letters act only while a card or a column has focus and never inside a text field (WCAG 2.1.4). Each element declares its key with `aria-keyshortcuts`.

**Inviting people** ([ADR-042](adr/adr-042-the-forms.md) §12–§13; UC-04). One malformed address makes the server fail the whole batch with a 400, so the address field splits input on commas, semicolons, spaces and new lines, lower-cases and trims each address, drops repeats, and checks each one as it becomes a chip. *Invite* stays plum at rest; pressing it while any chip is invalid or none exist shows the field's message instead of sending (ADR-057 §11). The 200 answer has a row per address. Added and already-a-member addresses leave the field, while addresses with no account stay as chips. A polite live region announces *2 of 4 added to Product Team.* Under the last row with no account sit *Ask them to create an account, then invite them again.* and *Copy sign-up link*, which writes `${origin}/register` with `navigator.clipboard.writeText` and reads *Copied* for two seconds (ADR-057 §5).

**Adding a column** ([ADR-042](adr/adr-042-the-forms.md) §14; UC-13). *Add column* appends a client-only draft column, scrolls the board to it, and focuses its header field. Enter, or blur with a name, calls UC-13, and the server's column replaces the draft. Escape, or blur when empty, drops it. No dialog is involved.

**Toasts** ([ADR-044](adr/adr-044-the-sidebar-sliding-over-and-the-toast.md)). One shadcn Sonner `Toaster`, re-pointed as ADR-030 §8 says: `position="bottom-right"`, both offsets `var(--screen-x)`, `gap={8}`, `visibleToasts={3}`, `expand`, `duration={Infinity}`, ADR-030's close button. Up to three stack, newest at the bottom; a fourth removes the oldest; one `id` per wording, so a repeat shows once; changing page dismisses them all, then the navigation's own toast shows. A toast never takes focus. Forms and lists never toast: their failures are the `Form message`.
- **A refused board change** goes through one helper: restore the snapshot, `failureToast(verb, name, error)` (*Couldn’t move “X”.* and one of five reasons, ADR-044 §16), and after a 403 or 404 invalidate `['kanban', boardId]`, `['board', boardId]`, `['board-members', boardId]` and the workspace's detail, so the page renders 2.7, 2.8 or 2.12 if that is what is now true. The reason comes from the error: no response or `ECONNABORTED`; 404 or 409; 403 with `BOARD_JOIN_REQUIRED`; other 403; anything else.
- **The open card deleted** (`CARD_DELETED` for it, or `COLUMN_DELETED` for its column): close the drawer, toast *“X” was deleted.*
- **The slide-over below 1024** is the `Sidebar` sheet (ADR-034 §14): `onOpenAutoFocus` focuses the row with `aria-current`. Below 640 the user menu is a bottom `Sheet` opened inside it, a second overlay over the first.

**Lists of people** ([ADR-043](adr/adr-043-the-lists.md)). The team list and a board's members list use `FormFrame` with *Close* in place of the form's buttons. A list's scroll region stops at eight rows: `max-h-[calc(8*var(--control-height)+7*var(--list-gap))] overflow-y-auto`, and a filter (names and emails) appears above eight people. One `PersonRow` renders an Avatar, the name and *(you)* over `` `${role} · ${email}` ``, and a slot for a ⋯ (`DropdownMenu`) or an *Add* button. Every list sorts you first, then by name with `localeCompare`.
- **The team** is UC-05b's member list, refetched each time the list opens. Workspace roles have no WebSocket event, so a role change or removal refetches it. Role changes apply on the server's answer (the row shows *Saving…*); removing, leaving, making an owner and demoting yourself go through the confirmation first.
- **A board's members** are UC-12's roster. For the board's owner and workspace admins, UC-11b's candidates add a second group: `is_board_member` false, less you. *Add* posts `{ user_ids: [id] }`, one person per press, and a 409 counts as done. `MEMBER_ADDED`, `MEMBER_REMOVED` and `OWNERSHIP_TRANSFERRED` patch `['board-members', boardId]`, so the list and the assignee picker stay live.
- **Who's here** is shadcn's `Popover` from 640 up (`align="end"`, `sideOffset={4}`, `w-[var(--menu-width)]`) and a bottom `Sheet` below 640. It renders `wsStore.presence` for the board: you first, then the cluster's order. It shows no email, since presence frames carry none.

---

## WS event routing

**The WS store delivers; each feature applies** ([ADR-063](adr/adr-063-the-app-zone-folder-structure.md) §5). `lib/ws-store.ts` owns the socket, the rooms and presence, and offers `subscribe(fn)`, which returns an unsubscribe. A feature subscribes while its view is open, **before** joining the room, so no frame goes unheard: `features/board/hooks/use-board-events.ts` handles the frames below for the board, and `features/card` adds its own listener if the card dialog needs live updates. The store never imports a feature. Who handles what:

```
CARD_CREATED / CARD_UPDATED / CARD_MOVED / CARD_DELETED
COLUMN_CREATED / COLUMN_UPDATED / COLUMN_MOVED / COLUMN_DELETED
BOARD_UPDATED / BOARD_ARCHIVED / BOARD_UNARCHIVED
MEMBER_ADDED / MEMBER_REMOVED / OWNERSHIP_TRANSFERRED
  → queryClient.setQueryData(['kanban' | 'board' | 'board-members', boardId], applyEvent)
     (MEMBER_REMOVED also arrives when someone leaves the board, UC-10 — ADR-043 §14, backend item 5)
     (MEMBER_ADDED also arrives when someone joins the board themselves, UC-09, backend item 5. It
      reaches the joiner's own tab too: adding someone already on the list changes nothing.)
     (BOARD_ARCHIVED renders 2.12 and keeps the room joined; BOARD_UNARCHIVED for that board
      refetches it, shows the board again and toasts “X” was unarchived. — ADR-044 §11. Best effort:
      a socket that reconnects meanwhile is refused the archived room.)

USER_JOINED / USER_LEFT / ACTIVE_USERS
  → wsStore.presence update, in the store itself (Zustand only — no REST equivalent)

WORKSPACE_DELETED  (the board's listener; backend item 3)
  → render 2.12 with “This board’s workspace was deleted.” and “Go to your workspaces”
  → invalidate ['workspaces']; the room is left when the board view unmounts

ACCESS_REVOKED  (the board's listener)
  → queryClient.removeQueries(['kanban', boardId])
  → navigate to /workspaces/:wsId  (leave the board view)
     — or to /workspaces when reason is removed_from_workspace (ADR-030 §6) or left_workspace
  → toast naming the reason (wordings: ADR-030 §5)
     — no toast for left_board and left_workspace: you left yourself, in another tab (ADR-068 §2)
  → forget the board in joinedRooms. The socket stays open: the server only took you out of
     the room (ADR-068 §1), so don't reconnect.
```

**Who made the change** ([ADR-054](adr/adr-054-the-move-and-the-name-tag.md); SRS §5.2 *Actor*, §5.3; backend item 6). Every mutation frame carries `actor_id` beside `type`. The applier ignores it; the handler then:
- **does nothing more when `actor_id` is you**, on this tab or another. The card still moves if its position changed, as before;
- **resolves the name** from `wsStore.presence`, then `['board-members', boardId]`, then profiles seen this session. With no match the change is applied without a name;
- **for `CARD_MOVED` and `CARD_CREATED` only**, marks the card in a small map keyed by card id: the −8° arrival, the `--moving` ring and the name tag. The 3 seconds count only while the card is in view and the tab is in front (`IntersectionObserver`, `document.visibilityState`); then the tag shrinks to the face for a minute. One tag per card, the newest wins, at most three full tags. More than three cards in one second skip the tilt;
- **announces** the move or the new card in one polite live region (*Maya moved “X” to Done.*), with one summary for a burst of more than three in a second.

Cascade frames (cards unassigned because their person left) carry the remover or the leaver as `actor_id`, but get no tag. Presence frames and `ACCESS_REVOKED` carry no actor.

Event applier functions (`applyCardMove`, `applyCardUpdate`, etc.) are **pure functions** — same input, same output. Both the optimistic update and the WS handler reuse them.

---

## WebSocket lifecycle

```
Guard mounts             → wsStore.connect()  → VITE_WS_URL (production: wss://api.collabotask.com/ws)
                                                  (httpOnly cookie sent automatically)
Board view mounts        → subscribe(), then wsStore.joinBoard(boardId) → server: JOIN_BOARD
Board view unmounts      → wsStore.leaveBoard(boardId), then unsubscribe → server: LEAVE_BOARD
Connection drops         → wsStore reconnect: 0ms → 1s → 2s → 4s … max 30s
                           on reconnect: re-send JOIN_BOARD for all joinedRooms
                           board view: refetch ['kanban', boardId] to reconcile missed events
User logs out            → POST /auth/logout (CSRF-protected) → cookie cleared server-side
                           → queryClient.clear()             → cached user data wiped
                           → wsStore.disconnect()            → socket closed
                           → navigate('/login')
```

One connection per session, alive from authenticated-zone entry to logout. Navigation between boards uses `JOIN_BOARD` / `LEAVE_BOARD` — no reconnect cost.

---

## The three hard problems

| Problem | Solution |
|---|---|
| WS events update UI without refetch flash | `queryClient.setQueryData` with pure `applyEvent` functions — no invalidation, no loading state |
| Optimistic D&D with rollback | TanStack Query `onMutate` snapshots the cache; `onError` restores it; card snaps back on rejection |
| Concurrent user reconciliation | WS broadcast is ground truth for position/column; REST response is ground truth for field data. Merge, don't replace. |

---

## Adding a new feature

Work **outside-in**:

1. `features/<name>/api.ts` — add the axios call(s)
2. `features/<name>/hooks/` — add `useQuery` / `useMutation` with `queryKey`, optimistic `onMutate`, and rollback `onError`
3. `features/<name>/components/` — build the UI, consuming the hook
4. `pages/<feature>/` — add or update the page (`Component`, and `loader` where it has one), wire it `lazy` in `app/router.tsx`. A page puts features together; a feature never imports another
5. If the feature involves WS events: write the `applyEvent` pure function in the feature, and handle the frame in the feature's own listener (`hooks/use-<feature>-events.ts`, subscribed through `wsStore.subscribe`)

No new state primitives needed unless the data has no REST equivalent (presence-style push-only data).

---

## Related decisions

- [ADR-011](./adr/adr-011-frontend-framework.md) — why Vite SPA for the app zone (not Next.js two-zone)
- [ADR-012](./adr/adr-012-frontend-state-management.md) — why TanStack Query + Zustand (state ownership + WS-patches-cache pattern)
- [ADR-013](./adr/adr-013-public-zone-framework.md) — why Astro for the public zone (not Next.js)
- [ADR-008](./adr/adr-008-auth-httponly-cookie.md) — httpOnly cookie auth (why no authenticated SSR; CSRF header requirement)
- [ADR-009](./adr/adr-009-websocket-realtime-layer.md) — WebSocket backend design (Broadcaster port, hub, presence model)
- [ADR-034](./adr/adr-034-side-menu.md) — the sidebar on 2.4 and the board (the shared layout route, the `/` redirect to the last workspace, the persisted open state)
- [ADR-042](./adr/adr-042-the-forms.md) — the forms (one `FormFrame`, trimming and validation, the stored board colour, the invite batch, the draft column)
- [ADR-043](./adr/adr-043-the-lists.md) — the lists (the eight-row cap, `PersonRow`, adding one person at a time, the roster patches, the presence popover)
- [ADR-052](./adr/adr-052-the-direction-and-the-new-hues.md) to [ADR-057](./adr/adr-057-the-other-ux-fixes.md) — the second design review: the new hues and what is stored, the board in its colour and `BoardMark`, the move and the name tag (`actor_id`), the state drawings, the card composer, the tabs, keys and the 404
- [ADR-061](./adr/adr-061-the-app-zone-scaffold.md) — the scaffold: data mode, React 19 + Tailwind v4, exact hex, `TabularNumber`, `data-density`, the build-only CSP, development on port 3000
- [ADR-063](./adr/adr-063-the-app-zone-folder-structure.md) — the folder structure: the four layers, the names and the import rules
- [ADR-064](./adr/adr-064-the-sign-in-screens-forms-password-limit-and-return-address.md) — the sign-in screens: the form tool, the shared password rules, the 72-byte limit, `next`, the background check
- [ADR-065](./adr/adr-065-the-browser-tests.md) — the browser tests: what earns one, how they run here and in CI
- [ADR-066](./adr/adr-066-curly-apostrophes-sign-in-placeholders-and-focus.md) — curly apostrophes on screen, the sign-in placeholders, focus after a form message
- [ADR-067](./adr/adr-067-the-show-password-button.md) — the show-password button
