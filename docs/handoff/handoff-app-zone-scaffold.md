# Handoff — the app-zone scaffold: the plan, step by step

**Written:** 2026-12-11 · **Status:** approved by the user on 2026-12-12. Work through it a step at a time, from step 0.
**Progress (2026-12-16):** steps 0–14 done, step 9 in batches 9a to 9e. **Next: step 15, close out.**
**Branch:** `feat/app-zone-scaffold` (its first commit, `7096cba`, is the token export)
**Decisions behind it:** [ADR-061](../architecture/adr/adr-061-the-app-zone-scaffold.md), and the
*Settled on 2026-12-11* list in [`handoff-after-design.md`](handoff-after-design.md) step 4. This plan
doesn't reopen them; it says how to carry them out.

## How to use this plan

- **The steps run in order.** Each one ends in something you can see or run, and a **Check** that says
  what "done" looks like. A step depends only on the steps above it.
- **Each step is one commit.** After a step's check passes, the changes are left staged for review, and
  the commit is made only when you ask (no `Co-Authored-By` line). The suggested message is under each
  step.
- **Every rule names its source**, an ADR and section, so you can check why a value is what it is.
  Values come from the token export, never from memory:
  `docs/architecture/tokens/collabotask-tokens.json`.
- **"The file"** means the Penpot design file `Collabotask App`. You don't need it open for any step
  except the visual check in step 14.
- **Doing it yourself:** every command is written out. Where a tool may ask a question, the answer is
  given. Where a tool's output may differ from what's written here (a newer version), the step says
  what to look for.

## Three things found while writing the plan, all settled

These came up after the 2026-12-11 decisions. The first two were put to the user and answered the same
day; the third is a fact.

1. **React Router 8, not 7. Decided 2026-12-11: v8**, recorded in ADR-061 §2. v8.0 came out on 2026-06-17, and 8.5.4 is the latest. The docs say
   "v7" only because they were written before v8. Data mode is unchanged in v8: `createBrowserRouter`,
   `loader`, `lazy`, `redirect()` and `RouterProvider` are all still there. What changed doesn't touch a
   new data-mode app:
   - `react-router-dom` is gone; import from `react-router`, and `RouterProvider` from
     `react-router/dom`
   - it needs Node 22.22+ and React 19.2.7+
   - middleware is always on

   v7 now gets security fixes only. **Recommended: v8.**
2. **The CSP's `style-src`. Decided 2026-12-11: `'self' 'unsafe-inline'`**, recorded in ADR-061 §6, plus an ESLint rule against `dangerouslySetInnerHTML` (step 3). ADR-061 §6 first wrote `style-src 'self'`. Two libraries we are installing
   write their own `<style>` tag at runtime, which that policy blocks:
   - **Sonner** puts its whole stylesheet into a `<style>` tag when it loads (checked in
     `sonner` 2.0.8)
   - **Radix's scroll lock** does the same while a Dialog, Sheet or menu is open
     (`react-remove-scroll`); its content changes with the scrollbar's width, so it can't be hashed

   Under `style-src 'self'`, toasts would show unstyled and scroll locking would misbehave.
   **Recommended:** `style-src 'self' 'unsafe-inline'`, keeping `script-src 'self'` strict. Scripts are
   what an attacker needs, and injected CSS is a far smaller risk. This would be recorded as a
   correction to ADR-061 §6.
3. **Two versions held back**, a fact rather than a choice, for your information:
   - **TypeScript 6.0, not 7.0:** `typescript-eslint` supports TypeScript only below 6.1.
   - **ESLint 9, not 10:** `eslint-plugin-jsx-a11y` supports ESLint only up to 9.

   Both can move up when those plugins catch up.

## What this plan builds, and what it leaves out

**Builds:** a running app with no screens. That means:
- **Tooling:** Vite, TypeScript, Tailwind v4, shadcn, React Router (data mode), the code checks and the
  tests.
- **Tokens:** every theme and density token, in Light, Dark, Fine and Coarse, with a script that
  checks them against the export.
- **Every shadcn component the ADRs restyle,** restyled, plus `IconButton`, `TabularNumber`, `Logo`
  and `BoardMark`.
- **Shared pieces:** the axios client, the query client, and the two stores (empty but typed).
- **Routes:** the whole route tree with placeholder pages, the guard, the 404, and the `/` redirect.
- **Brand files:** the favicons, the manifest and the sign-in drawings.
- **The CSP:** in the production build.
- **The gallery:** `/dev/components`.

**Leaves out**, each for the first screen that needs it:
- Login and Register (the first feature branch, with Playwright)
- every real screen
- the WebSocket code
- dnd-kit
- `FormFrame`, `PersonRow` and `CardComposer`
- the nine state drawings (they need `shapes.py --write` first; ADR-055)
- `hueFromBoard`, `firstFreeHue` and the people hue (`hash(id) % 8`): the constant they read is built
  here, the functions come with 2.3 and 2.4
- the theme switch (none ships in Phase 1, ADR-017 §7)

---

## Step 0 — Prepare the machine

> **Done 2026-12-12**: Node 24.24.0, pnpm 12.29.0 through Corepack. **0.3 done 2026-12-15**, for step 12.
> **If port 5432 is taken** (another Postgres already running on the machine answers first, and the API
> fails with *database "collabotask" does not exist*), set `DB_PORT` to a free port such as `5433` in
> `.env`: `docker-compose.yml` publishes `${DB_PORT:-5432}`, so the container and the API both follow it.

Nothing is committed in this step.

1. **Node 24 LTS.** Your machine has Node 20.18, which current Vite refuses.
   ```sh
   nvm install 24
   nvm use 24
   node -v          # v24.x
   ```
2. **pnpm through Corepack**, Node's built-in way to pin a package manager. Step 1 pins the version in
   `package.json`, and Corepack then uses exactly that one.
   ```sh
   corepack enable
   pnpm -v
   ```
3. **The backend, needed from step 12 on** (steps 12, 13 and 15 sign in against it; nothing before
   step 12 calls it). No backend code changes: these are local settings in `collabotask-backend/.env`,
   which git ignores. The file doesn't exist yet:
   ```sh
   cd collabotask-backend
   cp .env.example .env
   ```
   In it, fill in what the API needs to start (`README.md` › *Configuration*). These values match the
   Postgres that `docker-compose.yml` starts:
   ```
   DB_PORT=5432
   DB_USER=postgres
   DB_PASSWORD=postgres
   DB_NAME=collabotask
   AUTH_JWT_SECRET=<a long random string; `openssl rand -hex 32` makes one>
   ```
   And these three, for a browser app on `http://localhost:3000`:
   ```
   COOKIE_SECURE=false
   COOKIE_NAME=token
   CORS_ALLOWED_ORIGINS=http://localhost:3000
   ```
   The first two are what `.env.example` says for local http: the defaults (`Secure`, `__Host-token`)
   are made for https. The third is already the default.

   **Run Postgres in Docker and the API with Go:**
   ```sh
   docker compose up -d postgres
   go run ./cmd/api          # reads .env; listens on :8080
   ```
   Not `docker compose up` for the API (corrected 2026-12-15). Compose reads `.env` only to fill in
   the `${…}` values `docker-compose.yml` lists, and `.dockerignore` keeps the file out of the image,
   so the container gets those values and nothing else. Two things go wrong:
   - **The cookie and CORS settings never reach it.** The `app` service doesn't list
     `COOKIE_SECURE`, `COOKIE_NAME` or `CORS_ALLOWED_ORIGINS`, so it runs with the https cookie
     defaults.
   - **It can't reach the database.** `.env` holds `DB_HOST=localhost` (from `.env.example`), which
     Compose passes in. Inside a container `localhost` is the container itself, not Postgres, which
     is `postgres` on Compose's network.

   `go run` reads `.env` itself and runs on your machine, where `localhost:5432` is the Postgres
   container's published port.

**Check:** `node -v` prints v24, and `pnpm -v` prints a version.

---

## Step 1 — Create the Vite project

> **Done 2026-12-12** · `43839cb`

**Why:** the empty shell everything else goes into.

1. From the repo root:
   ```sh
   pnpm create vite@latest collabotask-frontend --template react-ts
   cd collabotask-frontend
   ```
   If it asks about extras (React Compiler, a router, rolldown), decline each one: none was decided.
2. **Pin the tools in `package.json`.** Add these fields, using the pnpm version `pnpm -v` printed:
   ```json
   "packageManager": "pnpm@10.33.2",
   "engines": { "node": ">=24" },
   ```
   Then add an `.nvmrc` holding `24`.
3. **Port 3000 for both dev and preview** (ADR-061 §7). The preview server gets the same port, or the
   backend's CORS would refuse it. In `vite.config.ts`:
   ```ts
   server: { port: 3000, strictPort: true },
   preview: { port: 3000, strictPort: true },
   ```
4. **The `@/` import alias.** shadcn needs it, and it saves `../../../`.
   - `pnpm add -D @types/node`
   - in `vite.config.ts`: `resolve: { alias: { '@': path.resolve(__dirname, './src') } }`
   - in `tsconfig.json` and `tsconfig.app.json`: `"paths": { "@/*": ["./src/*"] }`
5. **Pin TypeScript 6.0** (see *Three things found while writing the plan*, item 3): `pnpm add -D typescript@~6.0.3`.
6. **Remove the template's demo:** `App.css`, the counter in `App.tsx`, `assets/react.svg`, and
   `public/vite.svg`. `App.tsx` can render a plain `<p>CollaboTask</p>` for now.
7. **`index.html`:** set `<html lang="en">` and `<title>CollaboTask</title>`. The icon links come in
   step 10.

**Check:** `pnpm dev` serves `http://localhost:3000` showing *CollaboTask*. While it's running, a second
`pnpm dev` fails with "port in use" instead of moving to 3001.

**Commit:** `feat(app): create the Vite + React app on port 3000`

---

## Step 2 — Tailwind v4 and shadcn

> **Done 2026-12-12** · `6f07ecb`. `shadcn init` now asks for a preset as well: the answer is
> **Vega** (the classic look), with Radix, Stone and Phosphor icons (`"iconLibrary": "phosphor"`), and
> the preset's own font removed. Its radius ladder uses multipliers; step 4 sets the plan's `− 4 / − 2`.

**Why:** the styling engine and the component tool. The tokens come in step 4, so shadcn's default
colours stay only until then.

1. **Tailwind v4:**
   ```sh
   pnpm add tailwindcss @tailwindcss/vite
   ```
   Add `tailwindcss()` to the `plugins` in `vite.config.ts`, and make `src/index.css` hold one line:
   `@import "tailwindcss";`
2. **shadcn:**
   ```sh
   pnpm dlx shadcn@latest init
   ```
   Answers:
   - **component library:** Radix (`frontend-architecture.md`), if it asks
   - **base colour:** Stone. It's the closest to ADR-017's neutrals, and step 4 replaces the values anyway
   - **CSS variables:** yes

   It writes `components.json`, `src/lib/utils.ts` (the `cn()` helper) and its variables into
   `src/index.css`.
3. **Install the app's libraries**, so later steps only use them:
   ```sh
   pnpm add react-router@^8 @tanstack/react-query zustand axios @phosphor-icons/react @fontsource/poppins
   ```

**Check:** a `<button className="rounded-md bg-primary px-3 py-2 text-primary-foreground">` in
`App.tsx` renders as shadcn's dark-grey button. That shows Tailwind and shadcn's variables work.

**Commit:** `feat(app): add Tailwind v4, shadcn and the app's libraries`

---

## Step 3 — Code checks and tests

> **Done 2026-12-13** · `003113e`, and `3748604` for the Prettier note below. ESLint stays on 9.39.5,
> which ESLint no longer supports, until `eslint-plugin-jsx-a11y` supports ESLint 10 (item 3 above).

**Why:** so every later step is checked as it's written.

1. **ESLint 9** (the template's `eslint.config.js` already has `typescript-eslint`, `react-hooks` and
   `react-refresh`):
   ```sh
   pnpm add -D eslint@^9 @eslint/js@^9 eslint-plugin-jsx-a11y eslint-config-prettier
   ```
   - Add `jsxA11y.flatConfigs.recommended` to the config, and `eslint-config-prettier` last, so
     ESLint doesn't argue with Prettier about formatting.
   - **Ban `dangerouslySetInnerHTML`** (ADR-061 §6), as an error, with no extra plugin:
     ```js
     'no-restricted-syntax': ['error', {
       selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
       message: 'Renders text as HTML, the one way around React’s escaping. If it is truly needed, sanitise the HTML and disable this line with a reason (ADR-061 §6).',
     }],
     ```
     It's the only way around React's escaping, so every use must be deliberate. A use then needs an
     `// eslint-disable-next-line no-restricted-syntax -- <reason>` comment, which shows up in review.
   - Ignore `dist/`.
   - shadcn's vendored files in `src/components/ui/` export helpers beside components. If
     `react-refresh/only-export-components` complains there, turn that one rule off for that folder
     only.
2. **Prettier:** `pnpm add -D prettier prettier-plugin-tailwindcss`.
   - `.prettierrc`: `{ "semi": false, "singleQuote": true, "plugins": ["prettier-plugin-tailwindcss"] }`.
     These match the style of the snippets in `frontend-architecture.md`.
   - **Changed 2026-12-13:** `"semi": true` and `"singleQuote": false`, by the user's preference. The
     docs' snippets keep their style; Prettier reformats code pasted from them. A `.prettierignore`
     keeps Prettier out of `pnpm-lock.yaml` (pnpm writes it in its own format) and `.impeccable/` (a
     local cache that only the root `.gitignore` lists).
   - The Tailwind plugin sorts class names into one order, which keeps diffs of long `className`s
     readable.
3. **Vitest and Testing Library:**
   ```sh
   pnpm add -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
   ```
   - In `vite.config.ts`: `test: { environment: 'jsdom', setupFiles: ['./src/test/setup.ts'] }`.
   - `src/test/setup.ts` imports `@testing-library/jest-dom/vitest`.
4. **The scripts** in `package.json`:
   ```json
   "dev": "vite",
   "build": "tsc -b && vite build",
   "build:gallery": "VITE_GALLERY=true vite build",
   "preview": "vite preview",
   "typecheck": "tsc -b --noEmit",
   "lint": "eslint .",
   "format": "prettier --write .",
   "format:check": "prettier --check .",
   "test": "vitest run",
   "test:watch": "vitest",
   "check:tokens": "node scripts/check-tokens.ts",
   "check": "pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:tokens && pnpm test"
   ```
   `check:tokens` is written in step 5. Until then, take it out of `check`.
5. **One smoke test**, `src/test/smoke.test.tsx`: render `<App />` and expect the text *CollaboTask*.
   It proves the test setup works, and it's deleted in step 11, when `App.tsx` goes.

**Check:** `pnpm check` passes. Then try two mistakes, and `pnpm lint` must fail on each:
- an `<img src="x">` with no `alt`, named as `jsx-a11y/alt-text`
- a `<div dangerouslySetInnerHTML={{ __html: 'x' }} />`, with the message above

**Commit:** `chore(app): add ESLint, Prettier, Vitest and pnpm check`

---

## Step 4 — The tokens: `src/styles/tokens.css` and `src/shared/identity-hues.ts`

> **Done 2026-12-13** · `d87c613`, and `22b5e14` for [ADR-062](../architecture/adr/adr-062-list-max-height-becomes-a-variable.md)
> (`--list-max-height` is a variable, against ADR-051 §8 rule 3). A seventh deliberate difference was
> found, `shadow.tab-current` (a `border-b-2`, ADR-057 §1); step 5's list needs it. `tokens.css` is in
> `.prettierignore`, because Prettier lowercases hex.

**Why:** every colour and density value the screens will read. This is the biggest step to review,
because every later look depends on it.

### 4.1 What becomes a CSS variable (ADR-051 §8 rule 3)

| From the export | Becomes | Count |
|---|---|---|
| `theme-light` / `theme-dark`, except the identity hues | a variable in `:root` (Light) and `.dark` (Dark) | 63 per theme |
| `theme-*` › `color.identity.*` | **no variable**: entries in `identity-hues.ts` (§4.5) | 40 per theme |
| `density-fine` / `density-coarse` | a variable in `:root` (Fine) and `:root[data-density="coarse"]` (Coarse) | 17 each |
| `base` tokens whose value refers to a density token | a variable built with `calc()`: `--list-max-height` (ADR-062), `--workspace-tile-skeleton-height` (ADR-059) | 2 |
| every other `base` token (fixed sizes, the type scale, radii) | **no variable**: a Tailwind value in the component that uses it (`w-[224px]`), or a Tailwind step (§4.4) | — |

Some theme tokens exist only for the file, because Penpot draws something the code does differently.
They become no variable, and step 5's check lists them as deliberate differences:
- **`shadow.rule-top` / `-right` / `-bottom` / `-left`:** the code draws one-sided rules as borders
  (ADR-036).
- **`shadow.focus-ring` and `shadow.avatar-ring`:** the code draws them with Tailwind's `ring-*`
  (ADR-024, ADR-031).

### 4.2 The naming rule (ADR-051 §8 rule 2)

- **Colours:** drop `color.`, turn dots into hyphens: `color.scene.side` → `--scene-side`,
  `color.logo.still` → `--logo-still`.
- **Sizes and spacing:** drop `size.` / `spacing.` the same way: `spacing.card-gap` → `--card-gap`,
  `size.control-height` → `--control-height`. These are the names every ADR's code note already uses.
- **Shadows keep their prefix:** `shadow.overlay` → `--shadow-overlay`, as ADR-017 §9 writes it.

### 4.3 How a value is written (ADR-061 §3)

- **The export's exact hex**, upper case, with the Tailwind step in a comment where there is one:
  ```css
  --border: #E7E5E4;            /* stone-200 */
  --primary: #6B4E9E;           /* plum: no Tailwind step */
  ```
- **A reference stays a reference:** `color.ring` is `{color.primary}`, so `--ring: var(--primary)`.
  The token keeps following its source, as it does in the file.
- **The scrim** is written `rgb(12 10 9 / 0.32)` (ADR-034 *Operational note*). The file stores
  `rgba(12, 10, 9, 0.32)` only because Penpot refuses the space-separated form. The check treats both as
  equal.
- **Shadows** are written as CSS from the export's layers. For example, `shadow.overlay` is
  `0 4px 12px 0 #1C19171A, 0 2px 4px 0 #1C191714`.
- **Sizes get `px`.**
- **Every value carries its ADR in a comment** at the start of its group (`/* ADR-030: the toast */`).

### 4.4 The shadcn mappings, and what Tailwind exposes

In `tokens.css`, after the token values:
- **ADR-051 §8 rule 1:**
  - `--accent: transparent` and `--accent-foreground: var(--foreground)` in both themes. The file
    stores `#F5F5F4` for `color.accent`, so this is a deliberate difference.
  - `--secondary` / `--secondary-foreground` take the export's values (they equal `--muted` /
    `--foreground`).
  - `--popover-foreground` takes the export's value.
- **The sidebar** (ADR-034 §14, as ADR-053 changed it):
  - `--sidebar` is the export's `color.sidebar` (`#F4F0FA` Light).
  - `--sidebar-foreground: var(--foreground)`, `--sidebar-border: var(--border)`,
    `--sidebar-primary: var(--primary)`, `--sidebar-primary-foreground: var(--primary-foreground)`,
    `--sidebar-accent: transparent`, `--sidebar-accent-foreground: var(--foreground)`,
    `--sidebar-ring: var(--ring)`.
- **`--radius: 8px`.** shadcn's Tailwind v4 setup derives `rounded-sm` / `-md` / `-lg` from it as
  `--radius − 4`, `− 2` and `--radius`, which gives 4 / 6 / 8. That's exactly `radius.badge` /
  `radius.control` / `radius.surface` (ADR-017 §5). Confirm `@theme inline` says so after `shadcn init`.
- **An `@theme inline` block exposes each colour as a utility:** `--color-board-canvas:
  var(--board-canvas)` gives `bg-board-canvas`, and so on for every colour variable, plus
  `--shadow-overlay` and `--shadow-dragged`.
- **Type and motion as Tailwind steps.** These are fixed values used by many components, so they are
  named once instead of repeated as literals. This is a judgement call: ADR-051 rule 3 is about one
  component's sizes.
  - `--font-sans: "Poppins", ui-sans-serif, system-ui, sans-serif`
  - type sizes from the export's `type.*`:
    - `type.meta` 12/16 is Tailwind's `text-xs`
    - `type.body` / `label` / `card-title` / `column-title` 14/20 are `text-sm` with a weight
    - `type.description` 16/24 is `text-base`
    - `type.title` 20/28, −0.2px, is `text-xl` plus `tracking-[-0.2px]`
    - `type.heading` 28/36, −0.28px, becomes a custom `--text-heading`
  - easings from ADR-018 §8: `--ease-arrive: cubic-bezier(0.2, 0, 0, 1)` and
    `--ease-leave: cubic-bezier(0.4, 0, 1, 1)`. The durations (120, 200, 260, 110 ms) are Tailwind's
    `duration-*` numbers.
- **Delete shadcn's default colour values** from `index.css`. `index.css` becomes the Tailwind import,
  `@import "./styles/tokens.css"`, and the base layer (body font and colours).

### 4.5 `src/shared/identity-hues.ts` (ADR-052 §3–§6, ADR-053)

- **One constant:** the eight hues in ADR-052's order (brick … mulberry), each with `mark`, `tint`,
  `ink`, `ground` and `column` for `light` and `dark`. It's typed so a missing tone is a type error.
  The values come from the export's `color.identity.*`.
- **Nothing else yet.** `hueFromBoard`, `firstFreeHue` and the people hue come with the first screen
  that uses them.

### 4.6 Start state: Light and Fine

- **Light:** no class on `<html>`.
- **Fine:** no `data-density` attribute. Step 6 sets it.

**Check:**
- **By eye:** the step 2 test button is now plum `#6B4E9E` with white text.
- **Dark:** adding `class="dark"` to `<html>` in the browser's inspector turns it `#A78BD9` with dark
  text.
- **Coarse:** setting `data-density="coarse"` on `<html>` changes `--control-height` from 36px to 44px
  (computed styles).

The thorough check is step 5.

**Commit:** `feat(app): add the design tokens as CSS variables and the hue constant`

---

## Step 5 — The token check: `scripts/check-tokens.ts`

> **Done 2026-12-13** · `110f7d0`. Beyond the plan, the check also reports:
> - a variable in the wrong block, or declared twice;
> - a missing or wrong `@theme inline` entry;
> - a deliberate difference the code no longer follows;
> - a token in only one theme or density;
> - **the hues' order** (ADR-052 §3).
>
> Arithmetic is worked out by a small hand-written parser, so the script never runs text as code.
> For 2.3: `firstFreeHue` and the people hue should read the order from `IDENTITY_HUES`, the one
> the check verifies, not `HUE_NAMES`.

**Why:** the proofreader. It catches the code's copy drifting from the design file (ADR-061, *Also
settled*).

**What it does, in order:**
1. **Reads the export** and flattens each set into `name → value`, following references, including
   arithmetic like `{size.control-height} * 7.5 + {spacing.list-gap} * 7`.
2. **Reads `tokens.css`** and collects the variables in four blocks: `:root`, `.dark`,
   `:root[data-density="coarse"]`, and the fixed values in `:root`.
3. **Imports `identity-hues.ts` directly** (Node 24 runs TypeScript files as they are).
4. **Compares every theme and density token with its variable or hue entry**, using §4.2's naming
   rule, and every Coarse token with the coarse block. Before comparing it normalises the format: hex
   case, `rgba()` against `rgb( / )`, `px`, and a `var(--x)` reference against the value it resolves
   to.
5. **Skips the deliberate differences.** A list at the top of the script, each entry naming its ADR:
   - `color.accent` (transparent, ADR-051 §8)
   - the four `shadow.rule-*` (ADR-036)
   - `shadow.focus-ring` (ADR-024)
   - `shadow.avatar-ring` (ADR-031)
   - …and any other found while writing step 4, each with its reason
6. **Prints one line per difference** (`color.border: file #D6D3D1, code #E7E5E4 (theme-light)`) and
   exits 1. Silence and exit 0 means they match.
7. **Also fails on a variable in `tokens.css` that no token and no shadcn mapping explains**, so an
   invented value can't slip in.

**Setup:** the script lives outside `src/`. `tsconfig.node.json` (from the template) gets `scripts/`
in its `include`, with `"allowImportingTsExtensions": true` and `"noEmit": true`, so the script can
import `../src/shared/identity-hues.ts` by its full name.

**Its own test**, `scripts/check-tokens.test.ts`, runs the comparison on three small fixtures:
- one matching
- one with a wrong value, which it must report
- one with a listed deliberate difference, which it must accept

**Check:**
- `pnpm check:tokens` prints nothing and exits 0.
- Change one hex in `tokens.css` and it names that token. Change it back.
- Put `check:tokens` back into `pnpm check`.

**Commit:** `feat(app): add pnpm check:tokens, comparing the code's tokens with the export`

---

## Step 6 — Density and the start-up in `main.tsx`

> **Done 2026-12-13** · `da9e8c2`. The check was run in a real Chromium through Playwright, with
> CDP touch emulation in place of DevTools' Sensors: Touch gave `data-density="coarse"` and a 44px
> `--control-height`, and no Touch gave no attribute and 36px.

**Why:** ADR-061 §5. Coarse on a coarse pointer, and a switch the gallery can use.

1. **`src/lib/density.ts`:**
   - `applyDensity()` reads `matchMedia('(pointer: coarse)')`. It sets
     `document.documentElement.dataset.density = 'coarse'` when that matches, and removes the attribute
     when it doesn't.
   - It listens for the query's `change` event (a tablet's keyboard attached or removed) and applies
     again.
   - `setDensityOverride('fine' | 'coarse' | null)` is for the gallery. While an override is set, the
     listener leaves the attribute alone.
2. **`main.tsx` calls `applyDensity()` before `createRoot(...).render(...)`**, so the first paint
   already has the right density, with nothing jumping.
3. **A test**, with `matchMedia` mocked:
   - coarse sets the attribute
   - fine removes it
   - a `change` event re-applies it
   - an override wins until it's cleared

**Check:**
- Chrome DevTools › More tools › Sensors › *Touch: Force enabled*, then reload: `<html
  data-density="coarse">`.
- Turn it off and reload: no attribute.

**Commit:** `feat(app): set data-density from the pointer before the first render`

---

## Step 7 — Poppins and `TabularNumber`

> **Done 2026-12-13** · `334dac9`. Two changes from the text below:
> - **The box is `w-2`, not `w-[8px]`.** Both are 8px at the default text size, but `w-2` is in `rem`,
>   like `text-xs`, so the box grows with the digits when someone enlarges the browser's text.
> - **The number is read from an `sr-only` copy**, and the digit boxes sit in one `aria-hidden`
>   wrapper. An `aria-label` on a plain `<span>` is ignored by some screen readers (ARIA doesn't allow
>   naming an element with no role), so the count could have been read as nothing.
>
> The test setup now runs Testing Library's `cleanup` after each test, since Vitest's globals are off.
> `App.tsx` uses `font-medium` and `font-semibold` so all three weights load; it goes in step 11.

**Why:** the one family (ADR-017 §6), self-hosted. And the fixed-width digits Poppins doesn't have
(ADR-061 §4).

1. **In `main.tsx`:**
   ```ts
   import '@fontsource/poppins/400.css'
   import '@fontsource/poppins/500.css'
   import '@fontsource/poppins/600.css'
   ```
   `--font-sans` (step 4) applies the family to `body`.
2. **`src/shared/components/TabularNumber.tsx`:**
   - It takes `value: number`, renders the digits, and wraps each in
     `<span className="inline-block w-[8px] text-center">`.
   - 8px is Poppins's widest digit at 12px (ADR-026 §2's measurements). Its only users, the count chip
     and the composer's count, are both at 12px (`type.meta`).
   - A screen reader must hear the number once, not digit by digit: the outer element carries
     `aria-label={String(value)}`, and the digit spans are `aria-hidden`.
3. **Tests:**
   - `1` and `8` render the same width of boxes
   - `1234` renders four boxes
   - the accessible name is the whole number

**Check:**
- In the Network panel, three `poppins-latin-*.woff2` files load from `localhost:3000`, not from
  Google.
- In step 14's gallery, `<TabularNumber value={11} />` and `<TabularNumber value={88} />` are the same
  width.

**Commit:** `feat(app): self-host Poppins and add TabularNumber`

---

## Step 8 — Phosphor icons: the import path

> **Done 2026-12-13** · `2b3435d`.
> - **The result:** per-icon paths. Cold dev start, Load, in Chrome with the cache off: main entry
>   about 2.4 s (22.3 MB), per-icon about 0.75 s (3.8 MB). Use **Load**, not the status bar's *Finish*:
>   Finish jumped between 3.5 and 11 s on runs that loaded in under a second, so it isn't measuring
>   the icons. The numbers are in a comment at the top of `src/shared/icons.ts`.
> - **The rule:** one `no-restricted-imports` rule bans `@phosphor-icons/react` (and its sub-paths)
>   everywhere except `src/shared/icons.ts`, and bans `lucide-react`.
> - **Step 8.5 changes:** `lucide-react` was never installed (step 2 chose Phosphor, so `shadcn add`
>   writes Phosphor imports). There is nothing to `pnpm remove`. In step 9, a vendored file's
>   `@phosphor-icons/react` import is rewritten to `@/shared/icons`, and the rule fails the lint until it is.
> - `IconContext` comes from `@phosphor-icons/react/dist/lib/context`, re-exported by `icons.ts`.

**Why:** ADR-018 §9 warns that importing from the package's main entry can slow Vite's dev server,
because there are about 9,000 icon components behind it. This step measures it once and picks the
path.

1. **Time a cold start:** `rm -rf node_modules/.vite && pnpm dev`, with one component importing
   `{ CheckIcon } from '@phosphor-icons/react'`. Note how long the first page load takes.
2. **Compare** with `import { CheckIcon } from '@phosphor-icons/react/dist/csr/Check'`, the per-icon
   path the package exports (checked in 2.1.10).
3. **Pick one:**
   - **If the main-entry import is under a second slower,** use the main entry. It's shorter, and the
     production build drops unused icons either way.
   - **Otherwise,** use per-icon paths, and add an ESLint `no-restricted-imports` rule that blocks the
     main entry, so it stays that way.

   Write the choice and the two timings at the top of `src/shared/icons.ts`.
4. **`src/shared/icons.ts` re-exports the icons the app uses**, so a component imports
   `{ CheckIcon } from '@/shared/icons'`. The ADRs name these:
   - ADR-040 §15: `PlusIcon`, `GearIcon`, `UsersIcon`, `ArchiveIcon`, `DoorOpenIcon`, `PencilSimpleIcon`,
     `ArrowLeftIcon`, `ArrowRightIcon`, `TrashIcon`, `ArrowsOutIcon`, `KanbanIcon`, `SignOutIcon`,
     `XIcon`
   - ADR-041 §17: `CaretUpDownIcon`, `CaretLeftIcon`, `CaretRightIcon`, `MagnifyingGlassIcon`,
     `UserIcon`
   - ADR-042 §18: `CheckIcon`
   - ADR-027: `DotsThreeIcon`
   - ADR-034: `SidebarSimpleIcon`
   - ADR-032: `CircleIcon`
   - ADR-018 §9: `LockIcon` (the only one ever `weight="fill"`)
   - for the busy spinner: `CircleNotchIcon`

   Regular weight at 16px is the default (ADR-018 §9). Set it once with Phosphor's `IconContext`
   (`size: 16, weight: 'regular'`) in `main.tsx`.
5. **The Lucide rewrite rule for step 9:** every vendored shadcn file that imports `lucide-react` is
   changed to import from `@/shared/icons`. Then `pnpm remove lucide-react`, and an ESLint
   `no-restricted-imports` rule bans it.

**Check:** `pnpm lint` passes. `grep -r lucide-react src` finds nothing after step 9.

**Commit:** `feat(app): add Phosphor icons through one module`

---

## Step 9 — The shadcn components, restyled

**Why:** ADR-061's scope, *every component the ADRs restyle*. They're done in five batches; each batch
is one commit, so it can be reviewed on its own.

**Shared helpers first**, in `src/lib/styles.ts`, used by every batch:
- **`focusRing`:** `outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
  focus-visible:ring-offset-background`. A 2px ring with a 2px gap, on every focusable thing, never
  removed (ADR-018 §6, ADR-024).
- **`edgeLadder`:** `border border-border hover:border-border-hover active:border-border-pressed`.
  Hover and pressed step the edge, never fill (ADR-018 §6, ADR-051 §8 rule 1).
- **`currentRing`:** `ring-2 ring-ring ring-offset-2`, for a current row, segment or chosen option
  (ADR-051 §9).
- **`chromeTransition`:** `transition-[color,background-color,border-color,box-shadow] duration-120
  ease-linear` (ADR-018 §8). Under `motion-reduce:` it's the same, since a colour fade doesn't move
  anything.

**For every component in every batch:**
1. **Bring it in** with `pnpm dlx shadcn@latest add <name>`.
2. **Remove every `disabled:` class** (`disabled:opacity-50`, `disabled:pointer-events-none`, …).
   *Nothing in this app is disabled* (ADR-018 §5): a control you may not use is absent, and a waiting
   control is Busy.
3. **Replace every `focus-visible:ring-[3px]` / `focus-visible:border-ring` pair with `focusRing`.**
4. **Replace every `hover:bg-accent` / `focus:bg-accent` / `data-[highlighted]:bg-accent` with the edge
   ladder.** Keyboard highlight in a menu uses `data-[highlighted]:border-border-hover`.
5. **Switch its icons to `@/shared/icons`.**
6. **Add a section to the gallery** (step 14) showing it.

### 9a — Button, IconButton, Label, Input, Textarea

> **Done 2026-12-14** · `907a4ff`, with `c87d1aa` for the `.vitest/` ignore. Differences from the text below:
> - **`edgeLadderQuiet` is a second helper in `src/lib/styles.ts`.** The plan's `edgeLadder` has an
>   edge at rest, which is right for Outline. Ghost (ADR-053) and IconButton (ADR-051 §8 rule 4) have
>   *no* edge at rest, so they start from `border-transparent`. 9c's menu rows use it too.
> - **`focusRing` is `outline-hidden`, not `outline-none`.** The ring is a box-shadow, which
>   forced-colours mode (Windows High Contrast) drops; the outline stays there.
> - **Textarea padding is `calc(var(--control-padding-y) - 1px)` with `leading-5`.** ADR-042 §5's
>   (36 − 20) ÷ 2 counts the 1px edge inside the 36, and CSS adds the border on top. Measured:
>   36 / 44 at Fine / Coarse, at 1200px and at 390px (text-base's 24px line is why `leading-5`).
> - **Input and Textarea keep `text-base md:text-sm`**, not `text-sm`: iOS Safari zooms into an input
>   under 16px. No ADR settles this; the comment in each file says so.
> - **Button:** `busy` and `notSatisfied` are `cva` variants; `size` is removed; no `bg-clip-padding`
>   (it left the solid fills 1px short). A busy press calls `preventDefault()`, so a busy submit
>   button doesn't submit its form. There is no spinner under `asChild`.
> - **`currentRing` and `chromeTransition` are not in `styles.ts` yet.** Add each in the batch that
>   first uses it (9c, 9d).
> - **Tests:** `button.test.tsx` and `IconButton.test.tsx`, two things the plan didn't list. They
>   cover the busy submit, `notSatisfied`, `type="button"`, and `aria-label` being required.
> - **ESLint:** `react-refresh/only-export-components` is off for `src/components/ui/**`, since
>   shadcn's files export `buttonVariants` beside the component.
> - **The files already existed** as untracked `shadcn add` output, so they were edited in place.

`button`, `label`, `input` and `textarea`:

- **Button kinds:**
  - **`default`, the Primary:** plum fill; hover and pressed `bg-primary-hover` (ADR-024 §3).
  - **`outline`:** `bg-background`, the edge ladder (ADR-033 §6).
  - **`ghost`:** no fill, the edge ladder (ADR-053).
  - **`destructive`:** `bg-destructive`, hover and pressed `bg-destructive-hover`, replacing shadcn's
    `bg-destructive/90` (ADR-040 §8, §15). The fill is `#E11D48` (ADR-051 §8 rule 5).
  - **Remove `secondary` and `link`:** unused (ADR-051 §8).
- **Button sizes:** one height, `h-[var(--control-height)]` (36 / 44), with `px-3` (ADR-022). Text
  `text-sm` at 400 (ADR-051 §6: "Buttons and values stay at 400"; corrected in step 14), icon gap `gap-2`
  (ADR-024).
- **Busy** (ADR-018 §5, ADR-040 §8):
  - a `busy` prop sets `aria-busy`, ignores presses, and shows `CircleNotchIcon` spinning before the
    label
  - fill `bg-primary-subtle text-primary-subtle-foreground`, or on `destructive`
    `bg-destructive-subtle text-destructive-subtle-foreground`
  - under `motion-reduce` there's no spinner, only the label change (which the caller makes)
- **Not satisfied** (ADR-018 §5): a `notSatisfied` prop, `bg-muted text-muted-foreground border
  border-border`, which still runs `onClick`. Only *Delete workspace*'s typed confirmation will use it
  (`frontend-architecture.md`, *Forms*).
- **`IconButton`**, a new file in `src/shared/components/` (ADR-051 §8 rule 4):
  - a square of `size-[var(--target-min)]` (24 / 44) with a 16px icon in `text-muted-foreground`
  - `rounded-md`, no fill at rest, the edge ladder, `focusRing`
  - `aria-label` is a required prop
- **Input** (ADR-024 §4):
  - `bg-background`, not `bg-transparent`
  - `h-[var(--control-height)] px-3`, the `--input` edge, `focusRing`
  - `aria-invalid` turns the edge `border-destructive`
- **Textarea** (ADR-042 §18): Input's look plus `field-sizing-content min-h-[var(--control-height)]
  py-[var(--control-padding-y)] resize-none`, with `rows={1}` by default.
- **Label:** shadcn's as shipped, `text-sm font-medium` (ADR-051 §9).

**Commit:** `feat(app): restyle Button, Input, Textarea and Label; add IconButton`

### 9b — Skeleton, Sonner, Avatar

> **Done 2026-12-14** · `68c2598`. Differences from the text below:
> - **Avatar's `hue` prop takes the whole `IdentityHue` entry** (`IDENTITY_HUES.brick`), not
>   `{ tint, ink }`. The hex values are plain strings and React can't tell whether the page is Dark,
>   so the component sets six custom properties (`--tint-*`, `--ink-*`, `--mark-*`, Light and Dark) and
>   the project's `dark:` variant picks the pair. `hue` and `neutral` can't be given together (a type
>   union). The Unknown face is composed by the caller (`<Avatar neutral><AvatarFallback><UserIcon/>…`).
> - **Avatar has a second ring the plan's text predates:** ADR-058 §3 gives every hue avatar an inner
>   1px ring in the person's `mark`. It is `inset-ring-1`, not the ADR's `ring-1 ring-inset`: in
>   Tailwind v4 the `ring-*` utilities share one shadow variable, so `ring-1 ring-inset` would replace
>   the outer `ring-2 ring-background`, while `inset-ring-*` stacks with it. Neutral faces have none.
> - **Sonner:** `next-themes` is not installed (shadcn's wrapper adds it; removed), and the `icons`
>   object is gone but for the close glyph. The toast is `unstyled` with `classNames`, the × is `order-last` at the
>   end of the row, and it takes `edgeLadderQuiet` (ADR-051 §8 rule 4 names the toast's × as an
>   IconButton). The widths and offsets are literals: there is no `--toast-width` or `--screen-x`.
>   Only call plain `toast("…")`, never `toast.error(…)`: those bring Sonner's own icon back.
> - **Skeleton:** static, `bg-skeleton rounded-lg`, default `h-[var(--skeleton-height)] w-full`.
> - **Two things left for later, both optional:**
>   - **A real photo hides the mark ring**, since the inset shadow sits under the `<img>`. Move it to
>     an `after:` layer when a screen first shows an `avatar_url`.
>   - **The × focus ring's gap shows the page colour** inside a dark toast. A design call for step 14
>     (`focus-visible:ring-offset-toast` would match the toast's own fill).
> - **Tests:** only `avatar.test.tsx` (the Light/Dark pairs, which a swap would hide in Light). Skeleton
>   and Sonner are styling, and the gallery and step 13 cover them.

`skeleton`, `sonner` and `avatar`:

- **Skeleton** (ADR-018 §7, ADR-029): remove `animate-pulse`. The fill is `bg-skeleton`.
- **Sonner** (ADR-030 §8, ADR-044):
  - **The wrapper re-points Sonner's variables:** `--normal-bg: var(--toast)`,
    `--normal-text: var(--toast-foreground)`, `--normal-border: var(--toast)`. Confirm those
    variable names in the vendored file.
  - **The `Toaster` props:** `position="bottom-right"`, `offset` and `mobileOffset` of 16px
    (`spacing.screen-x`), `gap={8}`, `visibleToasts={3}`, `expand`, `duration={Infinity}`,
    `closeButton`.
  - **Each toast:** `width: min(358px, 100vw - 32px)`, 12px padding, 8px between the message and the
    ×, `text-sm`, `rounded-lg`, `shadow-overlay`, no border.
  - **No icons:** ADR-030 §3 says no icon and no hue.
  - **The CSP:** Sonner injects its own `<style>`, which is why `style-src` allows inline (ADR-061 §6).
- **Avatar** (ADR-025, ADR-031):
  - `size-[var(--avatar)]` (20 / 24), `ring-2 ring-background`, initials in `text-xs`
  - a `hue` prop takes `{ tint, ink }` from `identity-hues.ts`
  - a `neutral` look in `bg-avatar-neutral` for the Muted and Unknown faces
  - no negative margin: faces sit side by side (ADR-051 §9)

**Commit:** `feat(app): restyle Skeleton, Sonner and Avatar`

### 9c — DropdownMenu, Popover, Dialog, AlertDialog, Sheet

> **Done 2026-12-14** · `f8ca86c`. Differences from the text below:
> - **Menus and popovers fade in 120ms linear** (`popFade`), not 260ms: ADR-018 §8 gives 260ms only to
>   containers (the drawer, the phone sheet, the toast). Dialogs and sheets take 260ms with
>   `--ease-arrive` in and `--ease-leave` out, and a 110ms fade under reduced motion (`containerFade`,
>   `containerMotion`).
> - **`chromeTransition` leaves out box-shadow**, so the focus ring appears at once. It is now on
>   Button and IconButton (9a's files) and on the toast's × (9b's).
> - **Widths include the 1px edge outside the box:** the menu and popover are 226px (224 inside), and
>   the dialogs are `min(450px, 100vw − 30px)`, which is 358 inside at a 390px screen (ADR-040 §2, §7).
>   The plan's 224 and 448 were the inside widths.
> - **DropdownMenu keeps only what ADR-040 uses:** no separators (A12), and no checkbox, radio,
>   shortcut or submenu items. Popover keeps only Trigger and Content.
> - **Rows take the edge ladder on Radix's `data-highlighted`**, not `:hover`, so the keyboard and the
>   pointer agree. The `destructive` row uses `text-destructive-text` with no fill.
> - **Sheet sides:** `bottom` (the phone menus: rounded top corners, a top edge, shadow), `full` (the
>   phone forms: no edge, no shadow) and `left`/`right` (for 9e's sidebar; the caller sets the width).
>   Default `side` is `bottom`. The × is an `IconButton` in `text-foreground`. `SheetBody` scrolls, so
>   the head and the × stay put; menu sheets pass `px-1` to it so the rows sit at 17px.
> - **AlertDialog:** `AlertDialogAction` and `AlertDialogCancel` take Button's props, nested as
>   `Primitive.Action asChild > Button`. Radix closes on every press, so a screen that waits for the
>   server calls `e.preventDefault()` on the first press and sets `busy` (ADR-040 §13); a test covers it.
>   The title is **not clamped** (no `line-clamp`; `wrap-break-word` only): it names what is deleted
>   (ADR-040 §12), and names go up to 255 characters. A test keeps the clamp from coming back.
> - **Button:** with `asChild` it now passes exactly one child to the Slot. 9a also passed the empty
>   spinner slot, which crashed `<Button asChild><a/></Button>`. A test covers it.
> - **Shared classes live in `styles.ts`:** `overlaySurface`, `scrimOverlay` and `dialogSurface` (the
>   form dialog and the confirmation are one shape, ADR-042 §1), beside the motion helpers.
> - **Tests:** `overlays.test.tsx`, which the plan didn't list: focus on Cancel, the busy flow, no ×
>   and no outside close on Dialog, the Sheet edges and scrolling, `data-highlighted` and
>   `data-variant` on menu rows.
> - **For step 14:** in Dark, the Outline *Cancel* (`bg-background`, #0C0A09) is a darker block on the
>   dialog's #1C1917 surface. ADR-033 §6 asks for that fill, so it isn't a bug, but look at it in the
>   Dark gallery review.

`dropdown-menu`, `popover`, `dialog`, `alert-dialog` and `sheet`:

- **DropdownMenu** (ADR-040 §15):
  - the content: `w-[224px] p-1 gap-1 bg-popover border shadow-overlay rounded-lg`
  - items: `rounded-md`, the edge ladder (with `border-transparent` at rest), `text-sm`
  - defaults `align="end"` and `sideOffset={4}`
- **Popover:** the menu's surface. The presence list uses `w-[224px]` (ADR-043).
- **Every overlay** (Dialog, AlertDialog and Sheet): `bg-scrim`, replacing `bg-black/50` (ADR-034 §14,
  ADR-040 §15).
- **AlertDialog** (ADR-040 §7, §15):
  - `w-[min(448px,calc(100vw-32px))] p-6`
  - its first focus on *Cancel*
- **Dialog** (ADR-042 §18):
  - `w-[448px] p-6`
  - `showCloseButton={false}` by default
  - `onInteractOutside` prevented, so pressing outside does nothing
- **Sheet** (ADR-040 §9, ADR-042 §2):
  - the `bottom` side for the phone menus
  - a full-height variant for the phone's forms
  - the close glyph from `@/shared/icons`
- **Motion** (ADR-018 §8): open and close take 260ms, `--ease-arrive` in and `--ease-leave` out, and a
  110ms cross-fade under `motion-reduce`.
- **Not built here:** `FormFrame` itself (the switch between Dialog and Sheet at 640) comes with the
  first form.

**Commit:** `feat(app): restyle the menus, popover, dialogs and sheets`

### 9d — Select, Command, Calendar, RadioGroup, Tabs

> **Done 2026-12-14** · `f396395`. Differences from the text below:
> - **No `currentRing`.** ADR-051 §9 keeps the focus ring *outside* a focused current item's plum edge; it
>   doesn't make a chosen item wear a ring, and one at rest would read as keyboard focus. The chosen
>   look is plum text and a 1px plum edge (ADR-041 §7, ADR-042 §8, §10); `focusRing` covers focus.
>   RadioGroup's checked circle is a plum edge and a plum dot, no ring. **This reverses the plan's line
>   "The chosen option uses `currentRing`"; the user approved it on 2026-12-14.** A focused chosen radio
>   still gets the ring outside its plum edge from `focusRing`, which is what ADR-051 §9 asks for.
> - **Tabs: the current tab's words are `text-foreground`, not plum** (ADR-057 §1). Only the 2px
>   underline is plum. It is `border-b-2 border-primary` on the trigger, and `-mb-px` on the trigger
>   moves it down over the row's 1px `border-b` rule. The list has no `items-center` for that reason
>   (centring would split the 1px overlap). The `variant` prop and `tabsListVariants` are gone; vertical
>   orientation is gone too.
> - **The chosen Select item and the current Command item win over the highlight's edge**
>   (`border-primary!`). Radix opens a Select with the chosen item highlighted, so without `!` the
>   hover-step edge could win depending on CSS order. Checked in the built CSS that both rules exist.
>   Seen in Chromium at rest; not yet seen with the chosen item highlighted and hovered (step 14).
> - **Select:** no check glyph, no scroll-up/scroll-down buttons (no ADR draws them; the list still
>   scrolls), no separator (ADR-040 A12), no `size` prop. The trigger is `w-full` like Input, and the
>   content defaults to `position="popper"`, `sideOffset={4}` (the menus' 4px, ADR-040 §2) at least as wide
>   as the trigger. Radix sets `aria-selected` only on a *focused* chosen item, so tests find it by
>   `data-state="checked"`.
> - **Command:** only `Command`, `CommandInput`, `CommandList`, `CommandEmpty` and `CommandItem`. Gone:
>   `CommandDialog` (and with it the `dialog` import), groups, separators, shortcut, and the
>   `input-group.tsx` that `shadcn add` brought (deleted). The Command has **no surface** of its own:
>   the picker brings the menu's, laid in the flow (ADR-041 §6, §17). The list has **no max-height**: on
>   a phone nothing inside the drawer scrolls on its own (ADR-041 §13), so the picker reads the existing
>   `--list-max-height` (`tokens.css`, ADR-062) with `max-h-[var(--list-max-height)]` where it needs it; it
>   doesn't set the variable. cmdk's `data-selected` is the keyboard highlight and takes
>   the ladder's hover step; `current` (a prop, sets `data-current`) is the plum chosen row. Rows have no
>   focus-visible ring, since focus stays in the input; the highlighted *current* row gets the ring
>   outside its plum edge by hand (fix 2 below).
> - **Calendar:** `react-day-picker` **10.0.3** (what `shadcn add` installed; `cmdk` 1.1.1 came with
>   it, and `date-fns` too, which was then removed again: react-day-picker lists it itself). `fixedWeeks` and `showOutsideDays={false}` are set *after* `{...props}`, so a
>   caller can't turn them off; `disabled` isn't passed and nothing styles it. No dropdowns, ranges, week
>   numbers or `buttonVariant`. **`aria-current="date"` did not come built in**: DayPicker sets
>   `data-today` on the cell only, so `CalendarDayButton` sets it from `modifiers.today`.
>   `aria-selected` is on the `gridcell`, not the button. The day button is a plain `button`
>   (shadcn's used `Button`; ADR-041 §9 gives a day its own look). The month name is left, the two
>   `IconButton`s are at the head's right, and the labels are fixed English, *Previous month* /
>   *Next month* (ADR-041 §14), replacing DayPicker's own.
> - **The weekday row keeps DayPicker's default `cccccc` ("Mo Tu We …")**, not one-letter initials.
>   The plan's 9d text never says "initials"; the conflict is inside ADR-041: §9 says "weekday
>   initials", §14's wordings spell out *Mo Tu We Th Fr Sa Su*. §14 gives the exact wording and §9 only
>   describes it, so *Mo Tu We* stays.
> - **`weekStart(locale)`** is in `src/lib/week-start.ts`. The Calendar uses `locale?.code`, then
>   `navigator.language`; a caller's own `weekStartsOn` wins.
> - **Selected day:** `text-primary inset-ring-1 inset-ring-primary`, no fill. The day also has the
>   transparent border of the edge ladder, so a hovered selected day shows the hover edge and the plum
>   inset ring side by side (2px). ADR-041 §17 asks for the inset ring; look at it in step 14.
> - **RadioGroup:** the circle is `size-4`, `border-input`, `focusRing`; the dot is the Indicator itself
>   (`size-2 bg-primary`). shadcn's enlarged hit area (`after:-inset-*`) is removed: the Choice row will
>   be the target. The group's `gap-3` is shadcn's, left for *Create a board* to set.
> - **Seen in Chromium (Light and Dark) on a throwaway page, not kept.** It found two bugs, fixed:
>   DayPicker v10 renders `nav` *beside* the month, so `relative` is on `months`, not `month`; and the
>   Select's 4px padding is on the `Viewport` (which clips), since on the content the focus ring around
>   the highlighted chosen item was cut at the sides.
> - **Tests:** `week-start.test.ts` (Intl faked: `getWeekInfo` 1/7/6 → 1/0/6, Safari's `weekInfo`, none →
>   Monday) and `pickers.test.tsx` (selected day: `aria-selected` and no `bg-*`; today: one
>   `aria-current="date"`; a past day not disabled; the chosen Select item has no svg; the Calendar keeps the same buttons and focus when its parent
>   re-renders; the highlighted current Command row carries the ring classes).
> - **Fixes after the review of the staged 9d:**
>   1. **Calendar's components are at module level** (`calendarComponents`, with `CalendarDayButton`
>      passed directly), merged with the caller's. Made inside render they were new types each time, so
>      every day and arrow was rebuilt and focus fell to `<body>`. The test failed before the fix.
>   2. **A highlighted current Command row wears the ring** (`data-[selected=true]:data-current:ring-2`
>      with `ring-ring` and a 2px `ring-offset-background`), since it never takes real focus (ADR-051 §9).
>      `CommandList` has `-m-1 p-1`, so its scroll box doesn't clip the ring (it cut the top and both
>      sides); the rows don't move. Seen in Chromium, Light and Dark: the ring shows on all four sides, and
>      the rows line up with the input. cmdk highlights the first row on open, so when the current assignee
>      is first, the ring shows at once: correct. **For step 14:** on the first row the ring's top meets
>      the input's lower edge, since the gap between them is 4px; look at it in Light and Dark.
>   3. **`menuRow` in `styles.ts`**, used by DropdownMenuItem, SelectItem and CommandItem. The row's 1px
>      inset question (17 vs 16) is for step 14, and now decided in one place.
>   4. The day button uses `edgeLadderQuiet`. 5. `w-fit` only on `classNames.root`.
>   6. `SelectGroup` and `SelectLabel` deleted. 7. `date-fns` removed from `package.json`; the build and
>   the tests pass without it.
> - **The overwrite prompts** for `button`, `input`, `textarea` and `dialog` were answered No; their
>   diffs are empty. The `dialogSurface` comment already read "15px each side on a phone (16, less the 1px
>   edge)", so the carry-over needed no edit.

`select`, `command`, `calendar`, `radio-group` and `tabs`:

- **Select and Command items:** the menu's rows, with the edge ladder instead of `bg-accent`
  (ADR-051 §8 rule 1, ADR-041 §17).
- **Calendar** (ADR-041 §9, §10, §17):
  - days `size-[var(--control-height)] rounded-md`, the edge ladder
  - the selected day `text-primary` with a 1px inset `ring-primary` and no fill
  - today `font-semibold`, with no `bg-accent`
  - `fixedWeeks`, `showOutsideDays={false}`, nothing disabled
  - `weekStartsOn` from the locale
  - the arrows are `IconButton`s
  - keep whichever `react-day-picker` version `shadcn add calendar` installs
- **RadioGroup** (ADR-042 §8, §10): the Radix primitive, restyled. The chosen option uses `currentRing`.
  The colour swatches themselves come with *Create a board*.
- **Tabs** (ADR-057 §1, §13):
  - an underline, not a filled track
  - the current tab has plum text and a 2px plum line under it, drawn as a `border-b-2` (ADR-036:
    borders, not inset shadows)
  - the URL wiring (`?view=archived`) comes with 2.4

**Commit:** `feat(app): restyle Select, Command, Calendar, RadioGroup and Tabs`

### 9e — Sidebar

> **Done 2026-12-15** · `155a457`. Differences from the text below:
> - **No `uiStore` yet (step 11).** `SidebarProvider` keeps shadcn's `open` / `onOpenChange` / `defaultOpen`
>   (default `true`), so the caller owns the remembered state. The cookie code is gone. **Step 12 item 4
>   gains the wiring line** (below).
> - **No tooltip.** *Hide sidebar · Ctrl + \* (ADR-034 §9) needs a Tooltip, and no step restyles one. The
>   `tooltip` prop is gone from `SidebarMenuButton` (it served only the icon-strip mode ADR-034 §3
>   rejected), and so is `TooltipProvider`. **The trigger's tooltip comes with the app bar (2.4).**
> - **Width and breakpoint.** `--sidebar-width: 240px` is read from `tokens.css` (`w-(--sidebar-width)`);
>   the `SIDEBAR_WIDTH*` constants and the `style` props that would have made the variable refer to itself
>   are deleted. The breakpoint is `useMediaQuery("(min-width: 64rem)")` in `src/shared/hooks/`, built on
>   `useSyncExternalStore`, so the first render is already right. **It is `64rem`, not `1024px`:** that is
>   Tailwind's `lg` exactly (`theme.css`), and a `rem` in a media query follows the browser's default text size.
>   At "Large" (20px) `lg` starts at 1280, so a `1024px` query would have drawn the column from 1024 while
>   `lg:` classes hid it, and nothing was reachable. **The `hidden lg:block` / `lg:flex` gates are deleted:**
>   the code already picks the branch, so one place decides.
> - **Shortcut** is Ctrl or ⌘ + `\` at every width. **ADR-034 §9's "does nothing during a drag" is not built**: there is
>   no drag state yet. **For the drag-and-drop step:** make the handler return early while `uiStore` holds a drag.
> - **The trigger** is an `IconButton` with `SidebarSimpleIcon`, in `text-foreground`, labelled *Hide sidebar* /
>   *Show sidebar* from `open` (1024 up) or `openMobile` (below), with `aria-expanded`, `aria-controls` (an
>   `id` on the desktop `<nav>` and on the mobile `SheetContent`) and `aria-keyshortcuts="Control+\ Meta+\"`.
> - **Hidden means hidden:** the desktop `<nav aria-label="Sidebar">` is `inert` while collapsed.
> - **Below 1024** it is our `Sheet`, `side="left"`, no ×, named *Sidebar* by an `sr-only` `SheetTitle`. Focus
>   opens on the `aria-current="page"` row. **Radix returns focus only to a `Dialog.Trigger`, and the trigger
>   here is outside the sheet**, so `onCloseAutoFocus` focuses `BAR_TRIGGER`, the trigger inside
>   `SidebarInset` (ADR-034 §9 names *the button*), not whichever comes first in the page and not whatever had
>   focus before. **The caller must keep a trigger inside `SidebarInset`.**
> - **From 1024 up, focus follows the button** (ADR-034 §5: it is one spot on screen but two elements, the
>   column's and the app bar's). Hiding makes the column `inert`, which would drop focus on `<body>`, so a
>   toggle from inside the column hands focus to `BAR_TRIGGER`, and showing from the bar's button hands it to
>   the column's (`COLUMN_TRIGGER`). The toggle records the target and an effect on `open` moves focus.
> - **The shortcut is guarded:** it ignores a held key and `defaultPrevented`, and never acts from inside
>   another `role="dialog"` / `alertdialog` (ADR-034 §4: nothing opens the panel from inside another layer),
>   except the panel's own, where it still closes it.
> - **The panel starts closed each time the width crosses 1024** (ADR-034 §4): `openMobile` resets when
>   `isMobile` changes, in render. shadcn kept it, so a panel opened at 900 came back open after a widen and a
>   narrow.
> - **Motion:** the column slides with a `transform` (`ease-arrive` in, `ease-leave` out; reduced motion is a
>   110ms opacity fade); the spacer has no transition; `SidebarInset` glides with a FLIP `animate()` in a
>   layout effect, comparing against the last `open` (so it skips the first render, a resize across 1024, and
>   reduced motion). **A second press mid-glide** reads the content's current offset, cancels the running
>   animation and starts from `(±w) + offset`, so it reverses from where it is, as the column does.
>   `overflow-x-clip` is on the provider's wrapper.
> - **Kept only** what the text lists. `Sidebar` has no `side`/`variant`/`collapsible` props any more, only
>   `className` and `children`: below 1024 any other prop would have vanished, so none is accepted until one
>   is needed. `SidebarMenuItem`, `SidebarGroupLabel` and `SidebarMenu` lost their `data-sidebar` and
>   `group/menu-item` hooks. `SidebarGroupLabel` has no `asChild`.
> - **Rows** use `${menuRow} ${edgeLadderQuiet}` (the shared helper, not the edge written out again) and
>   `[&_svg:not([class*='size-'])]:size-4`, as DropdownMenuItem, SelectItem and CommandItem do, so a caller's
>   own `size-*` wins. `SidebarMenuButton` is added to `menuRow`'s comment in
>   `styles.ts`. **`[&_svg]:shrink-0` is also on the button, and `shrink-0` on `SidebarHeader`**, which the text
>   didn't list: found in the browser, a long name squashed its icon to a few pixels.
> - **The new shadcn files `tooltip.tsx`, `separator.tsx` and `hooks/use-mobile.ts` were deleted.** The
>   overwrite prompts for `button`, `input`, `skeleton` and `sheet` were answered No; their diffs and
>   `index.css` are unchanged.
> - **Tests:** `sidebar.test.tsx` (14) and `useMediaQuery.test.tsx` (1), 15 in all; the plan's 9e text lists
>   none, so the brief's list was the spec. The brief's cases are covered. Beyond them: the glide's keyframe,
>   ease and restart (it sets `--sidebar-width` and the two eases itself, since jsdom can't read `:root`, and
>   restores the `animate` stub), the held key, the three focus hand-offs, `aria-controls` below 1024, the
>   guard, the panel's own shortcut, and the reset on a resize. Each of the guard, the reset and the hand-off
>   was broken on purpose and the right test failed.
> - **Seen in Chromium** on a throwaway page (deleted), Light and Dark: hide/show by button and shortcut with
>   the content gliding (an `animate()` of 260ms and the right ease, no horizontal overflow); reduced motion
>   (sidebar 110ms fade, content in one step); at 390 the panel slides over the dimmed page; the focus ring
>   on a row isn't clipped. After the fixes: at 1023 wide the panel is used and no column exists, at 1024 the
>   column is drawn (the gap is 240); keyboard only, Tab to *Hide sidebar* and Enter puts focus on the bar's
>   button, Enter again returns it to the column's, and Ctrl+\ from a row lands on the bar's; a double press of
>   Ctrl+\ 110ms apart reverses smoothly (the biggest step between frames was 13px, no 240px jump); below 1024,
>   Escape returns focus to the bar's button, after a click and after the shortcut. Not seen: a larger default
>   text size (`64rem` was reasoned from `theme.css`, and checked only at the default 16px).
> - **For later:** the *Skip to content* link (ADR-034 §9) is step 12's. Closing the panel when you pick a
>   board or workspace (ADR-034 §4) is the caller's `setOpenMobile(false)`. In the gallery (step 14), look at the
>   ring on the first row against the *Your boards* label: the label has no spacing of its own (24 above, 4
>   below belong to the caller).

`sidebar`:

**Five changes** from shadcn's version (ADR-034 §14):
1. **Width:** `SIDEBAR_WIDTH` and the mobile width are `var(--sidebar-width)` (240px; a variable,
   because the vendored component reads it, ADR-051 §8 rule 3).
2. **Shortcut:** `SIDEBAR_KEYBOARD_SHORTCUT` is `\`.
3. **Remembering the open state:** in `localStorage` through `uiStore.sidebarOpen`, read inside
   `try`/`catch`, not the `sidebar_state` cookie. Remove the cookie code.
4. **Breakpoint:** the sheet below **1024**, not 768. A `useMediaQuery('(min-width: 1024px)')` hook in
   `src/shared/hooks/` replaces `useIsMobile` for the sidebar only.
5. **Icon:** the trigger's icon is `SidebarSimpleIcon`.

**Also:**
- **Rows** (`SidebarMenuButton`):
  - the edge ladder instead of `--sidebar-accent`
  - the current row is `bg-sidebar-current` with plum text and a plum edge (ADR-034 §10.3, ADR-053)
  - `SidebarRail` is not used
- **Motion:** sliding takes 260ms. From 1024 up, the content glides with it by a width change plus a
  `transform`, not a width animation (ADR-034, handoff appendix), and moves in one step under
  `motion-reduce`.

**Commit:** `feat(app): restyle the Sidebar to ADR-034`

**Check for all of step 9:**
- `pnpm check` passes.
- `grep -rn "disabled:" src/components/ui` finds nothing.
- `grep -rn "bg-accent\|ring-\[3px\]\|lucide-react" src` finds nothing.
- Each component shows in the gallery (step 14).

---

## Step 10 — Brand: `Logo`, `BoardMark`, the icons and the manifest

> **Done 2026-12-15** · `279ae46`. Differences from the text below:
> - **`Logo`'s `size` is the type `32 | 28 | 20 | 16`**, so nothing below 16 compiles and no clamping is
>   needed. **At 20 and 16 it returns the straight mark alone, with no name** (ADR-049 §5: the lockup needs a
>   mark of 24 or more), as a bare `<svg>`. A link around a small Logo has no name from it and needs an
>   `aria-label`; at 32 and 28 the name labels the link.
> - **The name:** `text-xl` at 32 (20/28), and `text-[17.5px]/7` at 28, so the sidebar row is exactly the
>   mark's 28 whatever line height its container has (ADR-049 §7, 147 × 28). Letter spacing 0, not the page
>   title's `tracking-[-0.2px]`. Colours are `fill-logo-still`, `fill-logo-moving` and `text-logo-name`.
> - **`BoardMark` takes `hue: IdentityHue`**, the whole entry, as `Avatar` does, not a `HueName`. Dark works
>   as in `avatar.tsx`: `--mark-light` and `--mark-dark` in `style`, and
>   `fill-[var(--mark-light)] dark:fill-[var(--mark-dark)]`. No theme read in JS.
> - **The straight mark's geometry is written twice**, in `Logo` and `BoardMark`, each citing ADR-049 §2.
> - **The check's gallery** was a temporary render in `App.tsx`, since reverted. In Dark, the logo's still cards
>   turned to `#D6C7EE`; the BoardMark's Dark rule is in the built CSS. **Not looked at yet, for step 14:**
>   BoardMark in Dark by eye, the Logo beside the file's *Brand* page, and the favicon in a real tab.
> - **The manifest check** read the first byte (`{`): the dev server answers a missing file with
>   `index.html` and a 200, so "it loads" proves nothing.

**Why:** ADR-049, ADR-050, ADR-053 §2, and `frontend-architecture.md` › *The logo and the brand files*.

1. **Copy into `collabotask-frontend/public/`:**
   - from `brand/`: `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`
   - from `brand/illustrations/`: `login.svg` and `register.svg`, into `public/illustrations/`

   Not `brand/illustrations/source/`: those are the user's originals, not shipped.
2. **`public/manifest.webmanifest`:**
   ```json
   {
     "name": "CollaboTask",
     "short_name": "CollaboTask",
     "start_url": "/",
     "display": "browser",
     "theme_color": "#FFFFFF",
     "background_color": "#FFFFFF",
     "icons": [
       { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
       { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" },
       { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
     ]
   }
   ```
3. **`index.html` `<head>`:** the four links exactly as `frontend-architecture.md` lists them.
4. **`src/shared/components/Logo.tsx`:**
   - the mark as an inline SVG, its fills `var(--logo-still)` and `var(--logo-moving)`, `aria-hidden`
   - the name as real text, *CollaboTask*, Poppins 600 in `var(--logo-name)`
   - a `size` prop:
     - `32`: a 20px name
     - `28`: a 17.5px name
     - below 24: the straight version, never below 16
   - the gap is `gap-2`
   - **Take the paths from `brand/logo-mark.svg`** (and the straight mark's from `favicon.svg`), not
     from memory. ADR-049 §2 and §5 say which is which.
5. **`src/shared/components/BoardMark.tsx`:**
   - the straight mark as three `<rect>`s in a hue's `mark` tone, `aria-hidden`
   - a `hue` prop and a `size` prop (16 or 20)

**Check:**
- The tab shows the favicon.
- `http://localhost:3000/manifest.webmanifest` serves the JSON.
- In the gallery, the Logo at 32, 28 and 20 matches the file's *Brand* page, and in Dark its colours
  turn to the Dark values.

**Commit:** `feat(app): add the logo, the board mark and the brand files`

---

## Step 11 — The shared plumbing: `lib/`

> **Done 2026-12-15** · `5c3a94e`. Differences from the text below (the items are corrected to match):
> - **`VITE_WS_URL=ws://localhost:8080/ws`.** The backend serves the WebSocket outside `/api/v1`
>   (`router.go`); the docs were corrected in `9af05b5`, and it stays unversioned.
> - **`App.tsx` and the smoke test are kept**, because `main.tsx` still imports `App`. Step 12 deletes them
>   when it rewrites `main.tsx` (item 6 there).
> - **Queries never retry a 4xx**, and retry anything else once, so a 401 reaches the sign-in redirect
>   without a 1s delay. Mutations' `retry: 0` is written out.
> - **The 401 handler also skips `/auth/` calls:** a wrong password is a 401 (`ErrInvalidCredentials`), and
>   would otherwise open the app onto 2.13 after the right one. Login must clear the flag and the cache
>   (`63a5d30`, `frontend-architecture.md` › *Session expired, 2.13*).
> - **`safeNext(value: string | null)`** resolves the value with `new URL` against the page's origin and
>   compares origins, inside a `try`/`catch`: a text rule lets `/<tab>/evil.com` through, and `new URL`
>   throws on `//[`.
> - **`uiStore`** saves only `sidebarOpen` (`partialize`), through a `safeStorage` wrapper: Zustand's
>   `persist` saves after every `set` and doesn't catch a failed save, so a throwing `localStorage` would
>   have made `setSessionEnded` throw inside the 401 handler. A failed read is caught by `persist` itself.
> - **`profileQuery`** in `features/auth/api.ts` holds the key and the fetch once; step 12's loader uses it.
>   `ApiEnvelope` and `User` match `http_response.go` and `auth_response.go`; `system_role` is a `string`
>   until a screen reads it.
> - **Tests** pass an `adapter` per request, with no mocking library. 102 tests.

**Why:** what every feature will use. All of it is from `frontend-architecture.md`, and none of it
fetches anything yet except the profile.

1. **`.env.example`** (committed) and `.env.local` (git-ignored; the root `.gitignore` already covers
   it):
   ```
   VITE_API_URL=http://localhost:8080/api/v1
   VITE_WS_URL=ws://localhost:8080/ws
   ```
   `src/vite-env.d.ts` types both.
2. **`src/lib/api.ts`:** the axios client exactly as `frontend-architecture.md` › *axios instance*
   shows it:
   - `withCredentials`
   - `timeout: 10000`
   - the CSRF header on every method but GET, HEAD and OPTIONS
   - 401 → `uiStore.setSessionEnded(true)`, except on `/user/profile` and on `/auth/` calls (a wrong
     password is a 401; added 2026-12-15)

   Plus the response envelope's type: the backend wraps everything as
   `{ success, status_code, message, data, error: { code, message, details } }`.
3. **`src/lib/queryClient.ts`:** one `QueryClient`. Its defaults:
   - queries retry once, and never a 4xx: `retry: (count, err) => count < 1 && !(isAxiosError(err) && err.response && err.response.status < 500)`
   - `retry: 0` for mutations, since a repeat of a refused change must not happen
   - `refetchOnWindowFocus: false`, because the WebSocket keeps data fresh (ADR-012)

   Note these in the file. They are defaults, not decisions; change them if a screen needs to.
4. **`src/lib/uiStore.ts`** (Zustand):
   - `sessionEnded` and `setSessionEnded`
   - `sidebarOpen`, persisted to `localStorage` with Zustand's `persist`, inside `try`/`catch` (ADR-034
     §6)
5. **`src/lib/wsStore.ts`** (Zustand): the state's shape only, `status: 'idle'`, `joinedRooms`,
   `presence`, with `connect()` / `disconnect()` doing nothing yet. A comment points to *WebSocket
   lifecycle* in `frontend-architecture.md`.
6. **`src/lib/safeNext.ts`:** `safeNext(value: string | null)` returns `/` unless the value starts with
   `/` and, resolved with `new URL` against the page's origin, keeps that origin; then it returns its
   path, query and hash. `new URL` is inside a `try`/`catch`. It's the open-redirect guard from
   *Session expired, 2.13*.
7. **`src/features/auth/api.ts`:**
   - `fetchProfile()`, a GET to `/user/profile` returning `data`: `{ id, email, name, avatar_url?,
     system_role }`
   - `src/features/auth/hooks/useCurrentUser.ts` reads `['profile']`
8. **Tests:**
   - `safeNext`:
     - `/workspaces/1` passes
     - `//evil.com`, `/\evil.com`, `https://evil.com` and an empty string all give `/`
   - the interceptors, against a mocked adapter:
     - a POST carries `X-CSRF-Protection: 1`, and a GET doesn't
     - a 401 on `/workspace` sets `sessionEnded`, and a 401 on `/user/profile` or `/auth/login` doesn't
   - `uiStore`: `sidebarOpen` survives a reload, and a `localStorage` that throws falls back to open
9. ~~**Delete the step 3 smoke test** and `App.tsx`.~~ **Moved to step 12** (item 6): `main.tsx` still imports `App`.

**Check:** `pnpm check` passes with the new tests.

**Commit:** `feat(app): add the axios client, query client, stores and safeNext`

---

## Step 12 — The routes, in data mode

> **Done 2026-12-15** · `8ed1979`. Differences from the text below:
> - **`HydrateFallback: () => null` sits on a pathless root route** wrapping the whole tree, written in
>   `router.tsx`, not in a lazy module. React Router 8.5.4 warns at first paint for any `lazy` route without
>   one, `/login` and the 404 included, and a lazy module isn't loaded yet then. The 404 is still outside
>   the guard.
> - **`profileQuery` has `staleTime: Infinity`.** Phase 1 has no profile edit, and sign-in and logout clear
>   the cache. Without it, `useCurrentUser` in the workspace layout fetched the profile a second time.
> - **The remembered workspace** is read and written in `lib/lastWorkspace.ts`, the one place the key
>   lives, over **`lib/safeStorage.ts`**, which `uiStore` now shares (moved out of `uiStore.ts`). The layout
>   writes it whenever `wsId` changes, not only on mount: the layout stays mounted between workspaces.
>   Clearing it comes with 2.4, as `safeStorage.removeItem`.
> - **`_index.tsx` has a `Component` that returns `null`:** without one, React Router logs *Matched leaf
>   route at "/" does not have an element or Component*. It never renders.
> - **The workspace layout:** a *Skip to content* link from 1024 up (ADR-034 §9) to `SidebarInset`,
>   which is `<main id="content" tabIndex={-1}>`; `SidebarTrigger` and `Logo size={28}` in the column's
>   top row; a second `SidebarTrigger` in the content's bar below 1024 or while the sidebar is hidden (9e
>   hands focus to it). **Placeholders inside `SidebarInset` are `<div>`s**, since it is already the
>   page's `<main>`.
> - **Lint:** `react-refresh/only-export-components` allows `loader` in `src/routes/**`.
> - **Tests:** the guard's loader (401 → redirect, 200 fills `['profile']`, a 403 is rethrown) and
>   `_index`'s (remembered, none, another user's, a throwing `localStorage`); the query client's retry rule
>   in `queryClient.test.ts` (one retry on a 5xx or a network failure, none on a 4xx). The adapter moved
>   to `src/test/adapter.ts`. 112 tests.
> - **Checked in Chromium** against the running API (signed in with `fetch` to `/auth/register` and
>   `/auth/login`): every check below passes; one `main` on a card URL; no console warnings.
> - **For the board step:** the workspace layout's `ErrorBoundary` also catches errors from the board and
>   card routes, which have none of their own, so a board error would read *This workspace can't be
>   opened.* Give the board route its own (2.12) when it starts fetching.
> - **Still open:** no screen for a backend that is down or answers 5xx on first load. The guard rethrows,
>   and React Router shows its own error page.

**Why:** ADR-061 §1 and `frontend-architecture.md` › *Route tree*. The pages are placeholders. The
guard and the redirects are real.

1. **`src/router.tsx`**, with `createBrowserRouter`. Each route is `lazy: () => import('./routes/…')`,
   and a route module exports `Component`, plus `loader` and `ErrorBoundary` where it has them:
   ```
   /login                         routes/login.tsx            placeholder: “Sign in — coming next”
   /register                      routes/register.tsx         placeholder
   (layout, no path)              routes/_authenticated.tsx   the guard
     /                            routes/_index.tsx           redirect only
     /workspaces                  routes/workspaces._index.tsx                     placeholder (2.3)
     /workspaces/:wsId            routes/workspaces.$wsId.tsx  layout: Sidebar + <Outlet/>
       (index)                    routes/workspaces.$wsId._index.tsx               placeholder (2.4)
       boards/:boardId            routes/workspaces.$wsId.boards.$boardId.tsx      placeholder + <Outlet/>
         cards/:cardId            routes/workspaces.$wsId.boards.$boardId.cards.$cardId.tsx  placeholder
   /dev/components                routes/dev.components.tsx   the gallery, DEV only (step 14)
   *                              routes/not-found.tsx        placeholder 404
   ```
2. **The guard, `_authenticated.tsx`:**
   - **`loader`:** `await queryClient.ensureQueryData(profileQuery)` (`features/auth/api.ts`, step 11).
     On a 401 it does `throw redirect('/login')`.
   - **The component:** when `uiStore.sessionEnded` is set it renders a placeholder *Session ended*
     block in place of the `<Outlet/>` (2.13 comes later); otherwise the `<Outlet/>`. It calls
     `wsStore.connect()` on mount, which does nothing yet.
   - **The guard never clears the flag.** A successful sign-in does, with `queryClient.clear()`, in Login, which comes with the
     first feature branch (`frontend-architecture.md` › *Session expired, 2.13*). Until then a reload
     clears it, since the flag isn't saved.
3. **`/`, `_index.tsx`:** its `loader` reads the remembered workspace from `localStorage` under a key
   holding the user's id (`collabotask:last-workspace:<userId>`), inside `try`/`catch`. It redirects
   there, or to `/workspaces`.
   - **It needs the user's id, so it calls `ensureQueryData(['profile'])` itself.** React Router runs a
     parent's and a child's loaders at the same time, not one after the other, so the guard's result
     isn't there yet. The two calls share one request, because TanStack Query dedupes them.
4. **The workspace layout, `workspaces.$wsId.tsx`:**
   - it renders the Sidebar (step 9e) with a placeholder body, and writes the remembered workspace on
     mount
   - it passes `uiStore.sidebarOpen` and `setSidebarOpen` to `SidebarProvider` as `open` and `onOpenChange`
     (9e keeps the provider controlled from outside)
   - its `ErrorBoundary` is a placeholder *This workspace can’t be opened.* (ADR-057 §9). The real
     403/404 handling comes with 2.4, when the route fetches the workspace
5. **The gallery route** is only added `if (import.meta.env.DEV || import.meta.env.VITE_GALLERY === 'true')`.
   - A normal production build drops it and its module.
   - `pnpm build:gallery` (`VITE_GALLERY=true vite build`) keeps it, so step 13 can check the toasts,
     dialogs and menus under the CSP. Never deploy that build.
6. **`main.tsx`** renders, in this order:
   - `<QueryClientProvider client={queryClient}>`
   - `<RouterProvider router={router} />`, imported from `react-router/dom` (v8)
   - Sonner's `<Toaster />` beside it

   and **deletes `App.tsx` and the step 3 smoke test** (moved here from step 11).
7. **A test for the guard's loader:**
   - a mocked 401 throws a redirect to `/login`
   - a mocked 200 returns, and fills `['profile']`

**Check, against the running backend** (steps 0.3 and 11.1):
- Signed out, `http://localhost:3000/workspaces` lands on `/login`.
- `http://localhost:3000/nowhere` shows the 404 placeholder **without** going to `/login`.
- **Signed in:**
  1. Open the backend's Swagger UI at `http://localhost:8080/swagger/index.html` and call
     `POST /auth/login` with a real account.
  2. The browser now holds the `token` cookie for `localhost`. Browsers share cookies across ports
     on the same host, so the app sends it too.
  3. `/workspaces` now shows its placeholder.
  4. `/` redirects to `/workspaces`.
  5. Open `/workspaces/<any id>`, then `/` again: `/` now redirects to that workspace.
- The Network panel shows `GET /api/v1/user/profile` once, with the cookie, and no CORS error.

**Commit:** `feat(app): add the route tree in data mode, with the guard and the redirects`

---

## Step 13 — The CSP in the production build

> **Done 2026-12-15** · `1e8f6f4`. Differences from the text below (the items are corrected to match):
> - **The plugin reads `config.env` in `configResolved`**, not its own `loadEnv`: Vite's own result, for the
>   right mode and env folder, with shell variables taking precedence over the `.env` files. Nothing runs at
>   config time, because Vitest loads `vite.config.ts` in serve mode, where `apply: 'build'` drops the plugin.
> - **The build fails, naming the variable,** when `VITE_API_URL` or `VITE_WS_URL` is missing, empty or not an
>   absolute URL. `localhost:8080/api` parses with `localhost:` as its scheme and gives the origin `"null"`,
>   which would have shipped `connect-src 'self' null`.
> - **The test is on `cspPolicy`, the pure function,** in `vite/csp.test.ts` under the `node` environment
>   (`tsconfig.node.json` now includes `vite/`). The plugin's hooks are proven by the built `dist/index.html`:
>   the `<meta>` is first in `<head>`, before `<meta charset>`, which stays inside the first 1024 bytes.
>   116 tests.
> - **Check 3 moved to step 14:** `/dev/components` is still a placeholder, so there is nothing to open
>   there yet. Both injections ADR-061 §6 is about were proven here without it: Sonner's `<style>` loads on
>   every page, and the sidebar below 1024 is a Radix Sheet, whose scroll lock injects its `<style>`. No
>   violation, signed out and signed in.
> - **Not yet proven:** the `ws://` origin, until the WebSocket connects (a feature step).

**Why:** ADR-061 §6.

1. **`vite/csp.ts`, a small Vite plugin.** It uses `transformIndexHtml` with `apply: 'build'`, so it
   never runs in development. It inserts a meta tag first in `<head>`:
   ```html
   <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self' http://localhost:8080 ws://localhost:8080; base-uri 'self'; form-action 'self'">
   ```
   - **`connect-src`** is built from the origins of `VITE_API_URL` and `VITE_WS_URL` at build time
     (`config.env` in `configResolved`), so a production build lists production's API. A missing, empty or
     relative value fails the build, naming the variable.
   - **`style-src 'unsafe-inline'`** is for Sonner's and Radix's injected `<style>` tags (ADR-061 §6).
     Scripts stay strict.
   - **`base-uri` and `form-action`** are two cheap extra locks: no page can change where relative
     links point, or post a form to another site.
2. **Wire it in** to `vite.config.ts`'s `plugins`.
3. **A test** of `cspPolicy(env)`: the exact policy for the `.env.example` values, production's origins
   with the paths dropped, a shared origin listed once, and a throw naming the variable for each bad value.
   The plugin's hooks are checked in the build output (check 4).

**Check:**
1. Run `pnpm build && pnpm preview`, and open `http://localhost:3000`.
2. The console shows **no** CSP violation while you navigate the placeholders signed out and signed
   in (through Swagger, as in step 12).
3. **Then the parts that inject styles:** Sonner's `<style>` is in `<head>` on every page, and below 1024
   the sidebar opens as a Sheet, whose scroll lock adds a `<style>` of its own. Neither shows a violation.
   ~~The gallery check~~ **moved to step 14** (check 4 there): the gallery is a placeholder until then.
4. `dist/index.html` has the CSP `<meta>` first in `<head>`, and no inline `<script>` (only
   `<script type="module" src=…>`).

**Commit:** `feat(app): add the Content Security Policy to the production build`

---

## Step 14 — The gallery, `/dev/components`

> **Done 2026-12-16** · `63e88e9`. Differences from the text below:
> - **States are forced with a `data-force` attribute, not a class.** Three variant overrides in `index.css`
>   (`hover`, `active`, `focus-visible`) add a `[data-force="hover" | "active" | "focus"]` branch beside the
>   real state. `hover:` keeps Tailwind's `@media (hover: hover)`, so touch screens still get no sticky hover
>   (checked in the built CSS: 7 of 7 `:hover` rules inside it). Production CSS carries the inert attribute
>   selectors; nothing outside the gallery sets them.
> - **The sections follow the file's *Components* page**, not the plan's list below: Input and Textarea (with
>   Label) → Button (with IconButton) → Avatar → Skeleton → Toasts → Tabs → Sidebar → Menus → Popover, Dialog,
>   AlertDialog and Sheet → Command → Calendar → Select → RadioGroup → BoardMark → Logo → TabularNumber →
>   Colours. The Button grid adds *Outline, Busy* and *Destructive, Not satisfied*, which the file draws.
> - **The swatches read their names from `@theme inline` in `tokens.css`**, every `--color-<name>: var(--<name>)`
>   line: 61 colours, shadcn's re-points (`--accent`, `--sidebar-*`) included. Never a hand-typed list. Each
>   chip shows its computed value in the current theme.
> - **The bar's switches undo themselves on unmount** (`.dark` removed, `setDensityOverride(null)`).
> - **The forced-open menu** is `open` + `modal={false}`, with Radix's own `onOpenAutoFocus` prevented (hidden
>   from DropdownMenu's types, passed by spread), so the page doesn't jump to it on load.
> - **Fixed in shared code, found by the gallery or the comparison with the file:**
>   1. **`menuRow` gains `shrink-0`.** In a scrolling Select, rows shrank to about 22px: the Viewport is a
>      height-capped `flex-col`, and flex items shrink by default. DropdownMenu's content is built the same way.
>      Now 36 / 44 at Fine / Coarse with 30 items, and the list scrolls.
>   2. **Button text is 400, not 500.** ADR-051 §6: "Buttons and values stay at 400"; every Button in the file is
>      400. Step 9a's text said `font-medium`; corrected above.
>   3. **The Calendar's month name is 500, not 600** (ADR-041 §9, `type.card-title`).
>   4. **A busy Outline (and Ghost) has no edge**, including on hover and press: the file's *Outline · Busy* has
>      a fill and no stroke. A test in `button.test.tsx` (117 tests).
> - **The notes earlier steps left for step 14:**
>   - **9b, the toast ×'s ring:** keeps the page-colour band (`ring-offset-background`). It was tried in the
>     toast's colour and undone: the plum ring then sat at **1.57 : 1** on the Light toast and **2.28 : 1** on
>     the Dark one, under 3 : 1, against 6.54 and 6.90 with the band. ADR-024 §2.2 paints the band in the page
>     colour on purpose. Decided 2026-12-16.
>   - **9c, the Dark *Cancel*:** `bg-background` on the dialog's surface stays, as ADR-033 §6 asks. Decided
>     2026-12-16.
>   - **9d, the current Command row's ring touching the input** (4px apart): left as the ADR draws it. **Look
>     again when the real picker is built**, with real names.
>   - **9e, the first sidebar row's ring under *Your boards*:** fine at the gallery's 4px; the label's spacing is
>     the real screen's (2.4).
>   - **7, TabularNumber:** 11 and 88 are both 16px wide.
>   - **10, Logo and BoardMark:** BoardMark matches the file's *Board mark* board in all eight hues, and was seen
>     in Dark. The Logo at 28 matches the file's sidebar header; **the *Brand* page itself was not compared.**
> - **Checks:** `pnpm check` (117 tests). The normal build holds no gallery code. Check 4 (moved from step 13):
>   under `pnpm build:gallery && pnpm preview`, a toast, a dialog, a sheet, the Select and a popover gave no
>   console message at all. The forced states compute to their tokens (Primary and Destructive hover, Outline
>   and Ghost edges). Seen in all four combinations at 1280, and Light + Fine at 390.
> - **The comparison with the file** was made in Light + Fine only, part by part from exports and the file's own
>   weights and strokes. The file wasn't switched to Dark or Coarse (a file-wide switch has failed to save
>   before); `check:tokens` proves those values match the export, and the gallery was looked at in all four.
> - **Not yet seen:** a busy Ghost while hovered (by reasoning, `cn` drops the hover edge), the chosen Select
>   item and the chosen day while hovered, the Logo beside the *Brand* page, and the favicon in a real tab
>   (step 10).

**Why:** one page to compare the code with the file's *Components* page, and to see every part in
every theme and density (ADR-061, *Also settled*).

1. **`src/routes/dev.components.tsx`:**
   - **A bar at the top:**
     - *Light / Dark* toggles `.dark` on `<html>`
     - *Fine / Coarse / Pointer* calls `setDensityOverride` (step 6)
   - **A section per part, in the order of the file's *Components* page,** each showing every variant
     and state side by side:
     - **Button:** each kind at rest, hover and pressed (forced with a `data-force` class the gallery
       adds only), Busy and Not satisfied
     - **IconButton**
     - **Input and Textarea:** empty, filled, invalid, focused
     - **Label**
     - **Skeleton**
     - **Toasts:** a button that raises one, then four to show the stack of three
     - **Avatar:** each hue, and neutral
     - **Menus:** open in place, with the open state forced
     - **Popover, Dialog, AlertDialog and Sheet:** buttons that open them
     - **Select, Command and Calendar:** the Calendar with a selected day and today
     - **RadioGroup and Tabs**
     - **Sidebar:** a small framed instance
     - **Logo:** 32, 28 and 20
     - **BoardMark:** all eight hues at 16 and 20
     - **TabularNumber:** 11 against 88
     - **The colour swatches:** every colour variable as a labelled chip with its value, so a wrong
       value is visible
2. **It's not tested and not linted for accessibility beyond the defaults:** it's a tool, never shipped.

**Check, the visual review** (this is the step you review by eye):
1. Open the gallery beside the file's *Components* page in Light + Fine.
2. Compare each part, then switch to Dark, then Coarse, and compare again.
3. Write any difference down as a fix in this step, or as a finding if it needs a decision.
4. **The CSP check moved from step 13:** run `pnpm build:gallery && pnpm preview`. On `/dev/components`,
   raise a toast, and open a dialog, a sheet, a menu and a Select. The console shows no CSP violation, and
   each looks as it does in `pnpm dev`.

**Commit:** `feat(app): add the component gallery at /dev/components`

---

## Step 15 — Close out

> **Done 2026-12-16.** Items 2–5 (the docs) were written by the Tech Lead session, at the user's choice;
> the code session ran item 1. Differences from the text below:
> - **Item 1 passed in full,** following the new README's *How to run* as written: `pnpm check` (117 tests,
>   `check:tokens` silent), `pnpm build` with no gallery code in `dist/`, and step 12's manual check under both
>   `pnpm preview` (CSP present, no console message once signed in) and `pnpm dev`. Signed in with a
>   same-origin `fetch` to `/auth/login` from the Swagger page; a local test account was registered for it.
>   The one console error, signed out, is the guard's expected 401 on `/user/profile`.
> - **The README gained two lines from that run:** `DB_PORT` when another Postgres holds 5432, and `pnpm dev`
>   and `pnpm preview` sharing port 3000.
> - **The build-log entry** lists the code commits from `git log` and what the scaffold left open.
> - **Item 6:** the branch was already on GitHub, so what remains is the pull request, after asking.
>   The `gh` CLI isn't installed on this machine.
> - **Not checked:** a production build against a deployed origin; only localhost.

1. **`pnpm check`, `pnpm build` and `pnpm preview`** all pass. The step 12 manual check passes again.
2. **`collabotask-frontend/README.md`** gets five short sections, the way `collabotask-backend/README.md`
   is the backend's front page:
   - how to run
   - the scripts
   - the env variables
   - where the tokens come from and how `check:tokens` works
   - where the gallery is
3. **`docs/build-log.md`:** an entry for the scaffold, with the commits and ADR-061.
4. **`handoff-after-design.md`:** step 4 marked done, and step 4a (CI) next.
5. **`CLAUDE.md` › `## Now`:** point to step 4a.
6. **Ask before pushing or opening the pull request.**

**Commit:** `docs: close out the app-zone scaffold`

---

## Risks and how each step handles them

| Risk | Where it's caught |
|---|---|
| A tool's newer version prompts or writes something different from this plan | Steps 1 and 2 say what to answer and what to look for; the step's check proves the result, whatever the prompt was |
| shadcn's vendored code differs from what ADR-030, ADR-034 and ADR-041 expected (variable names, sizes) | Each ADR said *confirm at scaffold time*; step 9 confirms in the vendored file, and the gallery shows the result |
| A token copied wrong | Step 5's check, on every `pnpm check` |
| A library breaks the CSP | Step 13's console check, and again every time a library is added later |
| Dark or Coarse never looked at | Step 14's review covers all four combinations; ADR-051 recorded that the file's Dark and Coarse were never looked at by eye, so this is the first look |
| The board's hue colours in Dark never looked at (ADR-052 L3) | Step 14, the BoardMark section in Dark |
