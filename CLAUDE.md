# CollaboTask

Collaborative task management app (Trello-style). This is a monorepo.

The backend (Go) is implemented and lives in `collabotask-backend/`.
**All technical detail — architecture, conventions, commands, the "add an endpoint" recipe — is in** `collabotask-backend/README.md` **(conventions + recipe) and** `collabotask-backend/TESTING.md` **(test approach). Read those for any code work.**
The frontend architecture is settled and documented (`docs/architecture/frontend-architecture.md`, ADR-011/012/013). App zone: React + Vite SPA — login, register and the Kanban app. Public zone: Astro (SSG) — landing only. The app zone's scaffold is in `collabotask-frontend/`; its `README.md` covers running it, the scripts, the env variables, the token check and the gallery.

## Now

**Now: step 13 of [`docs/handoff/handoff-sign-in-screens.md`](docs/handoff/handoff-sign-in-screens.md), the user's: check the branch, push `feat/sign-in-screens`, open the PR, and add `e2e` to the ruleset on `main`.** Step 4b of [`docs/handoff/handoff-after-design.md`](docs/handoff/handoff-after-design.md), Login, Register and Playwright (the browser tests), is built there (ADR-064, ADR-065, ADR-066, ADR-067; [build log](docs/build-log.md) › *Login, Register and the browser tests*). **Then step 5, the eight open backend items, on their own branch.** Step 4a, the CI workflow, is merged into `main` (PR #20, 2026-12-18; [`docs/handoff/handoff-ci-workflow.md`](docs/handoff/handoff-ci-workflow.md), [build log](docs/build-log.md) › *CI workflow*): every PR into `main` runs the `changes`, `backend` and `frontend` checks, and `e2e` from 4b's PR on (each part only when its files change; a skipped one counts as passing), and a ruleset on `main` blocks merging while a required one is red (no bypass; `e2e` is not required until the user adds it), so every change, docs included, goes through a PR. Step 4′, the folder structure, is merged into `main` (PR #19; [ADR-063](docs/architecture/adr/adr-063-the-app-zone-folder-structure.md); `app/` → `pages/` → `features/` → shared code, enforced by ESLint and `pnpm check:names`). The app-zone scaffold is built (step 4, steps 0–15 of [`handoff-app-zone-scaffold.md`](docs/handoff/handoff-app-zone-scaffold.md), closed 2026-12-16; what it left open is in `docs/build-log.md` › *App-zone scaffold*).

**Phase 1 backend is complete. The design file is finished. The frontend scaffold is built in `collabotask-frontend/` and merged into `main` (PR #18; its README is the app's front page). Login and Register are the only screens so far; the rest are placeholders.**

**Backend:** build order (spec §9.1) ① P0 fixes → ② positioning → ③ REST features → ③.5 cookie auth → ④ WebSocket → ⑤ integrity pass, **all closed**; ⑤ merged to `main` 2026-11-02 (PR #15). Open: the eight items below.

**Frontend, settled; the scaffold, Login and Register built, the other screens not:** the architecture is ADR-011/012/013 and [`frontend-architecture.md`](docs/architecture/frontend-architecture.md), which also gathers the routing, state and component consequences of the design ADRs. The design decisions are **ADR-017 to ADR-060**; the scaffold's are ADR-061 and ADR-062; the folder structure's is ADR-063; the sign-in screens' and the browser tests' are ADR-064 to ADR-067. What the code must do sits in each ADR's *Decision* section, not its *Downstream edits* section (which lists doc edits); ADR-017 §9 is the CSS-variable spec, ADR-051 §8 holds five rules for the scaffold, and the handoff's appendix has a line per ADR. `docs/build-log.md` and the [ADR index](docs/architecture/adr/README.md) list them by area. The responsive and touch scope is ADR-019, the state vocabulary ADR-018, the logo ADR-049 (assets in `brand/`), and the sign-in screens ADR-050.

**The design file** is Penpot `Collabotask App` (ADR-020; not in git): **301 tokens** in token sets with two theme groups (`Theme` Light/Dark, `Density` Fine/Coarse), **35 parts**, and nine pages: Brand, Foundations, Components, Account, Workspaces, Board, Board — what opens over it, Card, Board — phone. One row per screen: at rest, its states, what opens over it, its phone versions last (ADR-045, ADR-048). The binding check is clean on every page, and the file is left in Light + Fine. [`design-file-inventory.md`](docs/architecture/design-file-inventory.md) §7 is where a drawing session starts.

**If the Penpot file is touched again:** read ADR-046's *Operational note* first. Keep the Penpot window beside VS Code, not behind it, or the tab sleeps. Read a page only after opening it, and open the Board pages by hand. To copy a board to another page, have the plugin select it, then ask the user to press ⌘C, open the page and press ⌘V.

**Eight backend items are open** (1 and 3–9; item 2 is built, in the 4b branch). All of them reopen a backend otherwise complete — small, but say so rather than discover it. Do them together in one backend pass, on their own branch, before the frontend reaches the screens that need them.
1. `GET /workspace/:id/board` needs an `archived` query parameter: handler → usecase → a parameterised predicate in `getUserBoardsInWorkspace`, which currently hardcodes `AND b.is_archived = FALSE`. SRS UC-08 documents it, and ADR-021 cannot deliver it in docs.
2. **Password rules on the server** (ADR-032, SRS UC-01 and §9 P1): **built in the 4b branch (ADR-064 §7)**, 2026-12-20. Kept here so the numbers don't move.
3. **A live message when a workspace is deleted** (ADR-038 §11). `DeleteWorkspace` deletes and returns, so anyone with one of its boards open learns of it only at their next request. Collect the board IDs with `GetBoardIDsByWorkspace` before the delete, then message each board's room after commit, as the remove-member fan-out in `internal/usecase/workspace/util.go` already does. **SRS first**: decide between a new message type and a new `ACCESS_REVOKED` reason. Revoked access navigates you out with a toast, but this case is closer to *gone* (2.12). Then add 2.12's third wording, *This board's workspace was deleted.*, to the design file.
4. **Refuse removing the workspace owner** (ADR-043 §8, SRS UC-06). `internal/usecase/workspace/remove_member.go` has no owner guard, so an admin can remove the owner and leave the workspace with nobody who can delete it. Add `ErrCannotRemoveOwner` beside `ErrCannotDemoteOwner` in `internal/domain/sentinel_errors.go`, return it when the target is the owner, and map it to 403 `FORBIDDEN` in `domain_mapper.go`, as demoting the owner already is.
5. **Leaving a board sends `MEMBER_REMOVED`** (ADR-043 §14, SRS UC-10, §4.5, §5). `LeaveBoard` sends only `USER_LEFT`, which is presence, so an open members list keeps showing someone who left. After commit, send `MEMBER_REMOVED` to the room as the remove-member path does, then the `CARD_UPDATED`s for their unassigned cards.
6. **`actor_id` on every mutation frame** (SRS §5.2 *Actor* and §9, edited 2026-12-04; U5 of the second design review). The `Broadcaster` port carries no actor and the envelope is `{type, payload}`. Thread the requesting user's id from every `Broadcast` call site, cascades included (the remover or the leaver), and write `actor_id` into the envelope beside `type`. Not on presence frames or `ACCESS_REVOKED`. Needed before the teammate name tag is *built*.
7. **The workspace list carries its boards, and `board_count` is fixed** (SRS UC-05 and §9, edited 2026-12-05). `getUserWorkspacesQuery` returns `0::bigint AS board_count`, a bug found on 2026-12-04. Add a second query for every active board the user can see across their workspaces (UC-08's visibility predicate, shared with `getUserBoardsInWorkspace`, not copied), return it per workspace as `boards: [{id,title,background_color}]`, and set `board_count` to its length. Needed before 2.3 is *built*.
8. **Rate limiting on the auth endpoints** (ADR-064 §8, SRS §10; added 2026-12-19). The router has no limiter, so login can be tried as fast as the server answers. **Needed before deployment.** Not decided: in the app or at the hosting layer depends on where it is hosted; discuss with the user first.
9. **Register's input checks answer 400, and the name is counted in characters** (added 2026-12-22, from step 4b). `ValidateRegisterInput` (`internal/usecase/auth/util.go`) has five plain `fmt.Errorf` checks, which `MapDomainError`'s default turns into **500**: wrap them in one `ErrInvalidInput`, mapped to 400 `VALIDATION_ERROR`. Its name limit is `len(name) > 255`, which counts bytes, while Gin, the form and the database count characters: use `utf8.RuneCountInString`. The Register form can reach this one (a name of 200 `é`). Existing tests check the current messages.

**Don't touch:** Phase-2 deferrals — comments, labels, attachments, public boards, refresh tokens, account deletion.

Per-step history, decisions and dates: `docs/build-log.md`.

## Core Concepts

- Hierarchy: **Workspace → Board → Column → Card**
- **Workspace Admin authority outranks Board authority.**
- Board visibility: `workspace-visible` or `private`.
- Private boards are visible to workspace admins but require **joining before opening contents**.
- Realtime: board changes (card create/update/delete/move, column reorder, member join/leave) are broadcast to connected clients. Clients are optimistic; **the server is the source of truth.**



## Tech Stack

- Backend: Go, Gin, PostgreSQL (pgx), Google Wire, JWT, WebSocket
- Frontend (app zone): React + Vite SPA, TypeScript, React Router v8 (data mode), TanStack Query, Zustand, axios, shadcn/ui, Tailwind, dnd-kit
- Frontend (public zone): Astro (SSG) — landing only; React islands where interactivity is needed



## Docs

- Build log — `docs/build-log.md` (what's been built, in build order, with links to each ADR/handoff)
- PRD — `docs/product/001-PRD.md`
- User stories — `docs/product/001-user-stories.md`
- Software spec — `docs/spesifications/001-software-specifications.md`
- Backend technical — `collabotask-backend/README.md` (conventions + "add an endpoint" recipe), `collabotask-backend/TESTING.md` (test approach)
- Architecture — `docs/architecture/backend-architecture.md` (backend), `docs/architecture/frontend-architecture.md` (frontend), `docs/architecture/adr/` (find one by area in its `README.md` index; add a line there with every new ADR)
- Design file inventory — `docs/architecture/design-file-inventory.md` (what to draw in Penpot: the 15 whole-screen boards, ~16 overlays, a 39-state coverage check — derived from ADR-017/018/019/020/021, decides nothing. Its §6 is closed; the answers live in ADR-021)



### Updating docs (flow downstream: PRD → user-stories → SRS → code)

- `## Now` **above** — every time I switch focus (the only frequently-edited thing). Keep it a pointer, not a log.
- `docs/build-log.md` — append an entry when a build-order step completes; move the detail out of `## Now`.
- `CONTEXT.md` — only when a domain *term* is added/renamed/retired. Not for features.
- **PRD / user-stories** — scope or product-decision changes (edit first, upstream).
- **SRS** — technical-contract changes (API, schema, permission rules, closing §9 audit items).
- **ADRs** — never edit an existing one; write a new ADR that supersedes it.



## Working With Me

- **Don't scan the repo.** For a feature, read only the relevant user story + spec section.
- **Non-trivial change → I plan first and wait for your approval before coding.** One-liners I just do.
- **If a request conflicts with the spec or architecture, I flag it before building** — not after.
- Specific decisions (e.g. "admins bypass the member check") go to memory, not this file.
- **Task tracking is doc-driven + just-in-time:** spec §9.1 is the roadmap, `## Now` is the pointer. I break a step into a TodoWrite checklist only when you start it — no GitHub issues, no separate task files.



## Agent skills



### Issue tracker

Issues live in GitHub Issues; use the `gh` CLI. External PRs are not a triage surface. See `docs/agents/issue-tracker.md`.

### Triage labels

Default label vocabulary — no custom mappings. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout: `CONTEXT.md` at repo root + `docs/architecture/adr/`. See `docs/agents/domain.md`.