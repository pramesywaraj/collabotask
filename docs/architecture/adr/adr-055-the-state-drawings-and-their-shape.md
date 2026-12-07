# ADR-055: The State Drawings, and the Shape Behind Them

- **Status:** Accepted (2026-12-06). **§1's table widened by [ADR-060](adr-060-drawings-on-the-workspace-load-failures.md)** (2026-12-08): `didnt-load.svg` is also on 2.3's and 2.4's load failures. **Not drawn yet**: step 8 places the nine drawings. The shapes are made and checked (§4), but not yet written into the drawing files.
- **Date:** 2026-12-06
- **Scope:** the drawings on the empty, failed and gone screens, how they sit on a screen, and their colours. Chosen in the second design review ([ADR-052](adr-052-the-direction-and-the-new-hues.md) §1, the critique's L6). It **supersedes** or **narrows** these, and nothing else in them:
  - [ADR-033](adr-033-workspace-screens.md) §8's size and colours, and all of §9's rules, **for the state screens**: the drawings are the user's scenes, filled, not drawn in lines
  - [ADR-038](adr-038-board-states-group-d.md) §14's padlock, plug, closed box and hourglass
  - [ADR-047](adr-047-illustration-size-192.md)'s 192 × 192 box, which becomes 288 × 192, and its 2px line, which no drawing has any more
  - [ADR-050](adr-050-login-and-register-split-screen.md) §3's rule 1, *only on 2.1 and 2.2*: the user's style now reaches the state screens too. The two sign-in drawings and their other four rules don't change
  - It **retires** `color.illustration-ink`, `color.illustration-tint` and `border.width-illustration`
- **Upstream edits:** none. The PRD, the user stories and the SRS give no drawing a look.

## Context

The critique's L6: the state drawings were stock symbols (a padlock, a plug, a box, a pot, an hourglass) in a thin grey line with a plum tint that nearly vanished. Beside the user's own drawings on the sign-in screens they looked like another product. Direction A proposed scenes in the sign-in's style, which the user would supply, as the user did for 2.1 and 2.2 (ADR-050). Claude draws no people.

The user generated nine scenes with ChatGPT, one per state, and they were traced with potrace into one plum path each (2026-12-04, review.md › *Decision*). That left the question of how a plum drawing sits inside the app, on a white page, on a board's coloured ground, and in Dark.

I proposed a plate: a 288 × 192 rounded rectangle in pale plum behind each drawing. The user found it too plain and asked for *an abstract shape with lots of curves that follows the drawing and covers all of it*. Three looks were computed from the drawings (Hug, Cloud, Pebble), then two smoother levels. The user chose **Cloud at Smoother, in plum** (review.md › *Record*, question 1, rounds 2 and 3, on [plate-example.html](../design-review-ux-and-look/plate-example.html)). I had recommended Smoothest.

## Decision

### 1. Nine drawings, one per state

| File | Screen |
|---|---|
| `no-workspaces.svg` | 2.3, no workspaces yet |
| `no-boards.svg` | 2.4, no boards yet |
| `nothing-archived.svg` | 2.4, nothing archived |
| `no-columns.svg` | 2.10, an empty board |
| `private-board.svg` | 2.8, a private board |
| `didnt-load.svg` | 2.11, the board didn't load |
| `gone.svg` | 2.12, gone, and a workspace that can't be opened ([ADR-057](adr-057-the-other-ux-fixes.md)) |
| `not-found.svg` | the 404 (ADR-057) |
| `session-ended.svg` | 2.13, session ended |

They live in `brand/illustrations/states/`. The user's PNGs are beside `trace.py` in `brand/illustrations/source/states/`, ignored by git. `trace.py` remakes each SVG: potrace `--flat -t 12 -k 0.55 -O 0.4`, cropped with 4% of the height on every side.

**Where there is no drawing**: an empty column (*No cards yet.*) and the add-people panel keep their one line, as ADR-033 §8 said.

### 2. The box: 288 × 192, the drawing 160 tall

- **The box is 288 × 192** (3:2), the sign-in drawings' shape. The height stays `size.illustration` 192 (ADR-047), and **`size.illustration-width` 288** is new, in `base`.
- **The drawing is 160 tall, centred**, 16 in from the top and bottom. It is fitted by height, so the people come out a similar size on every screen. The drawings are 124 to 224 wide.
- **The shape goes round it** (§3) and stays inside the box. At 160 tall the shapes are 171 to 186 tall and 128 to 205 wide.
- **The stack is unchanged** around it: the box, 16, the title, 8, the sentence, 24, the button ([ADR-051](adr-051-design-review-outcome.md) §3).
- **On 2.13** the box sits at the form's left edge, as the old drawing did.
- **On a phone** the box is the same size. 288 fits inside 358.

### 3. The shape: computed from the drawing, never drawn by hand

Each drawing sits on **one soft shape that follows its outline and covers it**: Cloud, at Smoother.

**How it is made** (`brand/illustrations/source/states/shapes.py` and `shapes.html`, in headless Chrome), at a 360px drawing height:
1. Draw the drawing's silhouette and blur it (r1 24).
2. Keep everything above 4% (t1 0.04), and every line.
3. Blur that again (r2 18) and cut at 30% (t2 0.30).
4. Trace the outer edge.
5. Average the edge along its length (a Gaussian of σ 12), and re-space its points every 20.
6. Draw it as Catmull-Rom curves.
7. If less than 99.7% of the drawing is inside, lower t2 by 0.05 and repeat, down to 0.06.

The result is one path, 1.6 to 2.3 KB, in the drawing's own coordinates. It covers 99.7% or more of every drawing. Only the floor lines' tips poke out, and only on `gone`, `no-columns` and `not-found`. `not-found` needed t2 lowered to 0.15. **On 2.10 the shape dips a little under the whiteboard.** At Smoothest it was gentler. Look at it in the proof run.

**Because it is computed, a new drawing gets its shape the same way**: trace it, then run `shapes.py`.

### 4. The colours: two tokens, plum in both themes

| | Light | Dark |
|---|---|---|
| **`color.illustration-shape`** (new) | `#E9E1F5` | `#C1B9D1` |
| **`color.illustration-drawing`** (new) | `#6B4E9E` | `#4E3878` |
| The drawing on the shape | 5.16 | 5.15 |
| The shape on the page | 1.27 on white | 10.47 on `#0C0A09` |
| The shape on a board's ground | 1.26 – 1.32 | 9.87 – 10.04 |

- **Plum on every ground**, the user's call. The page also offered the shape in the board's own column tint, which only works in Light (in Dark that tint is near-black).
- **In Dark the shape stays light, and is dimmed** so it isn't the brightest thing on screen: 10.47 against the page, below muted text's 13.26. A dark shape would turn the plum drawing into a photo negative, which the page showed.
- **The Light drawing colour is `color.primary`'s value**, but it is its own token: the same number, a different job ([ADR-022](adr-022-form-control-geometry.md) §4).
- **Decorative**, so WCAG 1.4.11 doesn't require 3:1. The drawing passes 4.5:1 on its shape anyway.
- **Still.** A drawing never moves: movement means *a teammate did this* ([ADR-018](adr-018-state-vocabulary.md) §8).

### 5. In the design file

- **The `Illustration` part's subjects become the nine**, named after the files (`NoWorkspaces`, `NoBoards`, `NothingArchived`, `NoColumns`, `PrivateBoard`, `DidntLoad`, `Gone`, `NotFound`, `SessionEnded`). Each is a 288 × 192 box holding two paths, the shape and the drawing, bound to §4's tokens.
- **ADR-033 §9's ten rules no longer apply to state drawings.** They described drawn line art: one 2px line, two fills, outlines, no people. The rules now are ADR-050 §3's, widened:
  1. on the state screens and on 2.1 and 2.2;
  2. one colour on a see-through ground, and here on its shape;
  3. 3:2;
  4. still;
  5. decorative.
- **The next drawing** is supplied by the user, traced with `trace.py`, given its shape by `shapes.py --write`, and checked here before it is placed.

### 6. The code

- **An inline SVG with two paths**: the shape first, filled `var(--illustration-shape)`, then the drawing, filled `var(--illustration-drawing)` with `fill-rule="evenodd"`. It has `aria-hidden="true"`, because the title under it says the same thing.
- **This replaces the CSS mask** I proposed at step 6, which can colour only one thing.
- **The SVGs are React components**, one per drawing, made from `brand/illustrations/states/` after `shapes.py --write` has added each shape. `shapes.py --write` runs at step 8, once the proof run confirms the shapes.
- **`--illustration-shape` and `--illustration-drawing`** join §9 in both modes. **`--illustration-size: 192px`** stays as the box's height, with `--illustration-width: 288px` beside it. **ADR-047's 2px non-scaling stroke is gone**, with the lines.
- **The sign-in drawings don't change**: an `<img>`, light in both themes (ADR-050 §4).

## Options considered

- **No drawing at all** (B's answer): a stack with only words. It left the screens most people meet first with nothing of CollaboTask's own.
- **Drawings made of the product's parts, in the place's colour** (C's answer). Claude could draw those, but the user had already supplied scenes in their own style.
- **The plate**, a rounded rectangle, my first proposal. The user found it too plain.
- **No shape, with the line turned light in Dark.** It reads as a photo negative.
- **No shape, Light only.** The plum line is 3.02:1 on near-black in Dark.
- **Hug**, which follows the drawing more closely, and **Pebble**, which is rounder. The user chose Cloud between them. Pebble also covered as little as 97.4% of a drawing at first, at the floor lines' ends.
- **Cloud at Smoothest**, my recommendation, which also softened 2.10's dip. The user chose Smoother.
- **The shape in the board's column tint.** Only in Light, and it pulled the drawing into the board's colour.

## Out of scope (deferred, recorded)

- **Redrawing the sign-in drawings to match.** They stay as ADR-050 placed them.
- **Dark, by eye.**

## Downstream edits this ADR requires

1. **Annotate the Status lines** of ADR-033, ADR-038, ADR-047 and ADR-050.
2. **frontend-architecture.md** › *The logo and the brand files*: the state drawings, their two variables, and that they are components, not `<img>`s.
3. **Penpot, step 8**: tokens `color.illustration-shape`, `color.illustration-drawing` and `size.illustration-width` (five entries); retire `color.illustration-ink`, `color.illustration-tint` and `border.width-illustration` (five entries). Replace the `Illustration` part's subjects. Place a drawing on 2.3 empty, 2.4 empty and archived, 2.8, 2.10, 2.11, 2.12, 2.13 and ADR-057's two new screens.
4. **`brand/illustrations/states/`**: run `shapes.py --write` after the proof run.
