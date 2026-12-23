# Build Log

Completed work in build order, newest step last. Each entry is an **index over** the ADR and handoff that hold the full story — it records what changed and which decisions are load-bearing, not the blow-by-blow.

The roadmap is spec §9.1. The pointer to current work is `## Now` in `CLAUDE.md`.

> Git history begins 2026-07-21; steps completed before then have no date.

| Step | What | Status | Records |
| --- | --- | --- | --- |
| — | Unit-test coverage (275/275) | ✅ | ADR-003 |
| ① | P0 fixes | ✅ | — |
| ② | Fractional NUMERIC positioning | ✅ | ADR-004, migration 000006 |
| ③ | REST feature completion (5 sub-steps) | ✅ | ADR-005/006/007, migrations 000007–000008 |
| ③.5 | Auth: Bearer → httpOnly cookie | ✅ 2026-07-27 | ADR-008 |
| ④ | WebSocket + participation broadcast (A–F) | ✅ 2026-08-22 | ADR-009/014 |
| ⑤ | Post-Phase-1 integrity pass | ✅ 2026-10-26 | ADR-010/015/016, migration 000009 |
| — | Frontend architecture | ✅ settled, not built | ADR-011/012/013 |
| — | App-zone scaffold | ✅ 2026-12-16 | ADR-061/062 |
| — | App-zone folder structure (step 4′) | ✅ 2026-12-17 | ADR-063 |
| — | CI workflow (step 4a) | ✅ 2026-12-18 | [handoff](handoff/handoff-ci-workflow.md) |
| — | Login, Register and the browser tests (step 4b) | ✅ merged 2026-12-23 (PR #23) | ADR-064/065/066/067 |

---

## ② Fractional NUMERIC positioning ✅

Spec §3.2 · [ADR-004](architecture/adr/adr-004-fractional-positioning.md) · migration 000006

Single `UPDATE` per move; rebalance lives in the repository layer, atomic with the move that triggers it. `domain.PositionStep` / `domain.PositionRebalanceThreshold` are the single source of truth.

Repo-layer rebalance tests deferred to ⑤ (no DB harness at the time).

---

## ③ REST feature completion ✅

Five sub-steps, in order.

### Board `visibility`

Spec §2.2–2.4 · [ADR-005](architecture/adr/adr-005-board-visibility-access.md) · migration 000007

Three-method access checker (metadata / view / mutate) plus break-glass. 404-hide vs 403-reveal; idempotent self-join; thin roster. `created_by` removed from access logic entirely.

### Workspace ops

Spec §4.2 UC-06b/c/d · [handoff](handoff/handoff-workspace-ops.md)

Promote/demote with guards (owner → 403, last-admin → 409, self-demotion allowed, idempotent no-op); leave workspace; delete workspace (owner-only). UC-06 `RemoveMember` retrofitted with the same cascade — `RemoveWithParticipationCascade` clears `board_members` and unassigns cards in one transaction.

### Board ownership transfer

Spec §4.3 UC-12e · [ADR-006](architecture/adr/adr-006-board-ownership-transfer.md)

Atomic demote-by-role + promote-by-id in one transaction. `created_by` proxy removed from `canAdministerBoard()` and the `leave_board` guard — both are role-based now. `ErrTransferTargetNotBoardMember` → 400. Idempotent, orphan-safe.

### Assignee validation + board-scoped unassign cascade

Spec §2.8, UC-14/UC-16, UC-10/UC-12d · [handoff](handoff/handoff-assignee-validation-cascade.md)

Write-time gate: `boardMemberRepo.IsUserExists` → `ErrAssigneeNotBoardMember` (400) on `create_card` / `update_card`, collapsing the old 404 path.

**Load-bearing:** `update_card` validates a *newly-set* assignee only — never a stale one. Re-validating on every update would reject edits to cards whose assignee left the board.

### Activities table + writes

Spec §4.6 · [ADR-007](architecture/adr/adr-007-activity-logging-writes.md) · migration 000008

Verb × entity vocabulary; log-only-on-state-change; snapshot-title metadata; board-scoped, including per-affected-board rows on workspace cascade (`AffectedBoardIDs`). 17 call sites across card / column / board / workspace.

Originally best-effort after-commit (errors swallowed). **Superseded in ⑤ by ADR-016** — writes are now atomic with the mutation.

---

## ③.5 Auth: Bearer → httpOnly cookie ✅ 2026-07-27

[ADR-008](architecture/adr/adr-008-auth-httponly-cookie.md) · SRS §3.5, §4.1 · [handoff](handoff/handoff-auth-httponly-cookie.md) · memory `[[auth-cookie-migration-prereq]]`

Eight decisions, hard cutover. JWT-in-cookie, stateless. Topology A — cross-origin sibling subdomains `app.` ↔ `api.`.

`__Host-token; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=<cfg.JWTExpiration>`

**Load-bearing consequences:**

- The cookie is **host-only** ⇒ **no authenticated SSR in Phase 1**. This is the constraint that drives the whole frontend framework split (ADR-011).
- **CSRF** = a required `X-CSRF-Protection` header on *all* mutations, including login / register / logout. The point is to force a CORS preflight, which closes the sibling-subdomain vector.
- CORS uses an explicit allowlist. `*` plus credentials fails fast at startup.

Session and refresh tokens, single-origin reverse proxy, and email verification are all Phase 2. Register auto-login is kept provisionally until email verification supersedes it.

---

## ④ WebSocket + participation broadcast ✅ 2026-08-22

[ADR-009](architecture/adr/adr-009-websocket-realtime-layer.md) · [ADR-014](architecture/adr/adr-014-presence-frame-enrichment.md) · SRS §4.5, §5 · [handoff index](handoff/websocket-participation-broadcast/index.md) · memory `[[websocket-participation-broadcast-design]]`

Built in six parts, A → F. Final state: 596 tests, `-race` clean.

**Shape:** `Broadcaster` port in the **usecase** layer, mirroring activities. RWMutex hub with per-connection read/write pumps. REST in, broadcast out.

**Decisions that corrected the SRS sketch:**

- **Multi-connection edge-triggered presence** — the SRS assumed one connection per user. It is not.
- **Continuous access enforcement** — instant eviction plus an `ACCESS_REVOKED` event (UC-19b), rather than checking only at handshake.

**Part E** (workspace cascade fan-out) added `GetBoardIDsByWorkspace`, `AffectedCard.BoardID` routing and `EvictReasonRemovedFromWorkspace`, and closed a watcher leak for workspace-visible boards via `EvictUserFromRooms`.

**Part F** (presence frame enrichment, ADR-014) — thin `user_ids`-only frames couldn't render workspace-visible watchers or break-glass admins, who are connected but *not* in the board roster. `ACTIVE_USERS` / `USER_JOINED` are now enriched server-side to `{id, name, avatar_url}` in the `ws_handler`; the hub stays byte-dumb. `USER_LEFT` stays thin. The `ACCESS_REVOKED.reason` enum was pinned here.

**Known limitation:** auth is checked at handshake only. The Phase-2 session model closes this (evict-on-revoke).

A post-③.5 drift recheck (2026-07-29) confirmed no reversal: the handshake reuses the cookie-based `middleware.Auth`, shares the CORS allowlist with `OriginPatterns` (scheme → host translation), and the GET handshake is a deliberate CSRF-header exemption defended by `OriginPatterns`.

---

## ⑤ Post-Phase-1 integrity pass ✅ 2026-10-26

Order: harness ✅ → composite-FK ✅ → Transactor ✅ → deferred SQL tests ✅

### Integration test harness ✅ 2026-08-23

[ADR-015](architecture/adr/adr-015-integration-test-harness.md)

testcontainers-go (`postgres:16-alpine`, auto-start on `go test`); `TruncateAll` in `t.Cleanup`; one container per package via `TestMain`; golang-migrate driven programmatically; a `Fixtures` struct for composable seed helpers. Tests live in `tests/integration/`.

Tracer bullet: `TestBoardRepository_CreateWithOwner`.

### Composite-FK assignee invariant ✅ 2026-08-24, hardened 2026-08-27

[ADR-010](architecture/adr/adr-010-composite-fk-assignee-invariant.md) · migration 000009 · [handoff](handoff/handoff-composite-fk-assignee-invariant.md)

`cards(board_id, assigned_to) → board_members … ON DELETE SET NULL (assigned_to)` is now a DB-level invariant.

**Load-bearing:** this is **defense in depth only**. Both app-layer guards stay. The FK *cannot* replace the application cascade, because the FK nulls the rows silently and the broadcast list would come back empty.

**Ordering gotcha:** both cascades unassign-and-collect **before** deleting the membership row. Reverse that and `ON DELETE SET NULL` empties the list first.

Migration 000009 adds `cards.board_id`, backfills it from `columns.board_id`, nulls pre-existing violators, then adds the composite FK. `23503` is mapped to `ErrAssigneeNotBoardMember` (400), scoped by constraint name via `isAssigneeFKViolation`.

### Transactor / atomic activity writes ✅ built 2026-08-31, merged (PR #14)

[ADR-016](architecture/adr/adr-016-transactor-atomic-activity-writes.md) · [handoff](handoff/handoff-transactor-atomic-activity-writes.md) — discharges ADR-007's deferred Option C

Two phases. **Phase 1, behavior-preserving:** all 52 pool-direct sites → `r.exec(ctx)`; 9 hand-rolled transaction methods now join an ambient transaction; the `Transactor` port is wired into every usecase via DI. **Phase 2, atomicity flip:** all 17 `WriteActivity` call sites → `WithinTransaction` + `LogActivity`; `WriteActivity` deleted.

Activity writes are no longer best-effort — a failed log now rolls back its mutation. The "resilience" unit tests became "propagation" tests across card / column / board / workspace, plus 3 integration tests (rollback, a `Log`-honors-tx footgun guard, and an end-to-end forced-`Log`-failure via FK violation).

598 unit tests green, `-race` clean. The integration tests **compile** but the testcontainers suite had not been run when this merged.

Two-axis review (2026-08-31): faithful to ADR-016, 0 correctness defects. Merged with three review items still open — tracked as carry-over in `CLAUDE.md` `## Now`:

- 3 stale comments naming the deleted `WriteActivity` (`activity_repository.go:10` is actively wrong).
- Integration test #3 covers only the `CreateCard` shape; ADR-016's bar also names `TransferOwnership` and break-glass `self_join_board`.
- The integration suite itself has not been executed.

### Deferred SQL tests ✅ 2026-10-26

[handoff](handoff/handoff-deferred-sql-tests.md) · [review findings](handoff/handoff-integrity-pass-findings.md)

Repo-layer tests deferred from earlier steps, written now that the harness exists. Branch `test/deferred-sql-tests`. **31 integration tests pass.** Almost entirely tests — the one production change is the default-column spacing fix below, which writing these tests surfaced. The suite was also run end to end for the first time here, which closes the third Transactor carry-over item.

**Default-column spacing fix ✅ 2026-11-02.** `CreateWithOwner` seeded a new board's three default columns from the `range` index — 0, 1, 2 — instead of `PositionStep` multiples, leaving neighbour gaps of 1 where ADR-004 intends 1000. It was the one seeding path never updated when ADR-004 landed; `create_column.go`, `create_card.go` and migration 000006 all space by STEP. Nothing user-visible and self-healing after one rebalance, but a client dropping at the midpoint between two columns would have hit the rebalance threshold on its second drag — so it was fixed before frontend work rather than after. `testutil.CreateTestColumn` moved with it: its hard-coded `Position: 1000` would have collided with the new `To Do`, so it now appends one STEP past the last default. Three column cases in `positioning_test.go` encoded the old spacing and were retargeted; the comfortable-gap case got *simpler*, since the defaults now provide a landable gap and its workaround fourth column was no longer needed. Full suite green 3/3 with `-race`: 632 tests.

`-race` on the *whole* suite was not clean when this was first written: `TestSetArchived` shared one mutable `*entity.Board` across `t.Parallel()` subtests while `set_archived.go:47` wrote to it — a pre-existing fault, unrelated to this branch, that failed 4 of 4 full runs. Each subtest now takes its own copy; verified 30/30 on the test and 8/8 across `internal/`. Found by writing these tests, not by them.

- **Atomicity variants** (`transactor_test.go`) — ADR-016's bar asked for more than the `CreateCard` shape. `TransferOwnership` now has a rollback test and a success test (the latter pins `fromUserID`, which the broadcast depends on), and break-glass `self_join_board` has both a rollback test and a join-twice test proving `CreateIfAbsent` reports `inserted=false` and writes no second activity row. This closes the last open carry-over from the Transactor review.
- **Position rebalance** (`positioning_test.go`) — `rebalanceIfNeeded` through both of its seams: cards partitioned by `column_id` and columns by `board_id`. Each gets all four cases: a sub-threshold gap rewrites the whole partition to `STEP` multiples in the order the move produced, the returned position is the one the DB actually holds (this was a real bug), a comfortable gap rewrites nothing, and an open end (`±Inf` neighbour) is not a packed one.
- **Visibility filter and `card_count`** (`board_list_test.go`) — the five visibility cases of `getUserBoardsInWorkspace`, plus the `COUNT(DISTINCT …)` guard built as one board holding 3 members *and* 2 cards at once, so a weakened `COUNT()` reports 6 and fails. A fixture with one member or one card would have passed either way.
- **`ErrBoardMemberNotFound`** (`board_member_repo_test.go`) — a 0-row remove and a 0-row ownership transfer both return the sentinel the use cases branch on, not a silent success.
- **Board unassign cascade** — already covered board- and workspace-level in `assignee_fk_test.go` from the composite-FK step; nothing to add.

**Where the proof stops:** the two atomicity tests rebuild the use-case logic by hand inside `WithinTransaction` (the established pattern in this file), so they prove the Transactor and the repositories roll back together but do **not** exercise the use-case wiring itself — delete the `if inserted` guard in `self_join_board.go` and `TestTransactor_SelfJoinTwiceLogsOnce` still passes.

Fixture de-duplication done at the same time: `CreateTestBoard` and `CreateTestCard` now delegate to the parameterised variants, so the seeded defaults live in exactly one place.

**Phase 1 backend is closed. Frontend implementation is next.**

---

## Frontend architecture ✅ settled, not built

[ADR-011](architecture/adr/adr-011-frontend-framework.md) · [ADR-012](architecture/adr/adr-012-frontend-state-management.md) · [ADR-013](architecture/adr/adr-013-public-zone-framework.md) · [frontend-architecture.md](architecture/frontend-architecture.md) · SRS §3.1 · memory `[[frontend-architecture-settled]]`

Zone split: **Vite SPA** for the app zone (`app.collabotask.com`), **Astro** SSG for the public zone (`collabotask.com`, **landing only** — ADR-013 moved login and register into the app zone to keep the CORS allowlist to a single origin). ADR-013 supersedes ADR-011's public-zone choice; Next.js is not used anywhere in the frontend.

State: **TanStack Query** for server/REST state, **Zustand** for WS push and UI state, with WebSocket patching the query cache (ADR-012).

Also: React Router v7; URL-based card modal; `_authenticated` layout route as the auth guard; feature-based folders; shadcn/ui + Tailwind; axios with a CSRF interceptor; WS connects once on app mount.

---

## UI foundations ✅ settled, not built

[ADR-017](architecture/adr/adr-017-ui-foundations.md) · supersedes the uncommitted `architecture/design-tokens.md` proposal

The visual baseline for the app zone, decided by grilling then by rendering. Settled: density (2-line card clamp, 8 cards at 1440×900 — verified 612px of cards against 704px of visible column), **contained column panels** as the board structure, plum `#6B4E9E` as the primary (6.54:1 on white, so one value serves fill, ring and link text), warm stone neutrals, an eight-hue identity palette whose roles swap between modes, **no shadow on a resting card** (shadow means "temporarily lifted", nothing else), a 4/6/8 radius ladder, Poppins at a 14px default across five steps, dark-ready-but-not-dark-shipped, and a pointer-only ≥1024px scope. **The scope clause was superseded on 2026-11-17 by [ADR-019](architecture/adr/adr-019-responsive-touch-scope.md)**; everything else in ADR-017 stands.

Chosen by looking, not arguing: three structural directions were rendered side by side in both themes before anything was locked. Direction C ("bare") was eliminated by measurement — a card with no surface step needs a 3:1 border to identify itself, so the least-drawn direction ends up with the heaviest edges.

Seven defects found and fixed along the way, four of them in the superseded draft: `--drag-over` at 1.02:1 and `--drop-placeholder` at 1.37:1 on the P0 drag path, `--success` shipped unaudited at 2.54:1, `--column-header` identical to `--column`, plus three found while deriving the dark values — `--muted-foreground` fails on a column panel at stone-500, `--primary-foreground` inverts between modes, and every identity rail fails in dark unless the palette swaps roles.

ADR-017 deliberately spends **no** channel on interaction state. The channels left unspent — opacity, motion, dashed border, cursor, icon, column-panel tint — are listed in the ADR as ADR-018's budget. ADR-019 later struck **cursor** from that budget at coarse pointer (a touchscreen has no cursor) and added three constraints of its own.

---

## Responsive scope and touch interaction ✅ settled, not built

[ADR-019](architecture/adr/adr-019-responsive-touch-scope.md) · supersedes [ADR-017](architecture/adr/adr-017-ui-foundations.md) §8 only

Phones and tablets move **into** Phase 1, with card dragging working on touch. Settled by grilling: two adaptation axes (width drives layout, pointer drives density, touch sensors always registered), **two board layouts with the crossover at 640px** — chosen over 768px because an iPad mini in portrait is 744px and would otherwise render one ~670px column — a **horizontal snap strip** below that with the next column peeking by exactly 44px, **long-press pickup** at 200–250ms with no grip handle, **adjacent-only drag reach** on the strip, a **coarse-pointer density scale** (6 cards at 390×844; the smallest possible card is exactly 44px tall), and presence capped at 3 avatars plus an overflow chip.

ADR-017 §8's third argument did not survive: *"a drag must cross columns the user cannot see"* assumed a fixed 280px column, which is a premise rather than a property of phones. Its other two arguments — that a second density scale is real cost, and that a phone board deserves design — both stand and are paid rather than dodged.

A **"Move to…" picker ships at every breakpoint**, not just on phones: WCAG 2.2 SC 2.5.7 requires a no-drag alternative to every drag, so the picker is what makes drag-and-drop AA-conformant at *desktop* width too. It is also the keyboard move path, and it makes a cross-board phone move one activity row instead of three.

Two findings surfaced that ADR-018 inherits: the **cursor** channel is void on touch, and the **read-only banner must be persistent** — a non-joined member on a workspace-visible board gets a fully visible, entirely uneditable board (`CheckMutateAccess`), and on touch the banner is the only signal distinguishing "no permission" from "broken".

---

## State vocabulary ✅ settled, not built

[ADR-018](architecture/adr/adr-018-state-vocabulary.md) · spends the budget [ADR-017](architecture/adr/adr-017-ui-foundations.md) reserved, under [ADR-019](architecture/adr/adr-019-responsive-touch-scope.md)'s four constraints · supersedes nothing · PRD §5.4 SC 2.5.8 gap **closed**

What every interaction state looks like, with real values. Written after ADR-019 despite the lower number, which ADR-017 had reserved by filename.

**Enumeration came first, deliberately.** ADR-017 records that the draft it replaced failed by assigning every channel *before* counting what needed one, then running out. So ADR-018 lists **39 states** — grouped by cause, including the six that nearly got cut (connection health, other people's changes) and session-expiry, which was missed on the first pass — and assigns nothing until the list is closed. Every one is covered at the end, and no channel carries two meanings.

Of ADR-017's seven reserved channels: **four confirmed** (opacity, dashed border, column tint, lock icon), **one overturned**, **one demoted**, **one struck**.

**Motion was overturned by measurement.** ADR-017 reserved it for "server-corrected". That state needs **eleven consecutive drops into the same shrinking gap** to fire (`PositionStep` 1000 against a 0.5 threshold) and **preserves visible order when it does** — the rebalance rewrites positions with `ROW_NUMBER() OVER (ORDER BY position ASC, id ASC)`, so nothing on screen moves. Zero render sites, the same shape of defect as the draft's unaudited `--success`. Re-pointed to **"a teammate did this"**, which fires constantly and is PRD §4.2's literal promise. It needs no actor field — which the backend does not have — because movement is triggered by a position actually changing, and the broadcast for your own move is a no-op.

**Settled by looking, not arguing**, as ADR-017 did for board structure: two throwaway pages, one comparing four movement policies on live boards and one showing every state value on its real surfaces.

**Three defects found that arithmetic alone would have shipped**, all of which look fine on screen — plus one value that passes and still should not be used:

- **`opacity: 50%` for "saving" fails body text at 3.44:1.** The whole card is one compositing layer, so its text blends toward the *column*, not the card fill.
- **The meta row fails long before the title** — muted grey under a fade clears 4.5:1 only at 80%, where the card looks untouched. Resolved by promoting the meta row to `--foreground` while in flight: the card is de-emphasised as a whole, so its internal hierarchy has nothing left to express.
- **ADR-017's own `--input` is too thin for the drop placeholder** at 3.22:1 — it clears the 3:1 minimum by 0.22, having been chosen for a white field. The placeholder only ever appears inside a column you are already over, so it sits on the drag-over tint, never the bare panel; ADR-017 stated the 3:1 requirement without noticing it had already darkened that surface.
- **shadcn's `hover:bg-accent` dissolves a card into its column**, since ADR-017 sets `--accent` and `--board-column` to the same `#F5F5F4`. Hover moved to the card edge, walking three consecutive stone steps.

A fifth collision was headed off: shadcn's `disabled:opacity-50` would have put two meanings on the opacity channel on day one. **Nothing in the app is "disabled"** — the three situations split into *not allowed* (remove the control plus a persistent banner), *in flight* (plum-subtle, says "wait" not "no"), and *form not satisfied* (grey but still a button). **Dimming means one thing: your change hasn't landed** — and the object is genuinely inert, backed by a `timeout: 10000` on the axios client, which currently has none at all, so a hung request would otherwise freeze a card until reload.

Values, all computed: drag-over `#D6D3D1` at **1.37:1** against the panel (the draft's was 1.02:1) on the column **body only**, since the header's rule vanishes on a tint · placeholder `#57534E` 2px dashed at **5.12:1** · in-flight 60% · 24×24 hit areas at mouse density with both 20px avatars declared **not targets**, which closes PRD §5.4's first gap.

**Motion specifics**, which ADR-017 deferred here by name: 120ms chrome / 200ms board objects / 260ms containers, arriving decelerates and leaving accelerates. A rejected move is **not** animated — easing it back would be indistinguishable from a teammate putting it there. Nothing animates unless visible before *and* after, because an unbounded column can move a card thousands of pixels. Under `prefers-reduced-motion` movement becomes a **cross-fade, not nothing**: removing it outright would take the only explanation of a changing board away from the people least able to absorb one.

**Icons: Phosphor v2, Regular at 16px** — which renders at exactly 1.00px, matching ADR-017's 1px borders (Lucide would give 1.33px). **Regular is furniture, Fill is the channel**: a filled icon means a state, a Regular one labels an action. Costs roughly ten import rewrites, since shadcn's components ship Lucide.

**Two channels have no Phase-1 render site, both recorded rather than fixed:** the archive icon (archived boards are filtered out of the list and 404 on every access path, so Unarchive is unreachable too) and `--done`/emerald (cards have no status field; a column titled "Done" is free text).

Figma covers both densities without doubling: the state values turn out to be **density-independent** — every one is a colour, an opacity, a stroke weight or a duration — so a second two-mode collection carries only ADR-019 §7's seven numbers, states are component variants rather than frames, and the frame budget is the fine set plus exactly one 390×844 phone board, since layout is a breakpoint and cannot be produced by flipping a mode.

---

## Design file, Stages 1 to 4 ✅ drawn 2026-11-23

[ADR-020](architecture/adr/adr-020-design-tool-penpot.md) (the tool) · [ADR-021](architecture/adr/adr-021-design-inventory-corrections.md) to [ADR-039](architecture/adr/adr-039-drag-and-phone-board.md) · [design-file-inventory.md](architecture/design-file-inventory.md) §7 is the record · Penpot `Collabotask App`, which is **not in git**

The design file holds the foundations board, **19 parts** and **all fifteen whole-screen boards**, each built from the parts, with the extra boards some states need (2.3 and 2.4's states, 2.12's two wordings, 2.14 as a card drag and a column drag, 2.15's drag board). **210 tokens** in five sets and two theme groups, so every board flips Light ↔ Dark and Fine ↔ Coarse by switching a theme, never by redrawing.

**Question 4 was asked before every stage: "which values here have no token, and which choices were never made?"** It fired at seventeen stages out of seventeen, and each answer became an ADR before anything was drawn. With the inventory's corrections (ADR-021) and the side menu (ADR-034), that is nineteen ADRs, ADR-021 to ADR-039, most decided by the user on a rendered page with every option shown in both themes.

ADR by ADR, for finding the right one (each ADR holds its values and the user's calls; what the code must do is in its *Decision* section):
- [ADR-021](architecture/adr/adr-021-design-inventory-corrections.md): the inventory's five open questions. Archive is two-way, columns get Move left / right, four rules for overlays below 640, Join on the read-only banner.
- [ADR-022](architecture/adr/adr-022-form-control-geometry.md): a control's size. Height 36/44, padding 12, field gap 16/20, form width 400.
- [ADR-023](architecture/adr/adr-023-spacing-between-objects.md): the space between objects. Screen edge, column gap, board rail, border widths, section gap.
- [ADR-024](architecture/adr/adr-024-control-and-field-internals.md): inside a field and a control. Inner and icon gaps, icon 16, the 2px focus ring at a 2px offset.
- [ADR-025](architecture/adr/adr-025-identity-hues-as-tokens.md): the identity hues as tokens, and the Avatar's looks.
- [ADR-026](architecture/adr/adr-026-count-chip.md): the count chip (`color.chip`, height 20, padding 6).
- [ADR-027](architecture/adr/adr-027-column-header.md): the column header's inside, and the ⋯ shown at rest.
- [ADR-028](architecture/adr/adr-028-banner.md): the read-only banner, with one look.
- [ADR-029](architecture/adr/adr-029-skeleton-block.md): the skeleton block (`color.skeleton`, no pulse).
- [ADR-030](architecture/adr/adr-030-toast.md): the inverted toast, and *removed from workspace* lands on `/workspaces`.
- [ADR-031](architecture/adr/adr-031-presence-cluster.md): the presence cluster and its `+N` seat.
- [ADR-032](architecture/adr/adr-032-auth-form-errors-and-password-rules.md): where Login and Register report errors, and the four password rules (the user's call against NIST).
- [ADR-033](architecture/adr/adr-033-workspace-screens.md): the two workspace screens, the `Tile`, and the empty-state drawings.
- [ADR-034](architecture/adr/adr-034-side-menu.md): the side menu, beside the content from 1024 and sliding over below.
- [ADR-035](architecture/adr/adr-035-sidebar-loading-failure-and-switcher-mark.md): the sidebar's loading, failure and switcher dot.
- [ADR-036](architecture/adr/adr-036-one-sided-rules-as-inset-shadows.md): one-sided rules drawn as inset shadows (code still uses borders).
- [ADR-037](architecture/adr/adr-037-board-at-rest.md): 2.5 Board at rest, *Add card*, late dates in words.
- [ADR-038](architecture/adr/adr-038-board-states-group-d.md): 2.6 to 2.13, the card drawer and the state screens.
- [ADR-039](architecture/adr/adr-039-drag-and-phone-board.md): 2.14 Drag and 2.15 Phone.

Things drawing found that reading would not have:
- **The skeleton was invisible** in Light: `--muted` is the column's own colour (ADR-029).
- **No one-sided rule had ever drawn.** Penpot saves per-side stroke widths and draws none of them, so 54 rules became inset shadows (ADR-036).
- **Late dates were told apart by colour alone**, failing WCAG 1.4.1, so they now carry words (ADR-037).
- **The phone's card count**, the one assumed number in ADR-019 §7, was checked by eye: 5 whole cards and 44px of the sixth (ADR-039).

Every board passes the binding check (inventory §7.5), which finds typed-in values that should be tokens, apart from the card `⋯` glyph, whose size has no token. Next is Stage 5, the ~18 overlays.

---

## Design file, Stage 5 ✅ drawn 2026-11-24

[ADR-040](architecture/adr/adr-040-menus-and-the-confirmation.md) to [ADR-044](architecture/adr/adr-044-the-sidebar-sliding-over-and-the-toast.md) · [design-file-inventory.md](architecture/design-file-inventory.md) §7 is the record · Penpot `Collabotask App`, which is **not in git**

Every overlay is drawn, in five groups, each settling its kind of container once: the menus and the confirmation (ADR-040), the card drawer's pickers (ADR-041), the forms (ADR-042), the lists (ADR-043), and the sidebar sliding over and the toast (ADR-044). A new page, `Overlays`, holds **47 screens**, each with one overlay open over a copy of a whole-screen board. **222 tokens** and **34 parts**: twelve token entries and fifteen parts came with Stage 5.

**Question 4 was asked before every group**, and each answer became an ADR before anything was drawn. Most choices were made by the user on a rendered page, with every option drawn in both themes; across the five groups the user took most recommendations and overrode a handful, each recorded in its ADR with its cost.

Things drawing and the backend code found that reading the design docs would not have:
- **A phone could have stacked a full-height sheet on a full-height sheet** (*Move card to…* from the drawer). Every picker now opens in place (ADR-041).
- **Nothing refused removing the workspace owner**, and **leaving a board told open lists nothing**. Two backend items, the SRS edited first (ADR-043).
- **Archiving evicts no one**, so the archive toast's *Undo* can bring teammates back from the "gone" screen, best effort (ADR-044).
- **A workspace role change has no live message**, so a demoted admin learns of it from a 403; the board now reloads after a refused change (ADR-044).

Every board passes the binding check (inventory §7.5) apart from the card `⋯` glyph and the calendar's today, whose sizes have no token. Next is Stage 6, the final check.

**Regrouped 2026-11-25, before Stage 6** ([ADR-045](architecture/adr/adr-045-design-file-pages-by-area.md)): a screen on `Page 1` and what opens over it on `Overlays` were drawn far apart, so a developer couldn't tell which flow to build. The 73 boards now sit on three pages by area, **Account**, **Workspaces** and **Board**, one row per screen: at rest, its states, what opens over it, its phone versions last. 31 boards moved by copy and paste, each checked against its original before the original was deleted.

---

## Design file, Stage 6 ✅ checked 2026-11-27

[ADR-046](architecture/adr/adr-046-stage-6-final-check.md) · [design-file-inventory.md](architecture/design-file-inventory.md) §7.5–§7.6 are the record · Penpot `Collabotask App`, which is **not in git**

The final check ran 2026-11-25 to 2026-11-27 over all five pages and all four Theme × Density combinations. The binding check is **clean on every board**: about 26,000 shapes, and every row it returned is on the expected list. The flips looked at every page for text at the wrong size, text that doesn't fit and text too faint to read, and at the screens the ADRs say change most. **No token (222), no part (34), no board added.** The file is left in Light + Fine.

Four findings, all taken as recommended:
- **Initials on a dimmed card, and the contents of a dragged column's place, fall under 4.5:1** (2.38 to 4.44 in Light). ADR-018 measured only the title and meta row; `Card` gained the avatar later. **Recorded as an exception**, since the object is inert and a full-strength copy or the settled card replaces it (ADR-046 §1).
- **Twelve documentation boards had no fill**, so their captions were 1.49:1 in Dark. Filled with `color.background`.
- **The Count chip board draws three chips clipped.** Five repairs did not hold; the real screens are correct. Left as a known fault, and noted in the inventory.
- **Four Penpot repairs**: the `List` head's padding mode, the `Form`'s clipped focus ring, one blank email chip, and the two `Footer` boards.

**Not looked at by eye**, and said so in the ADR: 17 of Board's 30 desktop screens in Dark + Fine, and every part but `Button` in Dark + Fine. The data checks covered all of it.

Things the check found that reading would not have:
- **A page that isn't open reads every text as 0 × 0**, so a fit check passes everything on it, and an export draws stale text (*Add cc* for *Add column*).
- **A flex board in *simple* padding mode ignores a different left padding.** The `List` head's 12 never applied.
- **A board that clips its content cuts a focus ring**, which is a shadow.

**This closes the design file.** What remains is ① scaffolding and the five backend items, in one pass before the frontend reaches the screens that need them.

**Illustrations resized 2026-11-27** ([ADR-047](architecture/adr/adr-047-illustration-size-192.md)), after Stage 6 closed: the user tried to change `size.illustration` from 128 to 256 and only the wrapper grew, because the shapes inside were pinned to the top-left corner. The user looked at 1.5× and 2× on test copies of *2.4 Workspace detail — empty* and **chose 192**. All eight looks now scale with their box, the line stays 2px, the nine screens that show a drawing grew by 64px and still fit, and the part's own board was re-laid out. The code needs `--illustration-size: 192px` and a stroke that does not scale. No token added (222), no part (34).

**The Board page split in four 2026-11-27** ([ADR-048](architecture/adr/adr-048-board-page-split-in-four.md)): the user found Penpot freezing when they worked in the file by hand. A read-only count found `Board` holding 17,420 of the file's 27,158 shapes, 4.3 times Workspaces, which the user says feels smooth. Its rows now sit on four pages: **Board** (2.5 and its states, 2.7, 2.14), **Board — what opens over it**, **Card** (2.6) and **Board — phone** (2.15). The heaviest is 1.6 times Workspaces. 34 boards and their labels moved by copy and paste, each checked against its original before the original was deleted. A count at the end found 45 size bindings Penpot had dropped on `Card` after the paste had checked clean; they were re-applied. It also found *2.6 + delete card*'s *Q3 Launch Plan* sidebar row stuck at 44 tall in Fine, which the binding check can't see; it is bound again. No token (222), no part (34), no board added.

**The logo 2026-11-27 to 2026-11-28** ([ADR-049](architecture/adr/adr-049-the-logo.md)): the app had none. It was chosen over three rounds on a rendered concept page, each mark at real sizes, in Light and Dark, in the sidebar and in a browser tab: four concepts, then four versions of the chosen one, then colour. **Three cards make a C**, the bottom one tilted as if someone just picked it up, with corners at a sixth of a card's height. Below 24px a straight version is used. The user chose against three of my recommendations: smaller corners without aligning the tilted card, a mark in two plums rather than near-black and plum, and the name in deep plum. They took the plum tile for the app icon, the placement, and one smaller lockup in the sidebar at both densities (mark 28, name 17.5), because the full one is 11px too wide beside the 44px toggle at Coarse.
- **In the file:** a `Brand` page, first, and the `Logo` part (`Mark`, `Mark small`, `Lockup`). Three tokens, `color.logo.still`, `.moving` and `.name`, once per theme set (222 → 228), and 35 parts. Detached copies with typed colours are named `Fixed /`, and the binding check gains two expected rows.
- **In the repository:** `brand/` holds the SVGs, a favicon that switches with the browser's theme, the `.ico`, and the PNG app icons. The SVGs are written from the geometry. Penpot can neither outline text nor export it as shapes, so the name was outlined from Poppins with opentype.js, at Penpot's width and baseline.
- **Found on the way:** a typed colour equal to its token's value keeps the binding, so the Light "fixed" copy would have turned Dark on a theme switch. It is unbound now.

**Drawn on the screens later on 2026-11-28:**
- the part's `Sidebar lockup` look
- the lockup in the five `Sidebar` looks, which all 48 copies followed across six pages
- 2.3's six app bars
- 2.1, 2.2 and 2.13, with the logo first in the form, 24 above the heading (the user's call)
- the Foundations catalogue's three rows

The binding check reports only the expected name text. **Not yet:** the link-preview image, with the landing page. Not looked at by eye: the sidebar copies on the four Board pages, which weren't opened.

**Login and Register as split screens 2026-11-29** ([ADR-050](architecture/adr/adr-050-login-and-register-split-screen.md)): the user found both screens too plain, with two thirds of the screen empty white. It was decided over four rounds on a rendered decision page, each option on the real 1440 screen beside the form and the logo. First came four directions for the right side, then geometric people at a board, then an ink scene in a looser style. The user found the first too plain and the second too stiff, then supplied their own drawing of a team planning at a board, and a second one for Register.
- **The layout:** from 1024 up, the form in a 560 column and a pale plum picture side with a headline, a line and the drawing. Below 1024, the form alone. 2.13 is unchanged.
- **The user's calls:** the side stays light in Dark, over my recommendation of light plum on dark, and a second drawing for Register, over the same drawing with its own words. Redrawing the empty-state drawings to match is out of scope.
- **In the file:** 2.1 and 2.2 rebuilt as a `Form side` and a `Picture side`, `size.auth-column` and `size.scene-width` in `base`, and four `color.scene.*` tokens with the same value in both theme sets (228 → 238). The Foundations catalogue has six new rows and reads 238. The binding check reports only the logo's name, and all four Theme × Density combinations were looked at.
- **In the repository:** `brand/illustrations/` holds the two drawings and the user's originals. The traces were simplified to within half a unit with no visible change, from 143 KB and 54 KB to 13 KB and 12 KB, so Penpot and the app draw the same shapes.
- **Found on the way:** `createShapeFromSvg` sizes from the `viewBox` and ignores `width` and `height`. `resize()` with the proportion lock on squashed a group to a square. The plugin's `fetch` never reached a local server.

**A design review, and its fixes, 2026-11-30** ([design-review-2026-11-30.md](architecture/design-review-2026-11-30.md) · [ADR-051](architecture/adr/adr-051-design-review-outcome.md)): a read-only review of the whole file before frontend work, by screen and then the design system. It was published as a private artifact with six questions and 23 recommendations. Verdict: *ready to build from, after three fixes and five decisions*. Every screen group scored in the anti-slop check's *genuine* band (0–13 of 100), and every text pair passes 4.5:1 in both themes. The user took every recommended answer and approved every recommendation, and the same day they were drawn:
- **The three high findings:**
  - the phone boards' labels now say to inspect with Density → Coarse; the file stays in Light + Fine
  - Register's *Create accou* was re-measured
  - the presence cluster lost its overlap, and `spacing.avatar-overlap` is deleted
- **The sign-in screens:** plum Sign in at rest, underlined links, both sides starting at y 136, the scene's headline at 20.
- **Focus:** `Card` FocusVisible, and current-and-focused on `Sidebar row`, `Segment` and `Choice row`. The card's ⋯ is the `Glyph` part's DotsThree in all 729 copies, so the binding check loses its largest expected exception.
- **The state screens:** a title from each message's first sentence. The empty board has an Outline *Add column* at every width.
- **Smaller changes:**
  - lists show 7½ rows
  - field labels at 14/500
  - Q3 Launch Plan is olive, so Create a board preselects steel
  - the sidebar's empty line, and the role on 2.4's baseline
  - variant axes renamed
- **Tokens and parts:** five tokens added (`spacing.auth-top`, `type.link`, `type.label`, `size.list-max-height`, `spacing.baseline-shift`) and one removed: 238 → 241 entries. 35 parts, four with a new look. The Foundations catalogue reads 241.
- **Rules for the scaffold** (ADR-051 §8): shadcn's spare colour variables mapped, variables built from Tailwind's steps, only theme- or density-dependent values as CSS variables, one `IconButton`, and the destructive value noted. The review doc has a heading map per screen.
- **Checks:** the binding check reports only expected rows on every page touched, and the fit check nothing. Looked at in Light + Fine only.
- **Found on the way:** Register's second password rule was clipped by its part, and is fixed. Penpot drops a text's decoration when a typography token is applied, ignores a maximum height on a frame that hugs its content, and can switch a bound margin back to the same value top and bottom.
- **Open:** whether the phone bar shows two faces below 640, since *Q3 Launch Plan* is 5px short at Coarse. And whether two other grey buttons turn plum.

## Second design review: brand identity, the look and the UX ✅ closed 2026-12-10

[Handoff](handoff/handoff-design-review-ux-and-look.md) · [reference study](architecture/design-review-ux-and-look/reference-study.md) · [review.md](architecture/design-review-ux-and-look/review.md) (the record) · [directions](architecture/design-review-ux-and-look/directions.html) · [ADR-052](architecture/adr/adr-052-the-direction-and-the-new-hues.md) to [ADR-060](architecture/adr/adr-060-drawings-on-the-workspace-load-failures.md)

The user found the design generic, with no brand identity of its own, and asked for it to be compared with other task apps before any code was written. It ran in nine steps over fifteen sessions, from 2026-11-30 to 2026-12-10. Impeccable's reference files were the rubric, applied by hand to Penpot exports, since its tools read only code. They were pinned at commit `89dd7ea` and deleted at the close (review.md says how to fetch them again).

- **Reference study** (2026-11-30): Notion, Monday, Trello, ClickUp and Linear, from 42 screenshots of real accounts and the products' design systems. CollaboTask sat in Linear's calm, dense corner, but warm. Ten open places, led by live collaboration given a face and the logo's tilted card.
- **Critique** (2026-12-01): UX 28/40, *Good*; well made, easy to use, and *anonymous rather than generic*. 20 findings, and the user added a 21st (no 404). **Triage:** 18 fix, 3 won't fix.
- **Directions** (2026-12-01): A *Picked up*, B *Who's here*, C *Colour by place*, with one new hue set for all three. **The user picked A, with B's name tag and C's colours on the board** (2026-12-04), and supplied nine state drawings.
- **Recorded** (2026-12-06) as **ADR-052 to ADR-057**, after SRS §5 (`actor_id`), UC-05 (the workspace list carries its boards), §4.3, §6, §9 and US-15:
  - eight new hues, brick to mulberry, five tones each
  - the board's ground and columns in its hue, the logo's three cards as every board's mark, a pale plum sidebar, titles at 600 in deep plum
  - a lifted card tilts −8°; a teammate's change arrives with a moving-plum ring and a name tag
  - the state drawings on a plum shape computed from each one
  - the card composer
  - tabs, *Members*, the 404, four keys, and ADR-051 §10's two answers (two faces on a phone bar; plum on two more form buttons)
- **Drawn** (2026-12-06 to -10): a proof run on 2.5 in three hues, which the user looked at; their six notes became **ADR-058** (space above and below the columns, the name tag a dark pill, a ring on every avatar, an Outline *Add column*). Then the rollout, one page group a session. **ADR-059** sized 2.3's cold-load blocks to its tiles, and **ADR-060** gave 2.3's and 2.4's load failures 2.11's drawing (the user's call).
- **Parts and tokens:** `Tab`, `Composer`, `Board mark` and `Name tag` are new; `Segment` is gone. 241 → **301 tokens**; the 39 old identity tokens are deleted.
- **The final check:** the binding check is clean on all nine pages (about 35,700 shapes), and all four Theme × Density combinations were looked at. Coarse was checked on throwaway copies, because a Density switch on the whole file failed to save at Penpot's gateway. The file is left in Light + Fine.
- **The user's last two answers** (2026-12-10): every board mark at 16 draws the 16 geometry, and the phone bar's title is drawn truncated, *Q3 Launch Pl…*, as code truncates it at Coarse.

ADR by ADR:
- [ADR-052](architecture/adr/adr-052-the-direction-and-the-new-hues.md): direction A, *Picked up*, and the eight new hues.
- [ADR-053](architecture/adr/adr-053-the-board-in-its-colour.md): the board in its hue, the board's mark, and titles at 600 in deep plum.
- [ADR-054](architecture/adr/adr-054-the-move-and-the-name-tag.md): the lifted card's −8° tilt, and a teammate's ring and name tag.
- [ADR-055](architecture/adr/adr-055-the-state-drawings-and-their-shape.md): the user's nine state drawings and the plum shape behind each.
- [ADR-056](architecture/adr/adr-056-the-card-composer.md): the card composer.
- [ADR-057](architecture/adr/adr-057-the-other-ux-fixes.md): the other UX fixes. Tabs, *Members*, the 404, four keys, and ADR-051 §10's two answers.
- [ADR-058](architecture/adr/adr-058-what-the-proof-run-changed.md): the user's six notes on the proof run.
- [ADR-059](architecture/adr/adr-059-workspace-tile-skeleton-height.md): 2.3's cold-load blocks sized to its tiles.
- [ADR-060](architecture/adr/adr-060-drawings-on-the-workspace-load-failures.md): 2.11's drawing on 2.3's and 2.4's load failures.

**Backend items added:** 6 (`actor_id` on every mutation frame, needed before the name tag is built) and 7 (the workspace list carries its boards, and `board_count`, hard-coded to `0`, is fixed).

**Found on the way:**
- Changing geometry inside a part's main can reset every copy's size: fixing the marks inside `Tile` set every tile back to 84 tall. Tiles now hug their content.
- `applyToken` with the token already bound removes the binding; it is the only way found to unbind a size.
- A plugin-fired Density switch can land in the sets but not reach the shapes.
- The plugin can `fetch` from this machine when the server answers with `Access-Control-Allow-Private-Network: true` and CORS headers.

**Not looked at by eye after the last change:** the truncated phone title, because Penpot's export server timed out twice.

**This closes the design work.** What remains is ① scaffolding and the seven backend items.

---

## App-zone scaffold ✅ built 2026-12-12 to 2026-12-16

[ADR-061](architecture/adr/adr-061-the-app-zone-scaffold.md) · [ADR-062](architecture/adr/adr-062-list-max-height-becomes-a-variable.md) · [the plan](handoff/handoff-app-zone-scaffold.md), approved 2026-12-12, with a *Done* note per step that records what changed from it · [`collabotask-frontend/README.md`](../collabotask-frontend/README.md) · branch `feat/app-zone-scaffold`

The foundation and a running app, with no screens: `collabotask-frontend/`, a React 19 + Vite SPA on Tailwind v4, Node 24 and pnpm, in sixteen steps (0–15) over five days. The user wrote the code; each step was reviewed against its plan before its commit.

- **Tooling:** ESLint, Prettier, Vitest with Testing Library, and `pnpm check` (types, lint, format, the token check, 117 tests).
- **Tokens:** Light, Dark, Fine and Coarse as CSS variables, written by hand from the export, and `pnpm check:tokens` to proofread them against it. **ADR-062** came out of step 4: `size.list-max-height` changes with density, so it becomes a variable.
- **Parts:** density set from the pointer before the first render, self-hosted Poppins with `TabularNumber`, Phosphor through one module, the 18 shadcn components the ADRs restyle plus `IconButton`, `Logo`, `BoardMark` and the brand files.
- **Plumbing and routes:** the axios client, the query client, `uiStore` / `wsStore`, `safeNext`; the route tree in data mode, with the guard, the `/` redirect to the remembered workspace, and the 404. Checked in Chromium against the running API.
- **The CSP**, in production builds only, from a small Vite plugin; `connect-src` comes from the env variables.
- **The gallery** at `/dev/components`, dev only, compared with the file's *Components* page. It found four fixes in shared code (a list row's `shrink-0`, Button text at 400, the Calendar's month at 500, no edge on a busy Outline).

The code commits, in order (each step's *Done* note is its own `docs(handoff)` commit, the last `0957ca9 docs(handoff): mark step 14 done, with no co-author line.`):
- `43839cb` feat(app): create the Vite + React app on port 3000
- `6f07ecb` feat(app): add Tailwind v4, shadcn and the app's libraries
- `003113e` chore(app): add ESLint, Prettier, Vitest and pnpm check
- `d87c613` feat(app): add the design tokens as CSS variables and the hue constants
- `110f7d0` feat(app): add pnpm check:tokens, comparing the code's tokens with the export
- `da9e8c2` feat(app): set data-density from the pointer before the first render
- `334dac9` feat(app): self-host Poppins and add TabularNumber
- `2b3435d` feat(app): add Phosphor icons through one module
- `c87d1aa` chore(ignore): ignore .vitest on git and prettier
- `907a4ff` feat(app): restyle Button, Input, Textarea and Label; add IconButton
- `68c2598` feat(app): restyle Skeleton, Sonner and Avatar
- `f8ca86c` feat(app): restyle the menus, popover, dialogs and sheets
- `f396395` feat(app): restyle Select, Command, Calendar, RadioGroup and Tabs
- `155a457` feat(app): restyle the Sidebar to ADR-034
- `279ae46` feat(app): add the logo, the board mark and the brand files
- `5c3a94e` feat(app): add the axios client, query client, stores and safeNext
- `8ed1979` feat(app): add the route tree in data mode, with the guard and the redirects
- `1e8f6f4` feat(app): add the Content Security Policy to the production build
- `63e88e9` feat(app): add the component gallery at /dev/components for the six staged files

Docs on the same branch: the token export (`7096cba`), ADR-061 (`8aea774`), the plan (`6ef2515`), ADR-062 (`22b5e14`), and two corrections found while building, the WebSocket at `/ws` (`9af05b5`) and wrong passwords kept out of the session-ended flag (`63a5d30`).

**Left open, for the feature branches:**
- **Not yet seen:** a busy Ghost button while hovered, the chosen Select item and the chosen day while hovered, the Logo beside the file's *Brand* page (step 14), and the favicon in a real tab (step 10).
- **The people picker's ring** (the current Command row's ring 4px from the input): look again with the real picker and real names (step 14).
- **No screen for a backend that is down** or answers 5xx on first load: the guard rethrows and React Router shows its own page (step 12).
- **The `ws://` origin in the CSP** is unproven until the WebSocket connects (step 13). Still so after step 4b: its browser tests on the production build prove the HTTP origin only.
- **The board route needs its own `ErrorBoundary`** (2.12) when it starts fetching; until then the workspace layout's catches its errors (step 12).

**Next:** the folder structure (below), then step 4a, the CI workflow.

## App-zone folder structure ✅ built 2026-12-17

Settled in one grilling session and recorded as [ADR-063](architecture/adr/adr-063-the-app-zone-folder-structure.md), which narrows ADR-011's folder line, ADR-012's single WebSocket handler and ADR-061's `routes/`. Built on `refactor/frontend-structure`, before any screen.

- **Four layers, imports only go down:** `app/` (router, guard, shell, index redirect) → `pages/` (page files only, grouped by feature: `auth/`, `workspace/`, `board/`, `card/`, `errors/`, `dev/`) → `features/` (never import each other) → `components/`, `hooks/`, `lib/`. `routes/` and `shared/` are gone.
- **Moved so features need nothing from each other:** the signed-in user to `lib/session.ts` and `hooks/use-current-user.ts`; moving a card belongs to `board`. Each feature handles its own WebSocket frames through `wsStore.subscribe`.
- **`components/ui/` is shadcn's alone**; ours go in folders by purpose (`common/` today). A feature folder is `api.ts`, `types.ts`, `schemas.ts`, `hooks/`, `components/`, each created with its first file; no barrel files.
- **Kebab-case names, named exports, `@/` imports with no extension**, enforced by ESLint's built-in rules (one block per feature, generated from `src/features/`) and `pnpm check:names`.
- `pnpm check` and both builds pass: 20 test files, 117 tests (the route test split into `app/guard.test.ts` and `app/index-redirect.test.ts`).

**Next:** step 4a of [`handoff-after-design.md`](handoff/handoff-after-design.md), the CI workflow, on its own branch once this merges.

## CI workflow (step 4a) ✅ merged 2026-12-18 (PR #20)

Plan and decisions: [`handoff/handoff-ci-workflow.md`](handoff/handoff-ci-workflow.md). Built on `ci/github-actions`, merged as `db06c64`. One workflow, `.github/workflows/ci.yml`, two jobs that run at the same time, no monorepo tool.

- **`backend`:** `gofmt`, `go vet`, `golangci-lint` v2.12.2 pinned, then `go test -race ./...` (the integration tests included: Docker is already on GitHub's machines). Go's version comes from `go.mod`.
- **`frontend`:** `pnpm install --frozen-lockfile`, then `pnpm check`. Node comes from `.nvmrc`, pnpm from `packageManager`.
- **When it runs:** pull requests into `main`, and pushes to `main`. No path filters; a new push to a PR cancels its older run.
- **The 64 `errcheck` findings:** `config_test.go` now uses `t.Setenv` (16 tests passing before and after). `.golangci.yml` gains the `std-error-handling` preset, `CloseNow` excluded by name, and `usetesting`. `golangci-lint` reports 0 issues.
- **Also fixed:** Prettier on the app README (`pnpm check` was failing on it since PR #19).
- **Found by the first CI run:** a fresh clone of the backend didn't build, because the generated Swagger package `docs/` was git-ignored. It is now committed (regenerated with swag v1.16.6, which adds the missing `/ws`), and a `backend` step fails when it's stale. See the handoff's *Found on the first CI run*.
- **`gofmt` step 6** of the after-design handoff was already done in `8e14ff0`.

**On GitHub (the user):** PR #20 green on both jobs; a ruleset on `main` (active, no bypass) requires `backend` and `frontend`, and blocks deletions and force pushes; the first run on `main` after the merge is green (backend about 3 minutes, frontend under 1).

**Then, on `ci/path-filter` (2026-12-18):** decision 4 revisited. A first job, `changes` (`dorny/paths-filter@v4`), lets each part run on a PR only when its files change: `backend` on `collabotask-backend/**`, `frontend` on `collabotask-frontend/**` and `docs/architecture/tokens/**`, both on `.github/workflows/**`; a job with nothing to check reports *Skipped*, which counts as passing. Pushes to `main` always run both. The ruleset gains `changes` as a third required check. See the handoff's *Decision 4 revisited*.

**Next:** step 4b, Playwright, with Login and Register.

## Login, Register and the browser tests (step 4b) ✅ built 2026-12-20 to 2026-12-23, merged 2026-12-23 (PR #23)

[ADR-064](architecture/adr/adr-064-the-sign-in-screens-forms-password-limit-and-return-address.md) · [ADR-065](architecture/adr/adr-065-the-browser-tests.md) · [ADR-066](architecture/adr/adr-066-curly-apostrophes-sign-in-placeholders-and-focus.md) · [ADR-067](architecture/adr/adr-067-the-show-password-button.md) · [the plan](handoff/handoff-sign-in-screens.md), approved 2026-12-19 · branch `feat/sign-in-screens`

The app's first two screens, backend item 2, and the first tests that drive a real browser.

- **The server refuses a weak or too-long password** (backend item 2): UC-01's five checks and bcrypt's 72-byte limit, both 400 `VALIDATION_ERROR`. Go and TypeScript are tested on the same file, `docs/spesifications/001-password-rule-cases.json`, so the two cannot drift.
- **Forms are react-hook-form + zod**, the pattern for every later form. shadcn's Field is written by hand in `components/ui/field.tsx`, and the form's email check uses the server's own pattern.
- **Login and Register** on the split layout, with Register's live password checklist. **ADR-066** came out of step 8's review: curly apostrophes in all on-screen text, a placeholder in every sign-in field, and focus staying on the button after a form message.
- **A show-password button in every password field** (**ADR-067**, added 2026-12-23 after the by-hand check): `features/auth/components/password-input.tsx`.
- **The address survives sign-in:** the guard redirects to `/login?next=…`, and both screens honour it.
- **The signed-in check runs behind the form**, always as a fresh request. It has `retry: false` on purpose: the form is already showing, so a second try would only delay the answer.
- **Seven Playwright journeys in Chromium and WebKit**, 14 tests, failing on any console error except the browser's own line for a 4xx. They run on the dev server locally and on the production build, CSP included, in a fourth CI job, `e2e`.
- `pnpm check` passes with 227 tests in 36 files.

**Three things step 11 added that the plan does not mention:**
- **`screenshot: "only-on-failure"`** in `playwright.config.ts`. ADR-065 §7 says the uploaded report has screenshots, and step 10's list of settings left it out.
- **`stdout: "pipe"`** on the API's `webServer` entry. The API logs its fatal errors to stdout, which Playwright hides by default, so a broken migration showed only *exit status 1*.
- **The `e2e` job's Go cache key also includes `pnpm-lock.yaml`.** With `go.sum` alone it would share `backend`'s cache, and could save one without the race build.

The commits, in order:
- `2b7ce9d` docs: add ADR-064 and ADR-065 and the approved plan for step 4b
- `8f9b1ac` docs: settle four open points in the 4b plan
- `4558439` docs: spec the password limit, add the shared examples, move item 2 into 4b, add item 8
- `eae19e0` feat(api): check the four password rules and the 72-byte limit on register
- `8185ee4` feat(app): add react-hook-form, zod, the form parts and the form message
- `ef91328` feat(app): add the password rules and the sign-in schemas, tested on the shared examples
- `08923b5` feat(app): keep the requested address when the guard sends you to sign in
- `17d6deb` feat(app): add the sign-in calls, the error wordings and the signed-in check
- `6061c59` feat(app): add the split sign-in layout
- `97df219` docs: correct step 7 of the 4b plan and note the step 5-7 review's follow-ups
- `3360759` feat(app): build the Login screen
- `6d1368e` feat(app): build the Register screen and the password checklist
- `cbae9d7` test(e2e): add Playwright with the sign-in journeys in Chromium and WebKit
- `4fa8f70` ci: run the browser tests in a required e2e job
- `6900e94` docs: record step 4b (Login, Register and the browser tests)
- `d80c73d` docs: correct the dark mode check in the 4b plan
- `8f48c68` feat(app): add a show password button to the sign in screens

**The PR's first run was green on all four checks**, which settles what could only be proven there: WebKit on Linux, whose console wording the 4xx exemption depends on, and `localhost` in CI, which can resolve to IPv6. Not looked at: whether a later run restores the `e2e` job's own Go cache. It affects only the time.

`e2e` is now a required check in the ruleset on `main`.

**Left open:**
- **Some register requests answer 500 where they should answer 400** (confirmed by request, 2026-12-22). `ValidateRegisterInput`'s five older checks return plain errors, which `MapDomainError` turns into 500.
  - A name of only spaces, or an email such as `o'brien@example.test`: only a direct API call reaches these, because the form stops both.
  - **A name of 255 characters or fewer but over 255 bytes** (200 `é`, for example): the form lets it through and shows *Something went wrong on our side. Try again.* The server counts bytes; the form, Gin and the database count characters.
  - Both are the new **backend item 9** in `CLAUDE.md`.
- **The design file is behind the code:** Penpot's 2.1 and 2.2, and the inventory's Account page row, still lack ADR-066's placeholders (its downstream edits 4 and 5) and ADR-067's show-password button (its edit 3).
- **The `ws://` origin in the CSP** is still unproven, because nothing connects a WebSocket yet.
- **2.13 *Session expired*** is still a placeholder.

**Next:** step 5 of [`handoff-after-design.md`](handoff/handoff-after-design.md), the eight backend items.
