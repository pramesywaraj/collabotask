# ADR-063: The App-Zone Folder Structure — Layers, Pages, Names and Import Rules

- **Status:** Accepted (2026-12-17). Settled in a grilling session before any screen was built; built on
  the branch `refactor/frontend-structure`. **§6's open `schemas.ts` line is closed by
  [ADR-064](adr-064-the-sign-in-screens-forms-password-limit-and-return-address.md) §1** (2026-12-19): a
  library is adopted (react-hook-form + zod), so `schemas.ts` holds each form's zod schema.
- **Date:** 2026-12-17
- **Scope:** where code lives in `collabotask-frontend/src/`, how files are named, and which folder may
  import which. It **supersedes or narrows** these, and nothing else in them:
  - [ADR-011](adr-011-frontend-framework.md)'s *Supporting decisions*, the folder-structure line
    (*feature-based: `features/workspace/`, …*): features stay, but they sit under pages and never import
    each other (§1, §3)
  - [ADR-012](adr-012-frontend-state-management.md)'s routing of every frame *in the Zustand WS store
    event handler*: each feature handles its own frames (§5). The pure `applyEvent` functions, shared by
    the optimistic update and the WebSocket, stand
  - [ADR-061](adr-061-the-app-zone-scaffold.md) §1's *route modules stay one per route under
    `routes/`*: they become `app/` and `pages/` (§2)
- **Upstream edits:** none. The PRD, the stories and the SRS say nothing about folders.

## Context

The scaffold (ADR-061) left shared code in three places: `components/ui` (shadcn's parts), `shared/`
(Logo, IconButton, BoardMark, TabularNumber, `useMediaQuery`, the icons, the hues) and `lib/`. shadcn's
`components.json` pointed at a fourth, `@/hooks`. Screens lived in `routes/` under React Router's
framework-mode names (`workspaces.$wsId.boards.$boardId.tsx`), though the app runs in data mode, where
`router.tsx` holds every path and the file names mean nothing to the tool. File names mixed four styles
(`useCurrentUser.ts`, `safeNext.ts`, `week-start.ts`, `BoardMark.tsx`), five files used default exports,
and 35 imports carried a `.ts` extension while 79 didn't. Nothing checked which folder imported which.

No screen had been built, so moving every file cost a few dozen renames. The user read *Feature-Based
React Architecture That Actually Scales* (dev.to, matkarimov099) as a reference and settled each point
below in one session on 2026-12-17.

## Decision

### 1. Four layers; imports only go down

```
src/
  main.tsx                 ← stays: index.html points to /src/main.tsx
  app/                     ← router.tsx, the layouts and the redirect
  pages/                   ← one file per screen, grouped by feature
  features/<name>/         ← building blocks; never import each other
  components/  hooks/  lib/   ← shared code, flat
  styles/  test/
```

| Files in | May import | May not import |
|---|---|---|
| `app/` | anything | |
| `pages/` | features, shared code | `app/`, another page |
| `features/<x>/` | its own files, shared code | another feature, `pages/`, `app/` |
| `components/`, `hooks/`, `lib/` | each other | `features/`, `pages/`, `app/` |

A screen that needs two features is put together by its page, never by one feature importing the other.

### 2. `routes/` becomes `app/` and `pages/`

- **`app/`** holds what wraps many pages: `router.tsx`, `guard.tsx` (was `_authenticated`: the sign-in
  check, opening the WebSocket, the session-ended screen), `shell.tsx` (was `workspaces.$wsId`: the
  sidebar layout) and `index-redirect.tsx` (was `_index`).
- **`pages/`** holds page files only, each exporting `Component` and, where it has one, `loader`. They are
  grouped in folders named after the feature that owns most of the page:

  ```
  pages/
    auth/       login.tsx  register.tsx
    workspace/  workspace-list.tsx  workspace-boards.tsx
    board/      board.tsx
    card/       card-detail.tsx       ← features/card owns it, though its URL sits under the board
    errors/     not-found.tsx
    dev/        component-gallery.tsx
  ```
- **A part a page needs goes in its feature's `components/`**, or in `components/` when more than one
  feature uses it, so a page folder never mixes a page with its parts and no page needs a `-page` suffix.

### 3. What moves so features need nothing from each other

- **The signed-in user is app-wide:** `User`, `fetchProfile` and `profileQuery` go to `lib/session.ts`,
  the hook to `hooks/use-current-user.ts`. `features/auth` keeps signing in and out: the login, register
  and logout calls, their hooks, the forms and `schemas.ts`.
- **Moving a card belongs to `board`**, which owns everything on the board's surface: columns, card
  tiles, dragging. `card` owns the card's detail. `frontend-architecture.md` had put `useMoveCard` in
  `card`.

### 4. Shared code is flat, and `components/` is grouped by purpose

- **No `shared/`.** Shared code lives in `components/`, `hooks/` and `lib/`, the places shadcn's
  `components.json` already names.
- **`components/ui/` is shadcn's alone**, the folder its CLI writes into; a part of ours there could be
  overwritten by `shadcn add`. Our parts go in folders named for their purpose: `common/` today, `forms/`
  with Login and Register, and so on.
- **A folder is created with its first file; no file sits directly in `components/`.** `common/` holds
  only what fits no clearer group: when three or more of its files share a purpose, they move into their
  own folder.
- Today: `IconButton`, `Logo`, `BoardMark`, `TabularNumber` and `icons.ts` go to `components/common/`;
  `identity-hues.ts` goes to `lib/`.

### 5. Each feature handles its own WebSocket frames

- **`lib/ws-store.ts` delivers messages:** the connection, the rooms, presence, and `subscribe(fn)`, which
  returns an unsubscribe.
- **A feature subscribes while its view is open,** for example `features/board/hooks/use-board-events.ts`,
  and applies its own pure functions to its own cache keys. It subscribes **before** joining the room, so
  no frame arrives unheard. The board's listener also keeps the name-tag map and handles
  `ACCESS_REVOKED` (clear, navigate, toast). The card dialog adds its own listener if it needs live
  updates.
- A room is joined only while the board view is open, so frames arrive exactly when their listener exists.

### 6. A feature folder

```
features/<name>/
  api.ts        ← the axios calls and the query objects (key + fetch together, as profileQuery is)
  types.ts      ← the feature's data shapes
  schemas.ts    ← form validation, if the Login branch adopts a library for it
  hooks/        ← useQuery / useMutation wrappers, with the optimistic update and its rollback
  components/   ← the feature's own parts
```

- **Each is created with its first file.** A file becomes a folder (`api/`, `schemas/`) when it passes
  about 150 lines or one part needs its own test file.
- **`api.ts`, not `services/x.service.ts`:** the calls hold no logic, so a folder and a suffix buy nothing.
- **No `index.ts` barrel.** Pages and `app/` import a feature's files directly. Through a barrel, Vite's
  dev server loads every file the barrel names, and a lazy page's chunk can pull in the whole feature;
  [ADR-018](adr-018-state-vocabulary.md) §9 measured the cost with Phosphor (2.4 s against 0.75 s).
  The boundary a barrel would guard is §1's, which ESLint checks. `components/common/icons.ts` stays,
  since each line points at one icon's own path.
- **Tests sit beside the file they test.**

### 7. Names, exports and import paths

- **Kebab-case for every file and folder** (`icon-button.tsx`, `use-current-user.ts`). Names inside the
  code keep React's and JavaScript's habits (`IconButton`, `useCurrentUser`). **No type suffixes**
  (`.service`, `.schema`, `.hook`); only `.test` stays, which Vitest reads. A macOS disk ignores case
  and CI's Linux doesn't, so all-lowercase names rule out an import that works locally and fails in CI.
- **Named exports only in `src/`.** A name then reads the same everywhere it's used, renames and
  auto-imports reach every importer, and pages need named `Component` and `loader` anyway. Config files
  outside `src/` keep the default export their tools require, and packages that only offer a default
  (`axios`) are imported as they are.
- **Import paths have no extension,** as shadcn writes them.
- **`@/` everywhere; `./` only for a file in the same folder.** `../` goes.

### 8. Enforced, without a plugin

- **ESLint's `no-restricted-imports`** carries §1's table. `eslint.config.js` reads `src/features/` and
  writes one block per feature, allowing `@/features/<own>/…` and refusing every other `@/features/…`, so
  a new feature is covered without editing the config. The same rule refuses `../` and `.ts`/`.tsx`
  endings.
- **`no-restricted-syntax`** refuses `export default` in `src/`.
- **A one-line check in `pnpm check`** fails when a file or folder under `src/` has a capital letter in
  its name. CI runs it from step 4a.

## Options considered

- **The screen inside its feature** (`features/board/board-page.tsx`, no `pages/`). One folder fewer, but
  a screen that needs two features makes one feature import another, and the rule that keeps that safe
  (*down the chain workspace → board → card, through a front door*) depends on everyone knowing the
  chain. *Features never import each other* is one rule ESLint checks.
- **`app/routes/` as the composition layer**, as bulletproof-react does. The same layering, but it keeps
  building screens in a folder named for routing, which was the confusion that started this.
- **Pages named after their URL** (`workspaces.tsx`, `workspace.tsx`). Closer to `router.tsx`, but the two
  names differ by one letter; named for what they show, grouped by feature, they read clearly.
- **`shared/` as one home for all shared code** (`shared/components/ui`, `shared/hooks`, `shared/lib`).
  The top level would read as four layers, but shadcn would need its aliases moved, paths grow, and the
  ESLint rule works the same either way.
- **Our parts directly beside `ui/`**, shadcn's default. Fine for four files, but it groups nothing by
  purpose as forms and lists arrive.
- **One router for every frame, in the store or in `app/`.** Either `lib/` imports features, the wrong
  way, or every new frame type means editing `app/` as well as its feature.
- **Feature barrels (`index.ts`).** A declared public face, at the dev-server and chunk cost above, guarding
  a boundary ESLint already guards.
- **Relative imports inside a feature, `@/` outside.** `../../card/api` would slip past the rule, and
  banning `../../` catches legitimate paths too.
- **The article's whole structure** (`services/`, `schema/` folders, `providers/`, `layouts/`, i18n,
  Biome). Folders with no file to hold, and tooling ADR-061 already settled.

## Downstream edits this ADR requires

1. **ADR-011, ADR-012, ADR-061:** a note on each *Status* line naming this ADR. Done.
2. **The ADR index:** a line for this ADR. Done.
3. **`frontend-architecture.md`:** the *Folder structure* tree, *WS event routing*, *Adding a new
   feature*, and `useMoveCard`'s feature. Done.
4. **`collabotask-frontend/README.md`:** the folder names it gives. Done.
5. **`CLAUDE.md` › `## Now`, `docs/build-log.md` and `handoff-after-design.md`'s step table:** this is
   step 4′, before CI. Done.
6. **The code:** the moves, the imports, the exports, the ESLint rules and the name check, on
   `refactor/frontend-structure`.
