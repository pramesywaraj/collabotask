# Collabotask — App

The **app zone** of Collabotask: a React + Vite single-page app for sign-in, registration and the Kanban
board itself. The landing page is a separate Astro site, not yet written.

> **Status: the scaffold is built.** Tooling, the design tokens (Light, Dark, Fine, Coarse), every shadcn
> component the design restyles, the route tree with its guard and redirects, and the production CSP are in
> place. There are no screens yet: every page is a placeholder until the feature branches, starting with
> Login and Register. The decisions behind it are in
> [ADR-061](../docs/architecture/adr/adr-061-the-app-zone-scaffold.md), and the step-by-step record is
> [the scaffold plan](../docs/handoff/handoff-app-zone-scaffold.md).

---

## How to run

Requirements: **Node 24** (`.nvmrc`) and **pnpm**, which Corepack provides at the version
`package.json` pins.

```bash
nvm use                # Node 24
corepack enable        # once per machine
pnpm install
cp .env.example .env.local
pnpm dev               # http://localhost:3000
```

The app talks to the backend directly, cross-origin, with no proxy. Anything past the sign-in redirect
needs the API running on `:8080`, with Postgres in Docker and the API through Go:

```bash
cd ../collabotask-backend
docker compose up -d postgres
go run ./cmd/api
```

Not `docker compose up` for the API: the container doesn't receive the cookie and CORS settings a browser
app on `http://localhost:3000` needs. The backend's `.env` for local use is in step 0.3 of
[the scaffold plan](../docs/handoff/handoff-app-zone-scaffold.md). If another Postgres already holds port
5432, set `DB_PORT` to a free one such as `5433` in that `.env`: the container and the API both follow it.

There is no sign-in screen yet. To sign in, call `POST /auth/login` in the backend's Swagger UI
(`http://localhost:8080/swagger/index.html`): the cookie it sets for `localhost` is sent by the app too.

## Scripts

```bash
pnpm dev               # dev server on :3000
pnpm build             # type-check, then the production build in dist/
pnpm preview           # serve dist/ on :3000
pnpm check             # all of: typecheck, lint, format:check, check:tokens, check:names, test
pnpm typecheck         # tsc, no output
pnpm lint              # ESLint (typescript-eslint, react-hooks, jsx-a11y)
pnpm format            # Prettier, writing
pnpm format:check      # Prettier, checking only
pnpm check:tokens      # the code's tokens against the design file's export (below)
pnpm check:names       # fails on a capital letter in any file or folder name under src/
pnpm test              # Vitest, once
pnpm test:watch        # Vitest, watching
pnpm build:gallery     # a production build that keeps the gallery; never deploy it
```

`pnpm dev` and `pnpm preview` both use port 3000, the one the backend's CORS allows: stop one before
starting the other.

## Environment variables

Read at build time from `.env.local` (git-ignored); `.env.example` holds the local values.

| Variable       | Purpose                                                                               |
| -------------- | ------------------------------------------------------------------------------------- |
| `VITE_API_URL` | The REST API's base, e.g. `http://localhost:8080/api/v1`                              |
| `VITE_WS_URL`  | The WebSocket address, e.g. `ws://localhost:8080/ws` (outside `/api/v1`, unversioned) |
| `VITE_GALLERY` | `true` keeps the gallery in a production build; `pnpm build:gallery` sets it          |

`pnpm build` writes the origins of `VITE_API_URL` and `VITE_WS_URL` into the Content Security Policy's
`connect-src` (`vite/csp.ts`), so a production build lists production's API. The build fails, naming the
variable, if either is missing, empty or not an absolute URL. The CSP is added to builds only, never to
`pnpm dev`.

## Tokens and `check:tokens`

The design file (Penpot, `Collabotask App`) is the source of the colours, sizes and spacing. Its export is
committed at [`docs/architecture/tokens/collabotask-tokens.json`](../docs/architecture/tokens/collabotask-tokens.json).

The code's copy is written by hand, not generated:

- `src/styles/tokens.css`: only the values that change with theme or density become CSS variables
  (`:root` for Light and Fine, `.dark`, `:root[data-density="coarse"]`), plus the `@theme inline` block
  that hands them to Tailwind. Everything else uses Tailwind's own steps (ADR-051 §8).
- `src/lib/identity-hues.ts`: the eight board and person hues.

`pnpm check:tokens` (`scripts/check-tokens.ts`) proofreads that copy against the export. It prints one
line per difference and exits 1; silence means they match. It also fails on a variable no token explains,
and on a deliberate difference the code no longer follows. Deliberate differences live in
`CONFIG.deliberate` at the top of the script, each with its ADR and reason.

**When the design file changes:** export the tokens again over the JSON file, run `pnpm check:tokens`, and
fix `tokens.css` or `identity-hues.ts` until it is silent.

## Where code goes

Four layers, and imports only go down: `app/` (the router, the guard, the shell) → `pages/` (one file per
screen, grouped by feature) → `features/` (building blocks that never import each other) → shared code
(`components/`, `hooks/`, `lib/`). `components/ui/` is shadcn's alone; our parts go in folders named for
their purpose, such as `components/common/`. Names are kebab-case, exports are named, and imports start
with `@/` (or `./` for a file in the same folder) with no extension. ESLint and `pnpm check:names` refuse
anything else. The full tree is in
[`frontend-architecture.md`](../docs/architecture/frontend-architecture.md) › _Folder structure_; the
reasons are in [ADR-063](../docs/architecture/adr/adr-063-the-app-zone-folder-structure.md).

## The gallery

`http://localhost:3000/dev/components`, in `pnpm dev` only (`src/pages/dev/component-gallery.tsx`). Every
restyled part in every variant and state, beside the colour swatches, with switches for Light / Dark and
Fine / Coarse / Pointer at the top. It follows the order of the design file's _Components_ page, so the two
can be compared side by side.

A normal `pnpm build` leaves it out. `pnpm build:gallery && pnpm preview` keeps it, to check the parts
under the production CSP.

---

## Documentation

| Doc                                                                                                         | What it covers                                                       |
| ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| [docs/architecture/frontend-architecture.md](../docs/architecture/frontend-architecture.md)                 | Routing, state, data and components                                  |
| [ADR-061](../docs/architecture/adr/adr-061-the-app-zone-scaffold.md)                                        | The scaffold's decisions: data mode, React 19 + Tailwind v4, the CSP |
| [docs/architecture/adr/README.md](../docs/architecture/adr/README.md)                                       | Every design ADR, by area                                            |
| [docs/spesifications/001-software-specifications.md](../docs/spesifications/001-software-specifications.md) | The API the app calls                                                |
