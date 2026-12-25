# Handoff — after the design file: what comes next

**Written:** 2026-12-10 · **Updated:** 2026-12-25 (step 5 planned: [`handoff-backend-items.md`](handoff-backend-items.md))
**Repo:** `collabotask`
**Branch:** `feat/app-zone-scaffold`, made from `main` at `20b2f4f` (the merge of PR #17). Steps 3 and 4
both happen on this branch: the token export is its first commit (`7096cba`), and the scaffold follows.

## Where things stand

The Penpot design file `Collabotask App` is finished: the second design review closed on 2026-12-10
(ADR-052 to ADR-060). It has 301 tokens, the binding check is clean on all nine pages, and the file is
left in Light + Fine. **The app zone's scaffold is built** (step 4, 2026-12-16): `collabotask-frontend/`.
**Login and Register are its first screens** (step 4b, 2026-12-22). The backend is complete apart from the
items in step 5.

| Step | What | Status |
|---|---|---|
| 1 | Cleanup | **Done** 2026-12-10 |
| 2 | Merge the design branch | **Done** 2026-12-11: PR #17, merged into `main` |
| 3 | Export the design tokens into the repo | **Done** 2026-12-11: `docs/architecture/tokens/`, `7096cba` |
| 4 | Scaffold the app zone | **Done** 2026-12-16: [`handoff-app-zone-scaffold.md`](handoff-app-zone-scaffold.md), ADR-061/062, the [build log](../build-log.md) entry |
| 4′ | The app zone's folder structure | **Done** 2026-12-17: PR #19, merged into `main`; [ADR-063](../architecture/adr/adr-063-the-app-zone-folder-structure.md), the [build log](../build-log.md) entry |
| 4a | CI: one GitHub Actions workflow for both halves | **Done** 2026-12-18: PR #20, merged into `main`, with the ruleset requiring both checks; [`handoff-ci-workflow.md`](handoff-ci-workflow.md), the [build log](../build-log.md) entry |
| 4b | Playwright, the browser tests | **Done** 2026-12-23, with Login and Register: PR #23, merged into `main`, with `e2e` added to the ruleset; [`handoff-sign-in-screens.md`](handoff-sign-in-screens.md), ADR-064/065/066/067, the [build log](../build-log.md) entry |
| 5 | The backend items | **Planned** 2026-12-25: [`handoff-backend-items.md`](handoff-backend-items.md), on `feat/backend-items`. Before the screens that need them |
| 6 | `gofmt` on five backend files | **Done** (`8e14ff0`) |

The order was the user's call (2026-12-10): clean up, merge, export the tokens, scaffold. The user added step 4′, the folder structure, on 2026-12-17. Steps 4a and 4b are done; step 5 is next.

**Working rules that apply throughout** (from memory and `CLAUDE.md`): plan non-trivial work and wait
for approval before coding; never commit without being asked, and leave changes staged; commit messages
carry no `Co-Authored-By` line; ask before pushing or opening a pull request.

---

## 1. Cleanup ✅ done 2026-12-10

For the record, so nothing is redone:
- Deleted, local only (about 55 MB): the review's screenshots of other apps (`references/`), the old
  Penpot exports (`exports/`), `collabotask-backend/cov.out` and `temp_unit-test-checklist.md`.
- `.gitignore`: the line for the deleted `impeccable/` folder removed.
- `docs/build-log.md`: an ADR-by-ADR list added to the design entries.
- `CLAUDE.md` › `## Now`: cut from 57 KB to 5.5 KB. The old text is in git history
  (`git show 315165b^:CLAUDE.md`). The seven backend items were kept word for word.
- The memory index shortened from 11 KB to 5.7 KB.
- Penpot: no stray files (`Collabotask App` is the only file in Drafts, and the three
  `THROWAWAY — Coarse check` copies are in the Trash, which empties itself). The step 8 proof row on the
  Board page (*2.5 Board — at rest, lake / ochre (proof)* and its label) was deleted at the user's request.
  The Board page went from 17 top-level boards to 14.

**Kept on purpose:** the four decision pages in `docs/architecture/design-review-ux-and-look/` (ADRs
link to them); `shapes.py`, `trace.py` and `shapes.html` in `brand/illustrations/source/states/` (they
rebuild the state drawings); and the user's nine original drawings there (`*.png`, git-ignored).

## 2. Merge the design branch ✅ done 2026-12-11

`docs/frontend-design` was merged into `main` as **PR #17** (`20b2f4f`). `main` now has ADR-017 to
ADR-060, `brand/`, the ADR index and this handoff. Don't merge again.

**Also added before the merge:** `docs/architecture/adr/README.md`, an index of every ADR by area
(backend, frontend architecture, design in seven groups), with the ADRs that touch both sides. **It's
the quickest way to find an ADR.** Every new ADR adds a line to it.

## 3. Export the design tokens into the repo ✅ done 2026-12-11

**The file:** [`docs/architecture/tokens/collabotask-tokens.json`](../architecture/tokens/collabotask-tokens.json),
committed as `7096cba`, the branch's first commit. The user exported it from Penpot's Tokens panel, and it's
kept exactly as Penpot wrote it. The scaffold reads its values from this file and doesn't need the Penpot
connection.

**Checked against the live file** through the plugin (the plugin sent the live catalogue to a receiver on
`127.0.0.1:8765`, and a script compared the two token by token). Nothing differed:
- 301 tokens: `base` 61, `theme-light` 103, `theme-dark` 103, `density-fine` 17, `density-coarse` 17. Every
  name, type and value matches.
- The four themes in `$themes` turn on the same sets as in the file (`Theme` Light / Dark, `Density`
  Fine / Coarse, each with `base`), and `$metadata.tokenSetOrder` matches.
- 38 tokens keep their references, for example `{color.muted}`, or
  `{size.form-width} + {spacing.dialog-padding} * 2`.
- `color.scrim` is `rgba(12, 10, 9, 0.32)` in light and `rgba(0, 0, 0, 0.6)` in dark (ADR-034).
  `size.drawer-width` 560 (ADR-038), `size.auth-column` 560 (ADR-050), and the eight hues (brick to
  mulberry), each with `mark` / `tint` / `ink` / `ground` / `column` in both themes (ADR-052).

**How to read the file (for step 4):**
- The top-level keys are the five sets, then `$themes` and `$metadata`. Inside a set, names nest by their
  dots (`color.identity.lake.mark` is `color` › `identity` › `lake` › `mark`), and every token has `$value`,
  `$type` and `$description`.
- Typography values use Penpot's plural keys: `fontFamilies`, `fontSizes`, `fontWeights`, `lineHeights`,
  plus `letterSpacing`, `textCase` and `textDecoration`. Shadows are lists of
  `{offsetX, offsetY, blur, spread, color, inset}`.
- **`$metadata.activeThemes` and `activeSets` are empty**: the export doesn't say which theme and density
  are the default. The app starts in **Light + Fine**, as the design file does. Say so in step 4's plan.
- What becomes a CSS variable follows **ADR-051 §8**: only a value that changes with theme or density does
  (the `theme-*` and `density-*` sets, and `base` tokens that reference them). The rest come from Tailwind's
  steps. A script that generates the CSS from this JSON is optional: decide in step 4's plan.

## 4. Scaffold the app zone ✅ done 2026-12-16

> Built in steps 0–15 of [`handoff-app-zone-scaffold.md`](handoff-app-zone-scaffold.md), on
> `feat/app-zone-scaffold`. What it built, the commits and what it left open are in the
> [build log](../build-log.md) › *App-zone scaffold*. The text below is kept as it was written.

The Vite + React SPA comes first; the Astro landing page comes later. **Write a plan and wait for the
user's approval before writing code.** The plan was approved on 2026-12-12.

### Settled on 2026-12-11, before the plan

Every open question was put to the user and answered. The ones that change an earlier ADR are in
[ADR-061](../architecture/adr/adr-061-the-app-zone-scaffold.md); the rest are in
`frontend-architecture.md` › *Tooling* and *Density, digits and the CSP*. Don't reopen them.

- **What the scaffold contains:** the foundation and a running app, no screens.
  - **Tooling:** Vite, TypeScript, Tailwind, shadcn and the Router.
  - **Tokens:** Light, Dark, Fine and Coarse.
  - **Every component the ADRs restyle,** brought in and restyled: Button, Input, Textarea, Label,
    Skeleton, Sonner, DropdownMenu, Select, Command, Calendar, Sheet, Dialog, AlertDialog, Popover,
    RadioGroup, Tabs, Avatar, Sidebar, plus `IconButton`. Phosphor replaces Lucide in each.
  - **Shared pieces:** `Logo`, `TabularNumber`, the axios client, the query client, empty
    `uiStore` / `wsStore`.
  - **Routes:** the route tree with empty pages, the guard and the 404.
  - **Brand files:** copied into `public/`, with the manifest.
  - **Gallery:** a dev-only page at `/dev/components`.

  **Not in it:** Login and Register (the first feature branch), real screens, the WebSocket code,
  dnd-kit.
- **React Router data mode** (`createBrowserRouter`, `loader`, `lazy`), not framework mode: framework
  mode writes inline scripts that break the strict CSP (ADR-061 §1).
- **React 19 and Tailwind v4** (§2).
- **Colours are the file's exact hex,** each naming its Tailwind step in a comment (§3).
- **Node 24 LTS and pnpm,** pinned.
- **Token values are hand-written.** `tokens.css` and `identity-hues.ts` are written by hand,
  checked by `pnpm check:tokens` against the export, with a short list of deliberate differences.
- **Poppins comes from Fontsource.** No Poppins build has `tnum`, so `TabularNumber` gives the column
  count and the composer's count fixed-width digits (§4).
- **Density is `data-density` on `:root`,** set from `matchMedia('(pointer: coarse)')`. The gallery
  can flip it (§5).
- **A build-only `<meta>` CSP** comes from a small Vite plugin (§6).
- **Development is cross-origin:** Vite on port 3000, `VITE_API_URL` and `VITE_WS_URL`, no proxy
  (§7).
- **Tests and lint:** Vitest, Testing Library, jsdom; ESLint (`typescript-eslint`, `react-hooks`,
  `jsx-a11y`) and Prettier; `pnpm check`.
- **The manifest:** `name` / `short_name` *CollaboTask*, `start_url` `/`, `display` `browser`,
  `theme_color` and `background_color` `#FFFFFF`, plus ADR-049's icons.
- **`.impeccable/` is kept,** git-ignored. It holds the installed plugin's settings for this project.
- **CI and Playwright come later:** steps 4a and 4b below.

**Where the app goes:** `collabotask-frontend/` at the repo root, beside `collabotask-backend/`. That
name is set in `frontend-architecture.md`'s *Scope* line. The architecture is ADR-011/012/013.

### What to read, and in what order

The 44 design ADRs come to about 900 KB, more than one session can hold beside the work, so **don't
read them end to end.** Read these, which hold the code-facing parts:

1. **[`frontend-architecture.md`](../architecture/frontend-architecture.md)** (31 KB), in full. It holds
   the routing, state, data and component decisions, including those from the design ADRs (030, 034,
   037, 038, 040–044, 049, 050 and 052–057 all edited it).
2. **[ADR-017](../architecture/adr/adr-017-ui-foundations.md) §9, *Token reference*** (about 12 KB).
   It's the CSS-variable spec. Later ADRs extend it with notes under §9, so read those notes too.
3. **[ADR-051](../architecture/adr/adr-051-design-review-outcome.md) §8, *Rules for the scaffold*.**
4. **[ADR-018](../architecture/adr/adr-018-state-vocabulary.md)**, its *Downstream edits this ADR
   requires* section, item 6: the scaffold-time checklist.
5. **The appendix at the end of this file**: the code consequences of ADR-024 to ADR-050, one line each,
   recovered from the old `## Now`.
6. **The token export** from step 3, for the values:
   [`docs/architecture/tokens/collabotask-tokens.json`](../architecture/tokens/collabotask-tokens.json).
   Step 3 above says how to read it.

For any one question, use the [ADR index](../architecture/adr/README.md) to find the ADR, then read
its *Decision* section only. **Watch the names:** an ADR's *Downstream edits this ADR requires* section
lists mostly **doc** edits (annotations, the inventory, Penpot), not code. The code consequences sit in
each ADR's *Decision* section, and the per-ADR summaries are in the appendix.

### The checklist

From ADR-018's item 6 and the later ADRs:
- Override shadcn's `disabled:opacity-50` (ADR-018).
- Remove `animate-pulse` from shadcn's Skeleton (ADR-029 §6).
- Point Sonner's `--normal-*` variables at `--toast` / `--toast-foreground` (ADR-030 §8). Its
  settings: bottom right, offsets of `--screen-x`, `gap={8}`, `visibleToasts={3}`, `expand`,
  `duration={Infinity}` (ADR-044).
- Restyle shadcn's Input and Button focus rings: a 2px ring with a 2px gap, not `ring-[3px]`, and no
  `bg-transparent` on inputs (ADR-024).
- The five rules in **ADR-051 §8**: map `--accent` / `--secondary` / `--popover-foreground`; build
  variables from Tailwind's steps; only theme- or density-dependent values become CSS variables; one
  `IconButton`; the destructive fill is `#E11D48`.
- axios `timeout: 10000`.
- Confirm Phosphor's import path and default weight (ADR-018 §9). The Tailwind major is v4 and Poppins
  has no `tnum`, both settled in ADR-061.
- Copy the favicons, the manifest icons and the illustrations from `brand/` into `public/`
  (ADR-049, ADR-050; `frontend-architecture.md` lists them).
- ~~Decide about `.impeccable/`~~: kept, git-ignored (2026-12-11).
- Poppins's `tnum`: checked 2026-12-11, absent in every build, hence `TabularNumber` (ADR-061 §4).

## 4a. CI, right after the scaffold merges · done

Decided 2026-12-11, while settling step 4. The repo has no CI (no `.github/`). Add one GitHub Actions
workflow on its own small branch once the scaffold is on `main`:
- the app: `pnpm check` (types, lint, the token check, the unit tests)
- the backend, which has never had CI: `go test`, `golangci-lint` (its ADR-016 `forbidigo` rule), and
  `gofmt -l` once step 6 is done
- Playwright joins the same workflow when 4b lands.

**Ask the user first:** whether the repo is public or private (free Actions minutes), and whether a red
check should block merging. Also ask whether the integration tests (`tests/integration/`, which need Docker)
run in CI: they catch database bugs but are the slow part. CI runs on GitHub's servers, so it's outward-facing.

## 4b. Playwright, with Login and Register ✅ done 2026-12-23

> Built by [`handoff-sign-in-screens.md`](handoff-sign-in-screens.md). The question below is answered in
> [ADR-065](../architecture/adr/adr-065-the-browser-tests.md) §3: Playwright starts the API and the app, not
> Postgres. The text is kept as it was written.

Decided 2026-12-11. Add Playwright in the Login + Register branch, the first feature branch after the
scaffold. Before Login there is nothing to click through. Sign-in is the first flow it covers: the cookie,
CORS, the `?next=` return and the `_authenticated` guard. **Decide in that branch:** whether the tests start
the Go backend and Postgres themselves, or expect them running.

## 5. The backend items: one pass, its own branch

**Planned 2026-12-25: [`handoff-backend-items.md`](handoff-backend-items.md)**, on `feat/backend-items`. Planning added
items 10 to 14, and moved item 8 out: it must be done before the app is open to the public.

None of them blocks the scaffold. Each must land **before the screen that needs it is built**, not
before it is drawn. A line for each is in `CLAUDE.md` › `## Now` ›
*The backend items*; the steps and code are in the plan. The SRS is already edited. The ADR index's *ADRs that touch both sides*
table shows which ADR opened each.

| # | Item | Needed before building |
|---|---|---|
| 1 | `archived` query parameter on `GET /workspace/:id/board` | The Archived list |
| 2 | The four password rules on the server, and a 400 instead of a 500 above bcrypt's 72 bytes | **Built in 4b** (ADR-064 §7), before Register |
| 3 | A live message when a workspace is deleted: `WORKSPACE_DELETED` | 2.5 The board page |
| 4 | Stop an admin from removing the workspace owner (`ErrCannotRemoveOwner`) | The members list |
| 5 | Leaving a board sends `MEMBER_REMOVED`, joining one sends `MEMBER_ADDED`, and your other tabs are told you left | The members list |
| 6 | `actor_id` on every mutation frame | The teammate name tag |
| 7 | The workspace list carries its boards, and the `board_count` bug is fixed | 2.3 Workspaces |
| 8 | Rate limiting on the auth endpoints (ADR-064 §8; SRS §10 says what to decide) | **Not in this pass.** Opening the app to the public |
| 9 | Register's input checks answer 400, not 500, and a name's 255 limit counts characters | Nothing waits for it, but the Register form can already reach the 500 |
| 10 | Losing access keeps the connection open, plus three more connection fixes (ADR-068) | 2.5 The board page |
| 11 | A 500 hides its detail and logs it; Login stops saying *invalid credentials* when the database is down | Opening the app to the public |
| 12 | A card move reads the assignee before saving | Moving cards on the board page |
| 13 | `/ws` drops every real connection: upgrade Gin to 1.12.0 | Anything live, so 2.5 The board page |
| 14 | Every live message is `{type, payload}`, as SRS §5 says | Anything live, so 2.5 The board page |

After item 3, add 2.12's third wording, *This board's workspace was deleted.*, to the design file.

## 6. `gofmt` on five backend files · done

Fixed in `8e14ff0 chore: gofmt`; CI now enforces formatting. See
`handoff-integrity-pass-findings.md` › #3.

---

## Appendix: code consequences, ADR by ADR

Recovered from the old `CLAUDE.md` › `## Now` (`git show 315165b^:CLAUDE.md`), where each design ADR's
summary ended with what the code must do. Doc-editing notes are left out. **"§9 gains `--x`"** means
ADR-017 §9 has a note adding that CSS variable; its value is in the token export. Where a later ADR
changed one, it says so in *Later*. ADR-017 to ADR-023 and ADR-025 had no such line: their values are
in §9 itself and in the tokens.

| ADR | What the code must do |
|---|---|
| 024 | Override shadcn's Input and Button focus classes (`ring-[3px]`, no offset, `bg-transparent`), in the same pass as ADR-018's `disabled:` override. Pressed on a filled button uses `--primary-hover`. |
| 026 | §9 gains `--chip` in both modes. Counts use `tabular-nums`. *Later:* ADR-053 §6 takes the chip off tiles; their counts are plain text. |
| 029 | §9 gains `--skeleton` and `--skeleton-height`. shadcn's Skeleton loses `animate-pulse`. |
| 030 | §9 gains `--toast`, `--toast-foreground` and `--toast-width`. With shadcn's Sonner, re-point its `--normal-*` variables. *Later:* ADR-044 sets where toasts sit. |
| 031 | §9 gains `--avatar-neutral` and `--seat-padding-x`. The faces and the seat wear `ring-2 ring-background`. *Later:* ADR-051 removed the overlap, so there is **no** `--avatar-overlap`; ADR-057 §10 shows two faces on a phone bar. |
| 033 | §9 gains the tile, grid, app-bar and illustration variables. shadcn's `outline` button is restyled to the edge ladder. |
| 034 | shadcn's `Sidebar` differs in five places: width, shortcut, cookie, breakpoint, icon (ADR-034 §14). The route tree gains a shared layout route and a `/` redirect (frontend-architecture.md). From 1024 up the board glides 240px with the sidebar: one width change plus a `transform` slide, not a width animation. |
| 035 | §9 gains `--dot`. The sidebar's retry is a `SidebarMenuButton`, not a `Button`. |
| 036 | Build one-sided rules as borders (`border-r` / `-b` / `-t`), whatever Penpot's inspect tab says. |
| 037 | No CSS variable. The column body takes `pt` / `gap` of `--card-gap`. *Add card* is `position: sticky`, with a top border only while stuck. One function turns a due date into its wording and colour. |
| 038 | `--drawer-width` and `--field-label`. The axios 401 handler sets `uiStore.sessionEnded` instead of navigating, and Login honours a same-site `?next=` (frontend-architecture.md). |
| 039 | None in CSS. The drop target is the column panel; the tint goes on the card list, not on what holds *Add card*. The board ⋯ menu renders *Add column* first below 640. |
| 040 | §9 gains `--menu-padding`, `--menu-width`, `--dialog-padding`, `--dialog-width` and the three rose variables. shadcn's `DropdownMenu`, `Sheet` (bottom, below 640), `AlertDialog` and the `destructive` button are restyled (ADR-040 §15). |
| 041 | No CSS variable. shadcn's `Calendar` restyled: no fill on the picked day, no `bg-accent` on today, `fixedWeeks`, no outside days. The in-place pickers are disclosures, not popovers, and Move is one component in three places. A due date is a calendar day at midnight UTC (frontend-architecture.md). |
| 042 | §9 gains `--control-padding-y`. One `FormFrame` component (shadcn `Dialog` / `Sheet`), `Textarea` restyled, the colour and visibility choices as Radix `RadioGroup`s, `hueFromBoard` and `firstFreeHue`, trim before validating, and a client-only draft column (frontend-architecture.md). |
| 043 | No CSS variable. One `PersonRow`; `FormFrame` holds the lists; the presence list is shadcn's `Popover`; `MEMBER_ADDED`, `MEMBER_REMOVED` and `OWNERSHIP_TRANSFERRED` patch the board's roster (frontend-architecture.md). |
| 044 | No CSS variable. Sonner at the bottom right with offsets of `--screen-x`, `gap={8}`, `visibleToasts={3}`, `expand`, `duration={Infinity}`. One error helper for board mutations that reloads after a 403 or 404. 2.12 keeps the board's room joined (frontend-architecture.md). |
| 045 | None. |
| 047 | `--illustration-size: 192px`, and a line that doesn't scale with the drawing. *Later:* ADR-055 makes the box 288 × 192 and drops the 2px line for the state drawings. |
| 049 | §9 gains `--logo-still`, `--logo-moving` and `--logo-name`. `Logo.tsx` is an inline SVG with the name as real text. The favicons and manifest are copied from `brand/` into both `public/` folders (frontend-architecture.md). |
| 050 | §9 gains `--auth-column`, `--scene-width` and three `--scene-*` colours that are the same in both modes. The drawing is an `<img>`, copied into `public/illustrations/` (frontend-architecture.md). |
| 051 | The five rules in §8 (see step 4's checklist). |
| 052–060 | Their code-facing parts are in frontend-architecture.md (ADR-052 to ADR-057 edited it) and their values in the token export: the eight hues, the board in its hue, the −8° lifted card, the name tag, the card composer, tabs and the 404. **The name tag also needs backend item 6** (`actor_id`). |
