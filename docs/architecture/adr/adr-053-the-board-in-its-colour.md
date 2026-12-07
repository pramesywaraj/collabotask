# ADR-053: The Board in Its Colour, the Board's Mark, and the Titles

- **Status:** Accepted (2026-12-06). **§6's 104 corrected by [ADR-059](adr-059-workspace-tile-skeleton-height.md)** (2026-12-07): a tile with the marks row is 108 at Fine, since the tile's rows are `spacing.tile-row-gap` 8 apart. **§8's Ghost *Add column* superseded by [ADR-058](adr-058-what-the-proof-run-changed.md)** (2026-12-07): it is an Outline button. §8's other rules stand: the resting board has no plum button, and 2.10's stack button is Primary. **Not drawn yet**: step 8 of the second design review draws it, starting with a proof run on 2.5.
- **Date:** 2026-12-06
- **Scope:** where a board's hue goes now that it is more than a stripe, the mark that replaces the stripe, the square and the tile's rail, the sidebar's fill, the titles, the tiles' counts, 2.3's tiles and *Add column* in the bar. Chosen in the second design review ([ADR-052](adr-052-the-direction-and-the-new-hues.md) §1). It **supersedes** or **narrows** these, and nothing else in them:
  - [ADR-017](adr-017-ui-foundations.md) §2's grey panels and §3's *near-monochrome* board, **on the board only**: the canvas and the columns take the board's hue (§1). §3's *one plum button* on the resting board goes too (§8)
  - [ADR-017](adr-017-ui-foundations.md) §3.3's last paragraph: `background_color` is no longer *demoted to an identity accent*. On the board it is the place (§1), and elsewhere it is a mark (§2)
  - [ADR-037](adr-037-board-at-rest.md) §2, the 4px strip under the bar, and §3's Primary *Add column*
  - [ADR-033](adr-033-workspace-screens.md) §3's left rail and Count chips on tiles
  - [ADR-034](adr-034-side-menu.md) §10.2's page-white sidebar and §10.4's 12px square; [ADR-035](adr-035-sidebar-loading-failure-and-switcher-mark.md) §7's square in the row's slot
  - [ADR-027](adr-027-column-header.md) §2's title weight
  - [ADR-051](adr-051-design-review-outcome.md) §3's Outline *Add column* in the empty board's stack, which becomes Primary
  - It **extends** [ADR-049](adr-049-the-logo.md): the logo's three cards become every board's mark
- **Upstream edits, made first:** SRS UC-05 (the workspace list carries `boards`, and `board_count` is their number) and SRS §4.3 (what the colour does), both 2026-12-05. **Backend item 7** in CLAUDE.md.

## Context

The critique's L1 and L2: what is CollaboTask's own is drawn smallest, and the board's colour doesn't register. On 2.5 a board's hue was a 1200 × 4 line under the bar. Covering the logo, any board looked like any calm Kanban, and every board looked grey.

The user chose A, *Picked up*, for everything around the board, and C, *Colour by place*, for the board itself (ADR-052 §1). Four smaller findings rode along: L4 (a column title is lighter than its cards), L5 (the tile's left rail is on Impeccable's refuse list), L7 (2.3 is the plainest screen) and L8 (counts on tiles look like tags). U3 also lands here: the board's loudest button was its rarest action.

## Decision

### 1. On the board, the canvas is the hue's ground and the columns its column tint

- **The canvas** is `color.identity.<hue>.ground`. **The column panels** are `color.identity.<hue>.column`. **Cards stay `color.card`**, white in Light.
- **Wherever the board's canvas shows**: 2.5 and its states (2.7, 2.9, 2.10), the card drawer's board behind the dimming, 2.14 and 2.15. 2.8, 2.11 and 2.12 sit on the ground too when the hue is known.
- **When the hue isn't known yet**, the neutral `color.board-canvas` and `color.board-column` stand. That is a link opened straight to a board before any list has loaded (ADR-038 §9), or a board that can't be opened. The ground arrives with the board in one step, with no transition: it is the page filling in, not a change someone made.
- **The two neutral tokens stay** for that case. Every board surface reads them, so in code the board sets them to its hue (§10).
- **Not on the bar or the sidebar.** The bar stays `color.background` and the sidebar pale plum (§3), and both carry the board's mark (§2). The colour ends where the board ends.

**ADR-017 §3's *colour is an event, not a texture* is set aside on the board**, and only there. The ground never changes while you're on it. This is one of ADR-052 §2's accepted risks.

**What it measures**, across the eight hues:

| | Light | Dark |
|---|---|---|
| A card against its column | 1.11 – 1.12 (grey: 1.09) | 1.12 – 1.13 |
| The column against the ground | 1.44 – 1.49 (grey: 1.15) | **1.09 – 1.11** |
| Muted text on the column | 6.80 – 6.89 (grey: 6.99) | 11.39 – 11.49 |
| Muted text on the ground (2.10's stack) | 4.57 – 4.78 | 12.51 – 12.72 |
| A title (§4) on the ground | 7.27 – 7.61 | 11.77 – 11.97 |
| `color.foreground` on the ground | 10.47 – 10.97 | — |

In Light the panels stand out from the canvas better than they did. In Dark they don't (L9, ADR-052 §8).

### 2. The board's mark: the logo's three cards, straight, in the hue

**The mark is ADR-049's straight version** (the one for below 24px) in `color.identity.<hue>.mark`: three cards on a 32 grid, with no tilt. The tilt belongs to the logo and to a card on the move (ADR-054).

| Where | Size | Replaces |
|---|---|---|
| The sidebar's board rows, in the 16 slot | `size.icon` 16 | the 12px square ([ADR-034](adr-034-side-menu.md) §10.4) |
| The board's bar, before the name, `spacing.icon-gap` 8 from it | `size.board-mark` 20 (new) | the 4px strip ([ADR-037](adr-037-board-at-rest.md) §2) |
| A board tile, before the name | `size.board-mark` 20 | the left rail ([ADR-033](adr-033-workspace-screens.md) §3) |
| A workspace tile on 2.3 (§6) | `size.icon` 16 | — |

- **Two sizes, not four.** The directions page drew 16, 18, 20 and 22 for the four places. One mark needs no more than two sizes, so the tile row takes the sidebar's 16 and the bar takes the tile's 20.
- **It is decorative.** It is hidden from screen readers, because the name beside it carries the meaning.
- **It falls back on read**, as the colour always has (ADR-052 §6).
- **The strip's 4px of height comes back to the board.** Phone and desktop card counts gain 4px (ADR-023 §2.4, ADR-037 §4). A phone column still shows five cards and a peek.
- **Contrast**: 3.11 to 9.32 in Light on the white bar, a white tile and the pale plum sidebar, and 4.77 to 13.42 in Dark. Moss on the sidebar is the lowest.

`size.board-rail` and `size.swatch` are retired.

### 3. The sidebar is pale plum

- **Fill `color.sidebar`**: `#F4F0FA` in Light and `#191422` in Dark. The Light value is the sign-in's pale plum. It is a token of its own, not `{color.primary-subtle}`, which is Busy's fill: the same number, a different job ([ADR-022](adr-022-form-control-geometry.md) §4).
- **The current row's fill is `color.sidebar-current`**: `#FFFFFF` in Light and `#241D33` in Dark, under ADR-034 §10.3's plum text and plum edge, which stand. Other rows have no fill.
- **The sidebar's right rule stays.** In Light the sidebar is 1.12 against a white page, and in Dark 1.10 against the canvas.
- **The slide-over below 1024** is the same column, so it is pale plum too.

| | Light | Dark |
|---|---|---|
| Plum text on the sidebar | 5.83 | 6.30 |
| Plum text on the current row | 6.54 | 5.65 |
| Normal text on the sidebar | 15.57 | — |
| Muted text on the sidebar | 6.79 | 12.11 |

**If the proof run reads generic**, the sidebar goes back to `color.background` first (ADR-052 §2). The tokens stay, so that is a value change.

### 4. Titles in the wordmark's voice

- **`type.title` (20/28) and `type.heading` (28/36) go from 500 to 600, with −0.01em letter spacing.** That is the wordmark's weight (ADR-049). Both tokens change, so everything that uses them does.
- **The page's own title is deep plum**, `color.title`: `#3B2F57` in Light and `#D6C7EE` in Dark. These are `color.logo.still`'s values, kept as a token of their own by ADR-022 §4. It goes on:
  - the board's name in the bar;
  - 2.3's and 2.4's headings;
  - the state stacks' titles (2.8 to 2.12, the 404 and U12's workspace screen, [ADR-057](adr-057-the-other-ux-fixes.md));
  - the headings of 2.1, 2.2 and 2.13.
- **A card's title in the drawer keeps `color.foreground`.** It is content, not the name of a place. It still takes 600 from `type.title`.
- **Contrast**: 12.14 on white, 7.27 to 7.61 on the Light grounds, 12.48 on the Dark page and 11.77 to 11.97 on the Dark grounds.
- **ADR-017 §3.1's plum places are unchanged.** Deep plum is the wordmark's colour, not `color.primary`. It never carries state, like the logo.

### 5. Column titles at 600 (L4)

A new type token, **`type.column-title`**: 14/20 at 600, in `base`. The column title moves from `type.body` 400 to it. A column's label is now heavier than its cards' 500 titles, which was the point of L4.

It is a token rather than a weight set on the text, because Penpot drops a text's typography binding when its weight is bound alone ([ADR-041](adr-041-the-card-drawers-pickers.md)). The colour stays `color.foreground`.

### 6. Tiles: the mark leads, the counts are plain, and 2.3 shows each workspace's boards

- **A board tile** loses its left rail and gains the mark (§2) before the name.
- **The counts become plain text (L8)**: `type.meta` in `color.muted-foreground`, joined by ` · ` as the card's meta row is. A board tile reads *Member · 12 cards · 3 members*, and a workspace tile *Admin · 11 members · 6 boards*. The tile no longer uses the Count chip. The column header still does (ADR-026), where it sits apart from the title.
- **A workspace tile on 2.3 (L7)** gains a row under its counts: **its boards' marks**, at 16, `spacing.list-gap` 4 apart, most recent first. After six marks comes *+N* in `type.meta`. A workspace with no boards shows no row; its count says *0 boards*.
- **The marks come from the workspace list.** SRS UC-05 now carries `boards: [{ id, title, background_color }]`, the active boards you can see, and `board_count` is that list's length. That was the user's design, over my recommendation to fetch each workspace's board list from the browser. One request carries every workspace, so 2.3 loads or fails as a whole. It also keeps a count from revealing a private board you haven't joined. **Backend item 7**, which also fixes `board_count`, today always `0`.
- **The list goes stale when a board does.** Creating, archiving, unarchiving or deleting a board, and joining or leaving a private one, refetches the workspace list as well as the board list.
- **A tile's height** at Fine is 84 without an action, and 104 with the marks row (84 + 4 + 16). The action row's tiles (*Join*, *Unarchive*) are unchanged at 128 and 140.

### 7. Tile names and the width of a tile

The tile's minimum width (`size.tile-min-width` 264, ADR-033 §4) was measured on two Count chips. Plain text is narrower, so 264 still fits *Member · 88 cards · 88 members*. No change.

### 8. *Add column* in the bar is a quiet button with a plus (U3)

- **The Button gains a third kind, Ghost**: no fill and no edge at rest, `color.foreground` text, and Phosphor `Plus` at `size.icon` `spacing.icon-gap` before the label. **Hover and pressed bring in the edge ladder** (`color.border-hover`, `color.border-pressed`) and focus adds `shadow.focus-ring`. That is ADR-018 §6's channel, so there is no new one.
- ***Add column* in the bar is Ghost**, from 640 up. Below 640 it stays first in the board ⋯ ([ADR-039](adr-039-drag-and-phone-board.md) §7).
- **The resting board now has no plum button.** ADR-017 §3's *one plum button* was that button. Plum shows where you are, the sidebar's current row. It also shows what you are doing: the composer's *Add card* ([ADR-056](adr-056-the-card-composer.md)) and a confirmation.
- **2.10's stack button becomes Primary.** [ADR-051](adr-051-design-review-outcome.md) §3 made it Outline beside the bar's plum one. Now it is the only strong action on the screen, beside the message that asks for it.

### 9. What was measured again on the coloured columns

Everything ADR-017 to ADR-051 measured on the grey column, measured again across the eight column tints. These are the numbers step 8 checks by eye.

| On the column | Light (grey) | Light, new | Dark, new | Verdict |
|---|---|---|---|---|
| Muted text | 6.99 | 6.80 – 6.89 | 11.39 – 11.49 | passes |
| The skeleton block ([ADR-029](adr-029-skeleton-block.md)) | 1.15 | 1.12 – 1.13 | 1.12 – 1.13 | decorative; check by eye |
| The Count chip ([ADR-026](adr-026-count-chip.md)) | 1.15 | 1.12 – 1.13 | 1.12 – 1.13 | its digits carry it; check by eye |
| The header's rule and *Add card*'s stuck rule ([ADR-037](adr-037-board-at-rest.md) §4) | 1.15 | 1.12 – 1.13 | — | decorative, as before |
| The drop-target tint, `color.drag-over` ([ADR-039](adr-039-drag-and-phone-board.md)) | 1.37 | 1.33 – 1.34 | 1.42 – 1.44 | a grey on a coloured column; check by eye |
| Muted text on that tint | 5.12 | 5.12 | — | passes, unchanged |
| The moving-plum ring and the name tag | — | ADR-054 §5 | | |

**The drop-target tint stays grey.** The other choice was the hue's ground on the column body, which is as strong (1.44 to 1.49). It would make a column you're over the same colour as the canvas, so the column's outline would vanish under the card you're carrying. If the grey looks dirty on a warm column in the proof run, this is the question to reopen.

### 10. The code

- **The board's route sets two CSS variables on its root element**: `--board-canvas` and `--board-column`, from the hue's ground and column for the current theme. Everything that already reads them follows: the canvas, the panels, the header, *Add card*'s footer. `:root`'s neutral values stay as the fallback (§1).
- **`--sidebar`, `--sidebar-current` and `--title`** join §9 in both modes. shadcn's `Sidebar` has its own `--sidebar` variable; map it to this one.
- **`BoardMark`** is one inline SVG component, three `<rect>`s, taking a hue and a size. It replaces the square, the strip and the rail.
- **`type.column-title`** and the 600 titles are Tailwind classes, not variables (ADR-051 §8 rule 3).
- **The workspace list's query** is invalidated by every mutation in §6's list, in the same `onSettled` that invalidates the board list.
- **A Ghost button** is shadcn's `ghost` variant restyled to the edge ladder.

## Options considered

- **A's wash over the canvas**, the direction's own answer. The user took C's ground and column tint instead. The wash was paler and kept the panels grey.
- **The bar tinted** (B's answer). It put the colour in the chrome, and the board stayed grey.
- **C's lettered squares for workspaces on 2.3.** They give workspaces a colour they don't have in the data.
- **2.3 fetching each workspace's board list** from the browser, my recommendation for L7's data. It makes one request per workspace and lets a tile's count disagree with its marks. The user's design, the list carrying its boards, is one request and one truth.
- **A 500 column title.** L4's fix was marked 600 at triage.
- **Outline for *Add column*** (C's answer). It keeps an edge on the resting board's rarest action.

## Out of scope (deferred, recorded)

- **Dark, by eye**, and L9 (ADR-052 §8).
- **What a workspace's own colour would be.** Workspaces have none.

## Downstream edits this ADR requires

1. **SRS UC-05, §4.3, §6 and §9** — done (2026-12-05). **CLAUDE.md** backend item 7 — done.
2. **Annotate the Status lines** of ADR-017, -023, -026, -027, -033, -034, -035, -037, -039, -049 and -051.
3. **frontend-architecture.md**: the board's two variables, `BoardMark`, and the workspace list's refresh rule.
4. **Penpot, step 8**: tokens `color.sidebar`, `color.sidebar-current`, `color.title`, `type.column-title`, `size.board-mark` (eight entries); retire `size.board-rail` and `size.swatch`; change `type.title` and `type.heading`. The Button gains `Kind` Ghost. The `Tile`, `Sidebar row`, `Sidebar` and `Column header` parts change. The proof run is 2.5 with three hues, among them ochre or olive beside the sidebar.
