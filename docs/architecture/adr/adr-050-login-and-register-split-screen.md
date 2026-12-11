# ADR-050: Login and Register — a Split Screen, With a Drawing of the Team on Each

- **Status:** Accepted — **§3's rule 1 widened by [ADR-055](adr-055-the-state-drawings-and-their-shape.md)** (2026-12-06): the user's style also reaches the state screens. 2.1 and 2.2 don't change., and drawn on 2.1 and 2.2 the same day (2026-11-29). **§1's centring and §2's headline size changed by [ADR-051](adr-051-design-review-outcome.md)** (2026-11-30): both sides start at `spacing.auth-top` 136, and the headline is `type.title`. The binding check on both boards reports only the expected `Name`, at 20. All four Theme × Density combinations were looked at in exports, and the file was left in Light + Fine.
- **Date:** 2026-11-29
- **Scope:** boards 2.1 Login and 2.2 Register, from 1024 up. It settles:
  - **the split**: a 560 form column, with a picture side filling the rest
  - **the picture side**: its colour, which stays light in Dark, and its headline and line on each screen
  - **two drawings, one per screen**, which the user supplied. They are a kind of drawing of their own, outside [ADR-033](adr-033-workspace-screens.md) §9's rules
  - **what happens below 1024**: the form alone, as today
  - **the files** in `brand/illustrations/`, and what the code needs

  **Two tokens are added to `base`, and four once per theme set (228 → 238 entries). No part is added (35).** It **extends [ADR-017](adr-017-ui-foundations.md) §3.1 and §9**: the drawings are another decorative place for plum, and §9 gains five variables. It **narrows [ADR-033](adr-033-workspace-screens.md) §9's first line**, *every illustration in the app follows these rules*, to the `Illustration` part's drawings. §9's rules stand for every empty and failed screen. 2.13 Session expired does not change.
- **Upstream edits:** none. The PRD, the user stories and the SRS do not describe how the sign-in screens are laid out.

## Context

The user found 2.1 and 2.2 too plain. About two thirds of a 1440 screen was empty white. Before anything was typed, the only colour was the logo and the *Create one* link. The user asked for the screen to be split in two: the form on the left, and on the right a picture or words that say what the app is.

It was decided over four rounds on a rendered decision page, with each option on the real 1440 × 900 screen beside the form and the logo:

1. **Four directions for the right side:** the product (a small board), a drawing in ADR-033's style, words (three short benefits), and the product mid-move. The user found them still too plain and asked for people planning their work at a board.
2. **Geometric, faceless people at a board**, in three scenes. The user found them too stiff, and pointed to a looser, Notion-style reference (a third-party illustration pack).
3. **An ink scene I drew in that style.** The user then supplied their own drawing instead, a team planning at a board, in one plum.
4. **The user's drawing, with eight questions.** The user took five defaults:
   - the pale plum side
   - the headline and its line kept
   - the form column fixed at 560
   - the form alone below 1024
   - 2.13 left alone

   They overrode one recommendation: in Dark, the picture's side stays light. They asked for **a second drawing for Register** rather than the same drawing with different words. I said I could not match their drawing's style by hand, so they made the second drawing the same way as the first and supplied it. They put question 7, whether the empty-state drawings should be redrawn to match, **out of scope**, and asked for nothing to be recorded about it.

## Decision

### 1. The split

- **From 1024 up the screen is two columns.** The form column is `size.auth-column`, 560, and the picture side fills the rest: 880 at 1440, 464 at 1024, 1360 at 1920.
- **The form column is the old screen in miniature.** The form is `size.form-width` 400 wide ([ADR-022](adr-022-form-control-geometry.md)), centred both ways, with `spacing.screen-x` at the sides and `spacing.section-gap` above and below. Nothing inside the form changes: the logo, the heading, the fields and where errors go ([ADR-032](adr-032-auth-form-errors-and-password-rules.md)), the button, and the line under it.
- **The form column takes the page's colour**, `color.background`, so it follows the theme.
- **The column is fixed, not half the screen.** Even halves were shown: at 1920 the 400 form would sit in a 960 column, with 280 of white on each side.
- **The picture side holds one block, the scene**, centred both ways. It is at most `size.scene-width`, 720, wide, with `spacing.section-gap` inside the side's edges.
  - At 1440 the scene fits exactly, 80 from each edge.
  - At 1024 it narrows to 416, and the drawing shrinks with it.
  - The file draws 1440 only. The other widths follow this rule in code.

### 2. The scene

| Part | Style | Space above it |
|---|---|---|
| Headline | `type.heading` (28/36, 500), `color.scene.heading` | — |
| Line | `type.description` (16/24), `color.scene.text` | 8, `spacing.field-inner-gap`, as between a dialog's title and its body |
| Drawing | 720 × 480, scaled to the scene's width | 24, `spacing.section-gap` |

**The gap above the drawing is 24, not the decision page's 40**, so that it uses a token that already exists. The drawing has about 28 of its own space at its top, so the words and the people read about 52 apart.

| Screen | Headline | Line |
|---|---|---|
| 2.1 Login | *Plan your team’s work on one board.* | *Everyone sees each change the moment it happens.* |
| 2.2 Register | *Bring your team onto one board.* | *Create an account, make a workspace, and invite the people you work with.* |

The headline and line are **plain text, not headings**. The page's heading stays the form's *Sign in* or *Create an account*.

### 3. The drawings

- **2.1 Login: a team of four planning at a board.** One person points at the cards and three listen.
- **2.2 Register: three teammates at a laptop**, with a speech bubble holding an envelope and a plus, which is an invitation.
- **Each is one colour, `#6B4E9E`, on a see-through background**, 1536 × 1024 (3:2). Whatever is behind the drawing shows through the faces and shirts.
- **They are a kind of drawing of their own.** ADR-033 §9's rules were written for the small drawings on empty and failed screens, the `Illustration` part: one 2px grey line, two fills, no people or faces, and clean geometry. These two break those rules on purpose. §9 stands for every `Illustration`. These drawings follow five rules of their own:
  1. **Only on 2.1 and 2.2, one each.** Never inside the app.
  2. **One colour**, `color.scene.drawing`, on a see-through ground, sitting on `color.scene.side`.
  3. **3:2**, at most `size.scene-width` wide.
  4. **Still.** They never move, because in this app movement means *a teammate did this* ([ADR-018](adr-018-state-vocabulary.md) §8).
  5. **Decorative.** They are hidden from screen readers, and the headline and line carry the meaning.
- **Where they came from.** The user generated both images and supplied them as vector traces, which their files say. The originals are kept in the repository (§8).
- **Their outlines are simplified, and Penpot and the app draw the same simplified shapes.** The traces are made of many tiny curves: 35,031 points in Login's drawing and 12,690 in Register's.
  - Each outline was simplified to within 0.5 of a unit of the original, and its corners rounded to whole units.
  - Login's file went from 143 KB to 12.7 KB, and Register's from 54 KB to 11.6 KB (5.3 KB and 4.8 KB compressed).
  - At 720 wide a unit is 0.47px, so no line moves by a whole pixel. Side by side with the originals, even at 3×, no difference could be seen.

### 4. Colours: the picture side stays light in Dark

| Token | Light | Dark | Use | On the side |
|---|---|---|---|---|
| `color.scene.side` | `#F4F0FA` | `#F4F0FA` | the picture side | — |
| `color.scene.drawing` | `#6B4E9E` | `#6B4E9E` | the drawing | 5.83:1 |
| `color.scene.heading` | `#1C1917` | `#1C1917` | the headline | 15.57:1 |
| `color.scene.text` | `#57534E` | `#57534E` | the line | 6.79:1 |

- **The picture side does not follow the theme. This was the user's call, over my recommendation.** In Dark the form column turns dark, and the picture side looks exactly as it does in Light. Half the screen is a bright block.
  - I recommended the drawing in Dark's plum, `#A78BD9`, on Dark's pale plum, `#3B2F57`. The page showed what that costs: the see-through faces and shirts take the dark colour, and the hair goes light, like chalk on a board.
- **The values are literals, not references.** The side is `color.primary-subtle`'s Light value, the drawing `color.primary`'s, and the text pair `color.foreground` and `color.muted-foreground` in Light. All of those change in Dark, and these must not. Holding them as literals also means that changing a button's colour does not repaint the drawings. That is the same reason ADR-033 gave for the illustration tint.
- **The same values are written in both theme sets**, so a Theme switch leaves the side as it is, and the binding check finds every shape bound.
- **Plum.** The drawing is the largest plum thing on the screen.
  - Inside the interface, plum means the one action and *where you are* (ADR-017 §3.1).
  - The logo is a third place ([ADR-049](adr-049-the-logo.md)), and ADR-033's tinted drawings already spend plum decoratively.
  - These drawings are one more decorative place. They never carry state, and they sit in their own column, away from the plum button.

### 5. Below 1024

- **The picture side is not shown.** The screen is what it was: the form alone, centred, with `spacing.screen-x` at the sides. On a phone people are typing, and the keyboard covers half the screen.
- **A 208-tall strip above the form was shown and not chosen.** On Register it pushed the button off the bottom.
- **Inventory §1.1's *no separate narrow board* still stands.** Nothing new is drawn below 1024.

### 6. What does not change

- **2.13 Session expired** keeps its own layout: Login's left-aligned block with an hourglass. It interrupts work in progress, so getting back to *Sign in* quickly matters more than a picture. This was the user's call, as recommended.
- **Everything inside the forms**: ADR-022, [ADR-024](adr-024-control-and-field-internals.md), ADR-032, and ADR-049 §7.
- **The empty-state drawings**: ADR-033 §9 and [ADR-047](adr-047-illustration-size-192.md) stand.

### 7. In the design file

- **2.1 and 2.2, on `Account`.** Each board is now a flex row with no padding, still filled `color.background`. It holds:
  - **`Form side`**, its width bound to `size.auth-column`, with `spacing.screen-x` and `spacing.section-gap` padding, a centred column holding the old `Form`. The `Form` keeps its tokens, including `layoutItemMaxW` = `size.form-width`.
  - **`Picture side`**, filled `color.scene.side`, with `spacing.section-gap` padding, centred. It holds `Scene` (width `size.scene-width`, gap `spacing.section-gap`), and `Scene` holds:
    - `Words` (gap `spacing.field-inner-gap`), with `Headline` and `Line`
    - `Drawing`, 720 × 480, unfilled, clipping its content. Its paths are named `Shape`, set to **Scale**, and each fill is bound to `color.scene.drawing`. Login's drawing is one path, and Register's is 39.
- **No part.** Each drawing is used once.
- **The tokens:**
  - `size.auth-column` and `size.scene-width` in `base` (52 → 54)
  - the four `color.scene.*` once per theme set (70 → 74 each)
  - 228 → 238 entries in all
- **The Foundations catalogue gains six rows**, with the swatches bound. Its tables are headed *base · 54* and *74 each*, and its title reads 238. The section's board name, still at *222*, now reads *238 tokens*, and the *as of* date reads 2026-11-29.
- **The binding check** (inventory §7.5) on 2.1 and 2.2 reports only the logo's `Name` at 20, which is expected. On the Foundations board it reports only the 48 `Hue /` shapes and the five Card `Menu` glyphs, also expected.
- **Looked at, in exports, in all four Theme × Density combinations.** In Dark the form column turns dark and the side stays light. At Coarse, Register's form grows to 696 and still fits, 102 from the top and the bottom.

### 8. The files

In `brand/illustrations/`:

| File | What it is |
|---|---|
| `login.svg` | 2.1's drawing, simplified (§3): 1536 × 1024, one `<g fill="#6B4E9E" fill-rule="evenodd">` holding one path |
| `register.svg` | 2.2's drawing, simplified: the same, holding 39 paths |
| `source/login.svg`, `source/register.svg` | the user's files as supplied, unchanged |

### 9. The code

- **One layout for `login.tsx` and `register.tsx`.** From `lg` (1024) up it is a two-column grid, `grid-template-columns: var(--auth-column) 1fr`. Below `lg` the picture side is `hidden`, and the form is centred as today.
- **§9 gains five variables:**
  - `--auth-column: 560px` and `--scene-width: 720px`
  - `--scene-side`, `--scene-heading` and `--scene-text`, with **the same values in `:root` and `.dark`**
- **The drawing is an `<img>`, not an inline SVG.** Its colour never follows the theme, so the file's own `#6B4E9E` is right, and the browser can cache the file.
  - Write it as `<img src="/illustrations/login.svg" alt="" width="1536" height="1024" loading="lazy">`, with `width: 100%; height: auto`.
  - `alt=""` hides it from screen readers.
  - `loading="lazy"` stops a phone downloading a drawing it never shows.
  - `color.scene.drawing` has no CSS variable. If its value ever changes, the two files change with it.
- **The picture side comes after the form in the page's order**, as an `<aside>`, so the keyboard and a screen reader reach the form first. Its headline and line are paragraphs.
- **The files are copied** from `brand/illustrations/` into the Vite app's `public/illustrations/`, at the scaffold.

## Options considered

- **Round 1's four directions**: the product, a drawing in ADR-033's style, words, and the product mid-move. The user found them too plain.
- **Round 2's geometric people.** The user found them too stiff.
- **Round 3's ink scene**, which I drew. It was replaced by the user's own drawing.
- **The same drawing on Register, with its own words.** That was the default. **The user asked for a second drawing**, and supplied it after I said I could not match the style by hand.
- **In Dark, the drawing in light plum on the dark side.** That was my recommendation. **The user chose a light side in both themes.**
- **A white side with a line, or the board's grey.** Pale plum was the default and was taken. White reads as one sheet. Grey is the page colour in Dark, so only a line would separate the sides.
- **The drawing alone, without the words.** It is larger and quieter, but Login and Register would look the same on that side. The words were kept.
- **Even halves.** Not chosen (§1).
- **A 208 strip above the form below 1024.** Not chosen (§5).
- **2.13 split like Login.** Not chosen (§6).
- **40 between the words and the drawing**, as on the decision page. 24 was used, so the gap uses a token (§2).
- **The drawing as an inline SVG that reads a CSS variable.** It is only needed if the colour follows the theme, and it does not.
- **Shipping the traces as supplied**, at 143 KB and 54 KB. The simplified files look the same (§3).

## Out of scope

- **Redrawing the empty-state drawings to match.** The user put this out of scope. It is not a follow-up.
- **2.13 Session expired** (§6).
- **The Astro landing page and the link-preview image.**
- **The picture side at 1024 and 1920.** The file has 1440 boards only. §1's rule is what the code follows.

## Downstream edits this ADR requires

- **Done in the file:** the ten token entries, 2.1 and 2.2, and the Foundations catalogue's rows, heads, title and date.
- **Done in the repository:** `brand/illustrations/`, not yet committed.
- **Done in the docs:**
  - **Inventory:** §0's ADR table, §1.1 and §1.2, §7.2's token-set, Foundations and `Account` rows, and *Related documents*
  - **ADR-017 §3.1 and §9, ADR-018's ledger notes and ADR-033 §9** carry a note pointing here. They are annotated, not edited
  - **frontend-architecture.md:** the sign-in layout and the drawing files (§9)
  - `CLAUDE.md` `## Now` and `docs/build-log.md`

## Operational note

Found while drawing:

- **The plugin's `fetch` never reached a server on this machine.** No request arrived, and the call hung until it timed out. The likely cause is the browser keeping a public page from reaching `localhost`, but that was not confirmed. So the SVG data went inside the code, which is why the outlines were simplified first: the original Login trace is 143 KB.
- **`createShapeFromSvg` sizes what it makes from the `viewBox` and ignores `width` and `height`.** To import at a size, give the SVG that `viewBox` and put a `transform="scale(…)"` on a `<g>` inside it. The import wraps the result in a group with an unfilled `base-background` rectangle. A single path comes in as a direct child of that group, and several paths inside an `svg-g` group. `fill-rule="evenodd"` is kept, so the see-through holes survive.
- **Do not scale a group with `resize()`.** With `proportionLock` on, `resize(720, 480)` on a 1536 × 1024 group made it 480 × 480.
- **A `layoutItemMaxW` binding was lost when the `Form` moved into its new parent.** Re-applying it showed only on a later read. Read a moved shape's `tokens` in a separate call.
- **After a Density switch, the first export of a board drew the old density** while the data already read the new one. An export a few seconds later was right. Read the data first, and export again if the two disagree.
