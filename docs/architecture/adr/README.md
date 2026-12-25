# Architecture Decision Records

Every decision record for CollaboTask, grouped by area. The files stay in this one folder and are
numbered in one sequence for the whole project, so an ADR number means the same thing everywhere. This
index is how to find them by area.

Most ADRs have been partly changed by later ones, which is normal here: an ADR is never edited, and a
newer one supersedes, narrows or extends it. **Read an ADR's *Status* line first**, because it names
every later ADR that changed it and which section changed.

**Areas:**
- [Backend](#backend): 001–010, 014–016
- [Frontend architecture](#frontend-architecture): 011–013, 061–065
- [Design](#design): 017–060, in seven smaller groups
- [ADRs that touch both sides](#adrs-that-touch-both-sides)
- [Adding an ADR](#adding-an-adr)

---

## Backend

The Go service: structure, data, access rules, auth, realtime and tests. ADR-001 and ADR-002 are
written in Indonesian.

| ADR | What it settles |
|---|---|
| [001](adr-001-simplify-clean-architecture.md) | A simpler clean architecture: keep the principles, drop the ceremony |
| [002](adr-002-by-component-layout-and-ports.md) | Folders by component, auth behind an interface, the validator in `pkg` |
| [003](adr-003-unit-testing-strategy.md) | Unit tests with testify and mockery |
| [004](adr-004-fractional-positioning.md) | Card and column order as fractional numbers, rebalanced in the repository layer |
| [005](adr-005-board-visibility-access.md) | Board visibility and access: see, view, change, and the admin's break-glass |
| [006](adr-006-board-ownership-transfer.md) | Board ownership: one source of truth, and transferring or appointing an owner |
| [007](adr-007-activity-logging-writes.md) | Activity logging: best-effort writes and the row's shape |
| [008](adr-008-auth-httponly-cookie.md) | The login token in an httpOnly cookie instead of a `Bearer` header |
| [009](adr-009-websocket-realtime-layer.md) | The WebSocket layer: broadcasting, presence, and removing people who lose access |
| [010](adr-010-composite-fk-assignee-invariant.md) | A database rule that a card's assignee must be a board member |
| [014](adr-014-presence-frame-enrichment.md) | Presence messages carry each person's name and avatar, not only an id |
| [015](adr-015-integration-test-harness.md) | The integration test harness for the repository layer |
| [016](adr-016-transactor-atomic-activity-writes.md) | Activity rows written in the same transaction as the change (supersedes 007's best effort) |
| [068](adr-068-losing-access-leaves-the-room-not-the-connection.md) | Losing access takes you out of the board's room and keeps the connection open; leaving by choice tells your other tabs (supersedes parts of 009 and 030) |

## Frontend architecture

How the app is built, before any design. The working detail is in
[`frontend-architecture.md`](../frontend-architecture.md).

| ADR | What it settles |
|---|---|
| [011](adr-011-frontend-framework.md) | A Vite single-page app for the app zone (its public-zone half is superseded by 013) |
| [012](adr-012-frontend-state-management.md) | Server data in TanStack Query, local state in Zustand |
| [013](adr-013-public-zone-framework.md) | Astro for the public zone (the landing page) |
| [061](adr-061-the-app-zone-scaffold.md) | The app-zone scaffold: React Router data mode, React 19 and Tailwind v4, exact hex, `TabularNumber`, `data-density`, a build-only CSP, development on port 3000 |
| [062](adr-062-list-max-height-becomes-a-variable.md) | `size.list-max-height` becomes a CSS variable, since it changes with density (narrows ADR-051 §8 rule 3) |
| [063](adr-063-the-app-zone-folder-structure.md) | The app-zone folder structure: `app/` → `pages/` → `features/` → shared code, features never import each other, each feature handles its own WebSocket frames, kebab-case, named exports, enforced by ESLint (narrows 011, 012, 061) |
| [064](adr-064-the-sign-in-screens-forms-password-limit-and-return-address.md) | The sign-in screens: react-hook-form + zod for every form, one shared password-rules function, a 72-byte password limit, the guard keeping `?next=`, Login and Register showing the form at once and checking in the background (settles 063 §6's open line; extends 032 §7; moves backend item 2 into the 4b branch, adds item 8) |
| [065](adr-065-the-browser-tests.md) | The browser tests: what earns a Playwright test, who tests what, Playwright starting the API and the app, unique test data, dev server locally and the production build in CI, the console-error guard, Chromium + WebKit, a required `e2e` job, shared password examples |

## Design

What the app looks like and how it behaves: the tokens, the parts, every screen and the Penpot file.
The design file itself is Penpot `Collabotask App` (not in git). What the code must do is in each ADR's
*Decision* section. Its *Downstream edits this ADR requires* section lists mostly doc edits, not code.
ADR-017 §9 is the CSS-variable spec, and later ADRs extend it with notes there. For a line per ADR, see
the appendix of [`handoff-after-design.md`](../../handoff/handoff-after-design.md).

### Foundations

| ADR | What it settles |
|---|---|
| [017](adr-017-ui-foundations.md) | Tokens, density, type and elevation: the visual baseline |
| [018](adr-018-state-vocabulary.md) | What every interaction state looks like (39 states), motion and the icon set |
| [019](adr-019-responsive-touch-scope.md) | Phones and tablets are in scope, and cards can be dragged by touch |
| [020](adr-020-design-tool-penpot.md) | The design file lives in Penpot |
| [021](adr-021-design-inventory-corrections.md) | Four corrections from walking the design inventory |

### The parts (Stages 1 to 3)

| ADR | What it settles |
|---|---|
| [022](adr-022-form-control-geometry.md) | A form control's size: height, padding, gaps, form width |
| [023](adr-023-spacing-between-objects.md) | The space between objects: screen edge, column gap, borders |
| [024](adr-024-control-and-field-internals.md) | Inside a field and a control, and the focus ring |
| [025](adr-025-identity-hues-as-tokens.md) | The identity hues as tokens, and the Avatar |
| [026](adr-026-count-chip.md) | The count chip |
| [027](adr-027-column-header.md) | The column header |
| [028](adr-028-banner.md) | The read-only banner |
| [029](adr-029-skeleton-block.md) | The loading (skeleton) block |
| [030](adr-030-toast.md) | The toast |
| [031](adr-031-presence-cluster.md) | The presence cluster: who is on the board |

### The screens (Stage 4)

| ADR | What it settles |
|---|---|
| [032](adr-032-auth-form-errors-and-password-rules.md) | Where Login and Register show errors, and Register's four password rules |
| [033](adr-033-workspace-screens.md) | The workspace screens: tiles, Active / Archived, the Outline button, empty-state drawings |
| [034](adr-034-side-menu.md) | The side menu beside 2.4 and the board |
| [035](adr-035-sidebar-loading-failure-and-switcher-mark.md) | The sidebar while it loads and when it fails, and the selected workspace's dot |
| [036](adr-036-one-sided-rules-as-inset-shadows.md) | One-sided rules drawn as inset shadows in Penpot (the code still uses borders) |
| [037](adr-037-board-at-rest.md) | 2.5 The board at rest: header gap, app bar, *Add card*, late dates, empty column |
| [038](adr-038-board-states-group-d.md) | The board's other states: card drawer, read-only, join gate, cold load, empty, failed, gone, session expired |
| [039](adr-039-drag-and-phone-board.md) | Dragging, and the phone board |

### What opens over the screens (Stage 5)

| ADR | What it settles |
|---|---|
| [040](adr-040-menus-and-the-confirmation.md) | The menus and the confirmation dialog |
| [041](adr-041-the-card-drawers-pickers.md) | The card drawer's pickers: move, due date, assignee |
| [042](adr-042-the-forms.md) | The forms: create, settings, invite |
| [043](adr-043-the-lists.md) | The lists: members and who is here |
| [044](adr-044-the-sidebar-sliding-over-and-the-toast.md) | The sidebar sliding over on small screens, and where toasts sit |

### The design file (Stage 6 and after)

| ADR | What it settles |
|---|---|
| [045](adr-045-design-file-pages-by-area.md) | The file's pages, by area of the app |
| [046](adr-046-stage-6-final-check.md) | The final check, its findings, and one recorded contrast exception |
| [047](adr-047-illustration-size-192.md) | Illustrations at 192 wide |
| [048](adr-048-board-page-split-in-four.md) | The Board page split in four |

### Brand and the sign-in screens

| ADR | What it settles |
|---|---|
| [049](adr-049-the-logo.md) | The logo: three cards make a C |
| [050](adr-050-login-and-register-split-screen.md) | Login and Register as split screens, with a drawing on each |

### The design reviews

| ADR | What it settles |
|---|---|
| [051](adr-051-design-review-outcome.md) | The first review's outcome, and five rules for the scaffold (§8) |
| [052](adr-052-the-direction-and-the-new-hues.md) | The direction, *Picked up*, and eight new hues |
| [053](adr-053-the-board-in-its-colour.md) | The board in its colour, the board's mark, and the titles |
| [054](adr-054-the-move-and-the-name-tag.md) | The lifted card's tilt, and a teammate's name tag |
| [055](adr-055-the-state-drawings-and-their-shape.md) | The state drawings and the shape behind them |
| [056](adr-056-the-card-composer.md) | The card composer |
| [057](adr-057-the-other-ux-fixes.md) | The second review's other fixes: tabs, *Members*, the 404, keys |
| [058](adr-058-what-the-proof-run-changed.md) | What the proof run changed |
| [059](adr-059-workspace-tile-skeleton-height.md) | The height of 2.3's loading blocks |
| [060](adr-060-drawings-on-the-workspace-load-failures.md) | A drawing on 2.3's and 2.4's load failures |
| [066](adr-066-curly-apostrophes-sign-in-placeholders-and-focus.md) | Curly apostrophes on screen, a placeholder in every sign-in field, and focus after a form message (narrows 032 §7 and §8) |
| [067](adr-067-the-show-password-button.md) | The show-password button in every password field (settles 032's and 064's *Out of scope* line) |

---

## ADRs that touch both sides

Listed once above, under the area where the decision was made. Look here when working on the other side.

| ADR | Listed under | What it means for the other side |
|---|---|---|
| [008](adr-008-auth-httponly-cookie.md) | Backend | The frontend sends cookies and the `X-CSRF-Protection` header, and never reads the token |
| [009](adr-009-websocket-realtime-layer.md), [014](adr-014-presence-frame-enrichment.md) | Backend | The frontend patches its cached data from WebSocket messages, and draws presence from them |
| [021](adr-021-design-inventory-corrections.md) | Design | Corrects backend facts: archiving is two-way, and an archived-boards list is needed (backend item 1) |
| [032](adr-032-auth-form-errors-and-password-rules.md) | Design | The password rules must also be checked on the server (backend item 2) |
| [038](adr-038-board-states-group-d.md) | Design | §11: deleting a workspace needs a live message (backend item 3) |
| [041](adr-041-the-card-drawers-pickers.md) | Design | A due date is a calendar day at midnight UTC (SRS edited; no backend change) |
| [043](adr-043-the-lists.md) | Design | Refuse removing the workspace owner, and leaving a board sends `MEMBER_REMOVED` (backend items 4 and 5) |
| [053](adr-053-the-board-in-its-colour.md) | Design | The workspace list carries its boards, and `board_count` is fixed (backend item 7) |
| [054](adr-054-the-move-and-the-name-tag.md) | Design | Every change message carries `actor_id` (backend item 6) |
| [064](adr-064-the-sign-in-screens-forms-password-limit-and-return-address.md) | Frontend architecture | Backend item 2 (the server's password rules and 72-byte limit) is built with the sign-in screens; backend item 8 (rate limiting on the auth endpoints) is added |
| [068](adr-068-losing-access-leaves-the-room-not-the-connection.md) | Backend | `ACCESS_REVOKED` also arrives when you leave by choice, with no toast, and the socket stays open after it (backend items 5 and 10) |

The backend items are listed in full in `CLAUDE.md` › `## Now`.

---

## Adding an ADR

1. Take the next number, whatever the area (the last one is 068). Name the file
   `adr-NNN-short-title.md` and put it in this folder.
2. Add one line to the right table above. If it changes something on the other side, add a row to
   *ADRs that touch both sides* too.
3. Never edit an older ADR's decision. If the new one changes it, add a note to the older one's
   *Status* line naming the new ADR and the section, as the existing ones do.
