# ADR-054: The Move, and the Name Tag

- **Status:** Accepted (2026-12-06). **§5's *Fill*, *Words* and *Face* rows and its face stage superseded by [ADR-058](adr-058-what-the-proof-run-changed.md)** (2026-12-07): the tag is a dark pill (the person's ink, words in their tint), its end padding is drawn, and the tag leaves with the ring after 3 s. A fourth change at once gets the ring without a tag. §8's minute timer goes with it. **Not built**: the name tag needs backend item 6 (`actor_id`). **Not drawn yet**: step 8 draws the looks.
- **Date:** 2026-12-06
- **Scope:** the second design review's signature move: the tilt, the moving-plum ring and the name tag ([ADR-052](adr-052-the-direction-and-the-new-hues.md) §1). It **supersedes** or **narrows** these, and nothing else in them:
  - [ADR-018](adr-018-state-vocabulary.md) §8's *"It needs no actor field"*. What triggers motion is unchanged, but a moved card now says who moved it (§5)
  - [ADR-018](adr-018-state-vocabulary.md) §4, state 7: the lifted card's `scale(1.02)` becomes a −8° tilt (§1). State 5's `scale(1.01)` stands
  - [ADR-039](adr-039-drag-and-phone-board.md) §6's 2%, for the same reason
  - [ADR-018](adr-018-state-vocabulary.md)'s channel ledger: motion gains a colour that stays after it (§3), and a name
  - It **extends** [ADR-049](adr-049-the-logo.md): the logo's tilted, moving card becomes the product's move
  - It **narrows** ADR-018 §8's open WCAG 4.1.3 gap: moves and new cards are announced (§6)
- **Upstream edits, made first:** SRS §5.2 *Actor*, §5.3 and §9 (2026-12-04): every mutation frame carries `actor_id`. US-15 gains *And they can see that I moved it*. **Backend item 6** in CLAUDE.md.

## Context

ADR-018 §8 gave motion one meaning: *this changed because someone else acted*. It was buildable without knowing who acted, because motion fires when a card's position changes, and your own drop is already in place. But the critique found (L1, U5) that a teammate's move was a 200ms slide with no name, and nothing stayed afterwards. Live collaboration is the product's promise, and its only trace was gone before you looked.

Direction A made the move CollaboTask's own: the logo is three cards, one of them tilted, picked up. Direction B put a name on every change. The user took both (ADR-052 §1), so U5 came into scope, and the SRS was edited first.

## Decision

### 1. Your drag: the card tilts −8° when it lifts

- **Lifted (state 7) is Rest with `shadow.dragged`, turned −8°** about its centre, the logo's angle. It replaces `scale(1.02)`. The card keeps its size.
- **Armed (state 5) does not tilt.** The held press keeps ADR-018 §4's ramping shadow and `scale(1.01)`. The tilt is the moment the card leaves its place, not the moment before.
- **On the drop the card is straight at once.** Your own drop renders without a transition (ADR-018 §8), and that holds for the turn too.
- **A column doesn't tilt.** It isn't a card, and the logo's tilted thing is a card. A column drag stays as ADR-039 §4 draws it.
- **More than three cards moving in one second don't tilt** (§2). That can only happen with a teammate's moves.

### 2. A teammate's move: the card arrives tilted and straightens

- **The card travels to its new place over ADR-018 §8's 200ms, `cubic-bezier(0.2, 0, 0, 1)`, and turns from −8° to 0° in the same movement.** It lands straight.
- **A new card from a teammate** appears with the same turn, using ADR-018 §8's *appearing* row.
- **ADR-018 §8's rules stand.** A refused move of yours snaps back with no turn. A move that crosses the edge of what you can see cuts instead of travelling, and a card that cuts has no turn.
- **A burst** of more than three cards in one second, from any number of people, moves as ADR-018 §8 says but without the turn. Six tilted cards at once reads as noise, not as someone working.

### 3. Then the card keeps a moving-plum ring for 3 seconds

- **A 2px ring in `color.moving`** replaces the card's edge, like the focus ring but with no gap. It lasts **3 seconds of being seen**: the time counts only while the card is in view and the tab is in front. So a card moved below the fold, or while you were in another tab, is still marked when you look.
- **It leaves over 200ms with ADR-018 §8's leaving ease.** It is part of the board object's move, not chrome.
- **A move and a new card get it.** An edit, a delete and a cascade (a card unassigned because its person left) don't, as SRS §5.3 says for the tag (§5).
- **`color.moving` is new**: `#9475CC` in Light and `#A78BD9` in Dark. The logo's `color.logo.moving` keeps `#A78BD9` in both themes. The user chose the darker Light value (review.md › *Record*, question 2) because the logo's `#A78BD9` measured 2.86:1 on a card and 2.55:1 on the new column tints.

| `color.moving` against | Light | Dark |
|---|---|---|
| A card | 3.70 | 5.30 |
| The column tints | 3.30 – 3.34 | 5.93 – 5.98 |
| The focus ring, `color.primary` | 1.77 | **1.00** |

**In Dark the ring is the focus ring's colour.** `color.primary` is `#A78BD9` in Dark too. The two still differ in shape: focus has a 2px gap between the card and the ring, and the moving ring doesn't. That is enough while Dark doesn't ship. Before it does, look at a focused card next to a moved one.

> **The dashed landing place keeps `color.drop-placeholder`.** The question-2 answer said `color.moving` would draw it too. Measured while writing this ADR, on the drop-target tint it sits on, moving plum is **2.48:1** in Light. That is under the 3:1 a shape you need in order to understand the screen must meet, where stone-600 is 5.12. In Dark it would be 4.17. So the outline stays as [ADR-039](adr-039-drag-and-phone-board.md) §3 draws it, and `color.moving` is the ring alone. A plum outline would need a lighter drop-target tint. **The user confirmed stone-600 on 2026-12-06.**

### 4. With reduced motion

**No turn, no travel.** Under `prefers-reduced-motion: reduce`:
- a teammate's card cross-fades from its old place to its new one over 110ms, as ADR-018 §8 says;
- the ring still comes, and still lasts 3 seconds;
- the name tag still comes, without sliding;
- your own lifted card doesn't tilt; the shadow carries it.

The ring and the tag are not motion, so they stay. They do the work the movement did.

### 5. The name tag says who

A teammate's moved or new card carries **a tag at its top right**: their face and *Maya moved this* or *Maya added this*.

| Piece | Value |
|---|---|
| Where | 8 in from the card's right edge, centred on its top edge (half above, half on the card) |
| Height | `size.name-tag` 22 (new, `base`), `radius.full` |
| Fill | the person's `color.identity.<hue>.tint` |
| Words | the person's `.ink`, `type.meta` at 500, the first word of their name, then *moved this* or *added this* |
| Face | their Avatar at 18 (the tag less 4), 2 from the tag's left edge, `spacing.icon-gap` before the words, with a ring in the tag's own fill |
| Edge | a 2px ring in `color.board-column`, so the tag cuts cleanly across the card's edge |
| Width | the words' width, at most the card's less 16, then an ellipsis |

**Its life**, which the user chose (review.md › *Record*, question 3, B's rule):
- **The full tag lasts as long as the ring**, 3 seconds of being seen (§3).
- **Then it shrinks to the face**, an Avatar at `size.avatar`, in the same place, **for a minute**, then goes. A minute is enough to look back from another column and see who moved what.
- **One tag per card**: a newer change by someone else replaces it.
- **At most three full tags at once** on the board. A fourth change shows its face only, at once.
- **Only on moves and new cards.** No tag on an edit, a delete or a cascade.
- **No tag on your own changes** (`actor_id` is you), and on another tab of yours the change still shows as yours: a move you made elsewhere moves and gets the ring, but no tag.
- **No tag for a stranger.** If `actor_id` doesn't match anyone present, on the roster or seen this session (SRS §5.3), the card still turns and rings, without a name.

**What it measures.** The words on the tint are 7.77 to 8.40 in Light and 9.18 to 9.43 in Dark. **The tag's fill barely separates from a column** (about 1.02 when the person's hue and the board's hue are the same). That is acceptable because the tag isn't a control and its words and face carry it, but it is ADR-052 §2's proof-run check. If it disappears by eye, the tag gains a 1px edge in the person's `.mark`.

### 6. The screen reader hears the move

- **A polite live region announces each move and each new card**: *Maya moved “Fix login bug” to Done.* and *Maya added “Fix login bug” to To do.*
- **Without a name**: *“Fix login bug” was moved to Done.*
- **A burst of more than three in a second gets one summary**: *Maya moved 5 cards.*, or *5 cards were moved.* when more than one person moved them.
- **Nothing for your own changes.** You know what you did, and your drag already has its own announcements (ADR-019).

This answers ADR-018 §8's open WCAG 4.1.3 gap for moves and new cards. It leaves edits and deletes as they are: ADR-044 already gives a deleted card its toast.

### 7. Tokens

- **`color.moving`**, once in each theme set (§3).
- **`size.name-tag`** 22, in `base`.
- Three entries. `color.drop-placeholder` stays (§3).

### 8. The code

- **The tilt** is `rotate(-8deg)` on dnd-kit's `DragOverlay`, in place of `scale(1.02)`. Armed keeps `scale(1.01)`.
- **A teammate's move** is ADR-018 §8's FLIP animation with a rotation added at its start. It runs only when the change comes from a frame whose `actor_id` isn't you. Your own echo is a no-op, as before.
- **The ring and the tag** are state on the card, kept in a small map keyed by card id. The 3 seconds count with an `IntersectionObserver` and `document.visibilityState`. The minute for the face starts when the full tag ends.
- **The actor** is resolved by SRS §5.3's order: the present set, then the board's roster, then profiles seen this session.
- **The live region** is one `aria-live="polite"` element on the board, fed by the same handler. A one-second window counts the burst.
- **`--moving`** joins §9 in both modes, and `--name-tag` joins only if a value depends on the theme or density (ADR-051 §8 rule 3); 22 doesn't, so it is a class.

## Options considered

- **Keep `scale(1.02)`**, the old lift. It is the generic lift every Kanban has, and the critique's L1 asked for the logo's tilt to be the move.
- **Tilt on Armed too.** The held press is the moment before you've picked anything up, and a tilt there would fire on every long press that turns out to be a scroll.
- **A ring without a name** (A alone). It works without U5, but says only *someone*. The user took B's tag.
- **A tag on every change, edits included.** A board where someone is editing titles would be covered in tags. The user took B's rule: moves and new cards.
- **The logo's `#A78BD9` for the ring in Light.** It measured 2.86:1 on a card.
- **The dashed outline in moving plum**, as question 2 said. It measures 2.48:1 on the drop-target tint (§3).

## Out of scope (deferred, recorded)

- **Who changed a title or a date.** Edits stay silent. A stand-up view (*what each person moved yesterday*, PRD's vision) would read the activities log, not the live frames.
- **A focused card beside a moved one in Dark** (§3), before Dark ships.

## Downstream edits this ADR requires

1. **SRS §5, US-15, CLAUDE.md backend item 6** — done (2026-12-04).
2. **Annotate the Status lines** of ADR-018, ADR-039 and ADR-049.
3. **frontend-architecture.md** › *WS event routing*: `actor_id`, the actor resolver, the ring and tag map, the live region.
4. **Penpot, step 8**: `color.moving` and `size.name-tag`. The `Card` part's `Lifted` look turns −8° if Penpot can rotate the part's main with its text; otherwise the turn is code only, as the 2% was. A `Name tag` part, and a `Card` look with the ring. Draw 2.5 with one card arrived, one tag full and one shrunk to a face.
