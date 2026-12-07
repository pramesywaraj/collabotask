# ADR-058: What the Proof Run Changed

- **Status:** Accepted (2026-12-07). Drawn on the proof run's boards (2.5 in olive and its ochre and lake copies) and on the parts they use; the other screens follow in step 8's rollout.
- **Date:** 2026-12-07
- **Scope:** the user's six notes on step 8's proof run of the second design review ([review.md](../design-review-ux-and-look/review.md) › *The proof run (step 8)*), decided on a rendered page, [`step8-proof-decisions.html`](../design-review-ux-and-look/step8-proof-decisions.html). It **supersedes** or **narrows** these, and nothing else in them:
  - [ADR-023](adr-023-spacing-between-objects.md) §2.3's zero padding above and below the columns (§1). Its card-count sums are re-run below
  - [ADR-052](adr-052-the-direction-and-the-new-hues.md) §3's tone table: **ink** no longer colours a name tag's words but fills the tag, **tint** colours the words, and **mark** also rings every avatar (§2, §3)
  - [ADR-053](adr-053-the-board-in-its-colour.md) §8's Ghost *Add column* (§4). Its other rules stand: the resting board has no plum button, and 2.10's stack button is Primary
  - [ADR-054](adr-054-the-move-and-the-name-tag.md) §5's *Fill*, *Words* and *Face* rows (§2), and its life's face stage and *a fourth change shows its face only* (§5). The tag's place, height, edge, width, its 3 s, *one tag per card*, *only on moves and new cards* and every *no tag* rule stand
- **Upstream edits:** none. No story, endpoint or schema changes.

## Context

Step 8 drew 2.5 in olive with copies in ochre and lake. The user looked at it and sent six notes:

1. the board needs space above and below the columns;
2. the pale plum sidebar still sits well beside a board of another hue;
3. the name tag should stand apart from the board, in its fill and its edge;
4. avatars need a thin ring;
5. *Add column* should stand out more, perhaps filled, and the lone face on a card's top edge looked like a mistake;
6. the Full tag's words are packed against its end.

Note 6 was a drawing mistake. The tag's 8px end padding had been set in Penpot's *simple* padding mode, which uses a lone value for the left side ([ADR-046](adr-046-stage-6-final-check.md), *Operational note*). So the words ended flush with the pill. Notes 1, 3, 4 and 5 each reopen a recorded decision, and were drawn as options at real size. **The user took every recommendation** (review.md records the table).

## Decision

### 1. The columns sit in a frame: `spacing.column-gap` above and below

- **The board's canvas pads its top and bottom by `spacing.column-gap`**, 8 at Fine and 12 at Coarse, the same as the gutter between two columns. Its sides keep `spacing.screen-x` 16. No token is added: the gap is bound by rule, as `spacing.card-gap` is under the column header ([ADR-037](adr-037-board-at-rest.md) §1).
- **A long column now ends `spacing.column-gap` above the bottom of the screen**, not at it. *A column is as tall as its content, at most to the bottom* (ADR-037) becomes *at most to the canvas's padding*.
- **What it costs, re-running ADR-023 §2.3's sums:**
  - ADR-017 §1's desktop: 900 − 88 − 56 − 16 − 36 = 704 becomes **688**. The eight-card target holds, as ADR-023 §2.3 already found for twice this.
  - ADR-019 §7's phone at Coarse: the peek of the sixth card ([ADR-039](adr-039-drag-and-phone-board.md) §9's 44, then 48 once [ADR-053](adr-053-the-board-in-its-colour.md) gave back the rail's 4) **falls to 24**. The phone still shows 5 whole cards and a part of the sixth.
- **Why the gutter's value**, and not the screen edge's 16: at 16 above and below the peek falls to 16, barely a card's edge. Above only leaves the bottom uneven. And a frame as wide as the gutters makes the columns read as one set.

### 2. The name tag is a dark pill in the person's colour

| Piece | Value |
|---|---|
| Fill | the person's `color.identity.<hue>.ink` |
| Words | the person's `.tint`, `type.meta` at 500 |
| Face | their Avatar at 18, unchanged (tint circle, ink initials, §3's ring), on a 22 seat filled with the tag's own fill |
| Padding | 2 at the start, before the face; **`spacing.inline-gap` 8 at the end**, after the words (§6) |

The place, height, 2px `color.board-column` edge and width rules of ADR-054 §5 stand.

- **Why:** the tint fill measured about 1.02:1 against a column of the same hue, so the tag vanished whenever a person's hue was the board's. The ink fill stands apart from every ground, column and card in all eight hues. The words keep the same pair ADR-054 measured, swapped, so they stay at **7.77 to 8.40 in Light**.
- **In Dark the swap gives a pale pill with dark words**, since Dark's ink is light and its tint dark. Its edge still cuts across the card's border. Dark is looked at before it ships (ADR-052 §8).
- **The tag is the loudest thing on the board for its 3 seconds.** That is the point: it is how a teammate's move is noticed.

### 3. Every avatar has a 1px ring in the person's mark

- **The `Avatar` part's circle gains an inner 1px ring** (`border.width`) in the person's `color.identity.<hue>.mark`, in every hue. It is set on the part, so every copy follows: on cards, in the presence cluster, in person rows, in the sidebar's user row and in the name tag.
- **Why:** a pale tint measures about 1.1:1 on white, so the circle's edge vanished and only the initials showed, on cards as much as in the sidebar. One rule keeps a person the same everywhere.
- **The neutral looks** (Unknown, Muted, the `+N` seat) have no hue, so they have no ring.
- **The presence cluster's 2px `shadow.avatar-ring`** in the page colour ([ADR-031](adr-031-presence-cluster.md)) stays outside it.
- **The ring is drawn inside the circle**, so no size or spacing changes.

### 4. *Add column* in the bar is an Outline button

- **The Button's Outline `Kind`** ([ADR-033](adr-033-workspace-screens.md) §6): white with a grey edge, `color.foreground` text, with the Phosphor `Plus` before the label. It is plainly a button and easy to find, and the cards stay the loudest thing on the board.
- **U3's answer stands:** a filled plum button pulled the eye on every visit, for an action taken a few times in a board's life. The resting board still has no plum button. Where adding a column *is* the next step, on the empty board (2.10), its stack button stays Primary (ADR-053 §8).
- **The Ghost `Kind`** made for it stays in the Button part, unused. It goes at the rollout if no screen needs it.

### 5. The tag and the ring leave together

- **No face stage.** After its 3 seconds of being seen, the tag goes with the ring, and the card is plain. A lone face on a card's edge read as a misplaced assignee (the user's first reaction).
- **Nothing is lost for someone who wasn't looking.** The 3 seconds count only while the card is in view and the tab is in front (ADR-054 §3), and the screen reader hears every move (ADR-054 §6).
- **At most three full tags at once** stays. A fourth change in the meantime gets the turn and the ring, **without a tag**, in place of *its face only*.
- **The `Name tag` part loses its `Face` look**, so it has one look. Its `State` axis stays with the one value *Full*, because Penpot keeps at least one property on a part with looks.

### 6. The tag's end padding is 8

ADR-054 §5's value, now drawn on the right: the tag's padding is set per side (Penpot's *multiple* mode), 0 on the left, so the face's seat starts the pill, and `spacing.inline-gap` on the right.

### 7. The code

- **The board's canvas** takes `py-[var(--column-gap)]`, and a column's `max-height` subtracts it twice.
- **The tag** takes the person's ink as its background and their tint as its text, both read from ADR-052 §9's hue constant, as the avatar's are. No CSS variable is added.
- **The avatar** is `ring-1 ring-inset` in the person's mark (an inset `box-shadow`), beneath the cluster's `ring-2 ring-background`.
- ***Add column*** is shadcn's `outline` button, restyled to the edge ladder ([ADR-033](adr-033-workspace-screens.md) §6).
- **The ring and tag map** (ADR-054 §8) drops the minute's timer. A card leaves the map when its 3 seconds end.
- **No token** is added or retired. The catalogue stays 332 until the rollout retires the old 32.

## Options considered

All of them were drawn on the decision page.

- **Space:** 16 above and below (peek 16), 16 above only (peek 32 and an uneven bottom), or none (the columns touch the bar).
- **The tag:**
  - a white pill with a 1px edge in the person's mark, where only the thin edge separates it from the white card;
  - today's tint fill plus that edge, ADR-054 §5's own fallback, where only the edge shows when the hues match;
  - today's tag.
- **The ring:** grey on every avatar (separates, but doesn't help tell people apart), or in the sidebar only (a person looks different in different places), or none.
- ***Add column*:**
  - filled plum, the user's first idea, which undoes U3;
  - a Ghost with plum words, where plum otherwise means *where you are*;
  - today's Ghost, which reads as words until you point at it.
- **After the 3 seconds:** a small pill with the face and first name for a minute (a busy board collects pills), or today's lone face.
- **The end padding:** 12, which is 4 wider and cuts the words off sooner on a narrow card.

## Out of scope (deferred, recorded)

- **Dark, by eye**: the pale pill, and the ring on Dark's tints (ADR-052 §8).
- **Coarse, by eye**: the 12 above and below, and the phone's 24 of the sixth card, on 2.15 at the rollout.

## Downstream edits this ADR requires

1. **Annotate the Status lines** of ADR-023, ADR-052, ADR-053 and ADR-054. Done with this ADR.
2. **review.md** › *The proof run (step 8)*. Done.
3. **Penpot, the proof run:**
   - the `Avatar`'s ring;
   - the `Name tag`'s fill, words, seat and padding, and its `Face` look removed;
   - 2.5 and its two copies: the canvas padding, *Add column* as Outline, and the face removed.
4. **Penpot, the rollout:** the canvas padding on every board screen (2.7, 2.9, 2.10, 2.14, 2.15, what opens over the board, the Card page), measured again at Coarse on 2.15.
5. **frontend-architecture.md** › *WS event routing*: the ring and tag map without the minute.
