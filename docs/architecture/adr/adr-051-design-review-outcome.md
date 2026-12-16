# ADR-051: The Design Review's Outcome — Changes to the Drawn File, and Rules for the Scaffold

- **Status:** Accepted — **§3's Outline *Add column* becomes Primary, by [ADR-053](adr-053-the-board-in-its-colour.md)** §8 (2026-12-06); **§3's untouched whole-screen empties and §10's two questions answered by [ADR-057](adr-057-the-other-ux-fixes.md)** (the empty stack with a button; two faces and the seat on a phone; plum on both buttons)., and drawn the same day (2026-11-30). The binding check reports only expected rows on every page that was touched (all but `Brand`), and the fit check reports nothing. Everything was drawn and looked at in Light + Fine, the state the file is saved in; **Dark and Coarse were not looked at by eye** (see *What was not looked at*). Two questions are still open (§10). **§8 rule 2 read differently by [ADR-061](adr-061-the-app-zone-scaffold.md)** §3 (2026-12-11): the values are the file's exact hex, each naming its Tailwind step in a comment, because Tailwind v4's steps are OKLCH and would move every measured contrast ratio. **§8 rule 3 and §9 narrowed by [ADR-062](adr-062-list-max-height-becomes-a-variable.md)** (2026-12-13): `size.list-max-height` is a CSS variable, `--list-max-height`, because it changes with density; `spacing.auth-top` and `spacing.baseline-shift` stay no variable.
- **Date:** 2026-11-30
- **Scope:** the answers to the read-only design review of 2026-11-30 ([design-review-2026-11-30.md](../design-review-2026-11-30.md)), which the user approved in full: all six questions answered with the recommended option, and all 23 recommendations approved. This ADR records only the answers that change a settled ADR, the values that were added or removed, and the rules for the scaffold. The review doc holds the findings, the scores and the heading map.

  **Five tokens are added to `base` and one token (two entries) is removed: 238 → 241 entries. No part is added (35).** Four parts gain a look. It **supersedes** or **narrows** these, and nothing else in them:
  - [ADR-031](adr-031-presence-cluster.md)'s overlap: `spacing.avatar-overlap` is gone, and the faces sit side by side (§2)
  - [ADR-018](adr-018-state-vocabulary.md) §5's *not satisfied* look, **on 2.1 and 2.2 only**: their button is plum at rest (§1). [ADR-032](adr-032-auth-form-errors-and-password-rules.md) §8's rule 2 stands: pressing runs the checks
  - [ADR-038](adr-038-board-states-group-d.md) §8's centred stack, which gains a title (§3)
  - [ADR-039](adr-039-drag-and-phone-board.md)'s phone-only *Add column* in the empty board's stack, now at every width (§3)
  - [ADR-043](adr-043-the-lists.md)'s eight rows, now seven and a half (§5)
  - [ADR-050](adr-050-login-and-register-split-screen.md) §1 and §2: both sides start at one top line instead of being centred, and the scene's headline is `type.title` (§1)
  - [ADR-034](adr-034-side-menu.md)'s empty sidebar wording (§6)
  - [ADR-017](adr-017-ui-foundations.md) §9's code notes, where the ADRs listed fixed one-component sizes as global CSS variables (§8)
- **Upstream edits:** none. Nothing here touches the PRD, a user story, an endpoint, the schema or a permission rule.

## Context

Before frontend implementation the user asked for a read-only review of the whole design file, as a senior product designer and design-system reviewer: generic AI patterns, hierarchy, type, colour, spacing, decoration and identity per screen, then the token architecture, scales, components and accessibility. It was published as a private artifact with six questions and 23 recommendations, each to approve, skip or discuss. Nothing was changed before the user answered.

The verdict was *ready to build from, after three fixes and five decisions*. The file is token-disciplined and doesn't read as AI-made: every screen scored in the anti-slop check's *genuine* band (0–13 of 100). The three high findings were:
- **H1:** the phone boards draw at desktop density, because the file is saved in Fine and nothing on those pages says to switch
- **H2:** Register's button read *Create accou*, a stale text box from the ADR-050 redraw
- **H3:** the presence cluster's −6 overlap on 20px faces hid every face's second initial

The user answered every question with the recommended option and approved every recommendation.

## Decision

### 1. The sign-in screens (Q1 A; R1, R5, R8, R18, R19)

- **Sign in is plum at rest.** 2.1's button moves from `Not satisfied` to `Rest`. 2.2's was already `Rest`, because its form is drawn filled in. A grey button that can still be pressed is the classic disabled-looking submit, and it was the first thing a new person saw. Pressing it with empty fields shows the errors exactly as ADR-032 §8 says. **`Not satisfied` stays where the gate is the point**, such as the confirmation that asks you to type a workspace's name. Two other screens still draw it; whether they follow is open (§10.2).
- **Inline links are underlined:** *Create one* on 2.1 and *Sign in* on 2.2. They were 1.17:1 against the sentence around them in Light, which fails WCAG 1.4.1. They use a new style, **`type.link`**: `type.body` with `textDecoration: underline`. A separate style is needed because `type.body` stores its decoration as *none*, so the two can't be combined on one text in Penpot.
- **Both sides start at one top line.** The form side and the picture side are top-aligned with **`spacing.auth-top` = 136** as their top padding, instead of being centred. Before, Login's logo sat at y 272 and Register's at 138, because their forms differ in height. Now the logo and the scene's headline share y 136 on both screens, and Register's form sits where it was, 2px higher. 136 is Register's centred position rounded to the 8px grid; at 900 tall, Register still ends 124 above the bottom.
- **The scene's headline is `type.title` (20/28)**, not `type.heading` (28/36), so the form's heading (*Sign in*, *Create an account*) leads. It narrows ADR-050 §2's table.
- **Stale text boxes re-measured** (R1): Register's button label (47 → 111) and four field labels (*Name*, *Password* twice, *Confirm password*). **Found while fixing:** the second password rule, *At least one uppercase letter (A–Z) and one lowercase letter (a–z)*, needs two lines at 376, but the `Password rule` part fixed its text at one line's height, so *(a–z)* was cut off. The part's text now grows (`verticalSizing: auto` in all three looks), and the rule wraps.

### 2. The presence cluster (Q2 A; R7)

**No overlap: the faces sit side by side, and each face's 2px ring (`shadow.avatar-ring`) is the gap.** Only this keeps both initials readable at 20px. `spacing.avatar-overlap` (−6 Fine, −8 Coarse) is deleted, and the 15 faces and seats in the part's three looks have no margin. No copy anywhere in the file kept a negative margin, which was checked across all nine pages.

The cluster grows by the overlap it no longer has: five faces and the seat are 30px wider from 640 up at Fine, and three faces and the seat 24px wider below 640 at Coarse. **On 2.15 at Fine the bar fits.** At Coarse, which phones use, it fits only just not: the title is left 150px, and *Q3 Launch Plan* needs 155 (§10.1).

### 3. The state screens (Q3 A; R9, R11)

**ADR-038 §8's stack gains a title:** drawing, 16, title, 8, sentence, 24, button. The title is `type.title` in `color.foreground`, centred within `size.form-width`, and the sentence below it is `type.body` in `color.muted-foreground`. 2.13 already worked this way and read fastest.

**No wording was written for this.** Each message's first sentence became its title:

| Board | Title | Sentence |
|---|---|---|
| 2.8 Join gate | *This board is private.* | *Join it to see its cards. Its members will see that you joined.* |
| 2.10 Empty board | *This board has no columns yet.* | — |
| 2.11 Load failed | *This board didn’t load.* | — |
| 2.12 Gone — archived | *This board was archived.* | — |
| 2.12 Gone — not found | *This board can’t be opened.* | *It may have been archived, or its workspace deleted.* |

Where there is a sentence, the title and the sentence sit in a `Words` frame with `spacing.field-inner-gap` between them, as on the sign-in scene. The whole-screen empties of [ADR-033](adr-033-workspace-screens.md) (2.3 and 2.4) don't change.

**The empty board's *Add column* is in the stack at every width** (R11), as an **Outline** button under the title. ADR-039 put it there below 640 only. From 640 up, the bar's plum *Add column* stays, so the screen still has one plum button, and the action now sits beside the message instead of about 600px away. No phone version of 2.10 is drawn.

### 4. Focus, and the card's ⋯ (Q5 A; R3, R4)

- **Chosen options stay plum** (Q5). A chosen option is a kind of *where you are*. The collision the review found, plum edge against plum ring, is drawn instead of avoided.
- **The `Card` gains `FocusVisible`** (eight looks): the Rest look with `shadow.focus-ring`, **and the ⋯ shown**. ADR-019 §6 says any affordance that hover reveals needs a route without hover, and keyboard focus is that route.
- **`Sidebar row`, `Segment` and `Choice row` gain `CurrentFocusVisible`** (six looks each): the Current look with `shadow.focus-ring` outside its plum edge, so plum edge, white gap, plum ring. ADR-044 §2 opens the sidebar's focus on the current row, which no part could show before. `Picker row`, `Day` and `Swatch` hold the same pair of states. They weren't given the look, because R4 named three parts. Code builds the combination for all six (§9).
- **The card's ⋯ is the `Glyph` part's `DotsThree` / `Muted`**, replacing a typed *⋯* at 13px. All 729 copies follow, 721 of them on screens. The typed glyph was the file's largest expected exception in the binding check; it is gone (inventory §7.5).

### 5. Lists show seven and a half rows (R10)

A list in the 448 dialog stops at **`size.list-max-height` = `{size.control-height} * 7.5 + {spacing.list-gap} * 7`**: 298 at Fine and 358 at Coarse, against ADR-043's 316 and 380. The half row says *there's more* when the scroll bar is hidden, which is the board's own *peek* rule (ADR-017 §1). The sheets below 640 are full height and don't change.

The `Members` dialog is drawn scrolled to its end, so its rows are aligned to the bottom and the half row sits at the top. A half row at the bottom of the last person would have said *more below* when there is none.

**In Penpot the height is fixed, not a maximum.** Penpot ignores a maximum height on a frame that hugs its content. All three screens that show a dialog list hold more than seven and a half rows, so a fixed height draws exactly what a maximum would. **Code uses `max-height`.**

### 6. Smaller changes (R2, R6, R20–R23)

- **Phones say to switch density** (R2): the row labels on Workspaces (*2.4 Workspace detail — what opens over it*), Card (*2.6 Card drawer*) and Board — phone (*2.15 Phone board*), and the Foundations catalogue's head, say to inspect boards 390 wide with Density → Coarse. **The file stays in Light + Fine.** The phone page's label also says that at Coarse the card's ⋯ is shown at rest (ADR-019 §6), which Penpot can't switch by density, so it isn't drawn.
- **Q3 Launch Plan is olive, not periwinkle** (R20). Periwinkle measured ΔE2000 12.0 from brand plum and 8.6 from the logo's deep plum, so the demo board read as brand in reviews. Sage was the first choice, but *Website refresh* already uses it. Steel is 14.6 from plum, among the closest pairs in the set. Olive is warm and far from plum. Its one knock-on: *Create a board* preselects *the first hue no active board uses*, which moves from olive to **steel** in the `Form` part's two Board looks, and every screen followed. *Board settings* for Q3 shows olive as its current colour. The sidebar's square and the tile's rail changed in their parts. The 4px rail on all 42 board screens, and the nine tiles that set their own colour, were changed one by one. *Q2 Launch Plan*, an archived board, keeps periwinkle. **Content only:** no hue token changes.
- **The sidebar's empty line reads *No boards joined yet.*** (R21), replacing *You haven’t joined a board yet.*, which left *yet.* alone on a second line at 240. It is set in the `Sidebar` part, and every copy follows.
- **The role sits on the heading's baseline** (R21): *Owner* beside *Product Team* on every 2.4 (14 boards on Workspaces, one on Account). It is aligned to the row's bottom, with **`spacing.baseline-shift` = 4** above and below, which lands its baseline within 0.4px of the heading's. That token is Penpot-only. **Code uses `items-baseline`** and creates no variable.
- **Variant axes renamed** (R22): `Avatar` has `Hue` (eight hues, or *None*) and a new `Look` (*Identity*, *Muted*, *Unknown*). `Form` and `List` name their first axis `Of`. Every copy kept its link.
- **Field labels are 14/500** (R23), in a new style, **`type.label`**, with the same values as `type.card-title`. It is kept separate so that a change to card titles can't move form labels. It applies to the `Input` part's label (eight looks), the `Form` part's *Colour* and *Who can see it*, and the drawer's 27 field names on Card. Buttons and values stay at 400.
- **The Foundations specimen reads *Sign in to CollaboTask*** (R6). `type.label` and `type.link` have specimens there now. The catalogue lists 241 entries: five rows added to `base`, the overlap row removed from density.

### 7. What stays as recorded

- **Poppins, for Phase 1** (Q4 A). The identity lives in the logo, plum and the hues. Changing the face would reopen every fit measurement, ADR-017 §1's card count and the logo's outlined name. Revisit with the landing page.
- **The dimmed-object exception** (ADR-046 §1), and the Count chip board's known fault (ADR-046 §3).

### 8. Rules for the scaffold (R12–R15, R17)

These change no shape in Penpot. They are how [ADR-017](adr-017-ui-foundations.md) §9 is built.

1. **Map shadcn's spare colour variables explicitly** (R12). No hover in this file is a fill: every row and button keeps its surface's fill and steps its edge (`color.border-hover`, then `color.border-pressed`), as ADR-018 §6 says.
   - `--accent: transparent` and `--accent-foreground: var(--foreground)`. Then restyle each component that paints hover or focus with `bg-accent`, to the edge ladder: `DropdownMenuItem`, `SelectItem`, `CommandItem`, the `Calendar`'s day buttons, and `Button`'s `ghost` and `outline` variants.
   - `--secondary` and `--secondary-foreground` take `--muted`'s and `--foreground`'s values (Light `#F5F5F4` / `#1C1917`, Dark `#292524` / `#FAFAF9`, which is what the file stores). The `secondary` button variant isn't used: the file's second kind is `Outline`.
   - `--popover-foreground: var(--foreground)`, its stored value in both themes.
2. **Build semantic variables from Tailwind's own steps** (R13), not repeated hex values: `#E7E5E4` is stone-200, `#F5F5F4` stone-100, `#57534E` stone-600, `#1C1917` stone-900, `#E11D48` rose-600, `#BE123C` rose-700, and so on. Plum and the identity hues are this product's own and stay literal. **One naming rule:** drop the `color.` prefix and turn dots into hyphens, so `color.identity.teal.strong` is `--identity-teal-strong`, which is what every ADR's code note already does (`--logo-still`, `--scene-side`, `--avatar-neutral`). Penpot's names stay as they are.
3. **Only values that change with the theme or the density become CSS variables** (R14). A fixed size used by one component lives in that component: `--toast-width`, `--menu-width`, `--menu-padding`, `--dialog-width`, `--dialog-padding`, `--drawer-width`, `--field-label`, `--auth-column`, `--scene-width`, `--illustration-size` and `--dot` become Tailwind values in their component, and so do others like them. **The exception:** a variable a vendored component reads stays, as shadcn's `Sidebar` reads `--sidebar-width`. This ADR's own tokens follow the rule: `spacing.auth-top`, `size.list-max-height` and `spacing.baseline-shift` become no variable.
4. **One `IconButton` for every control that is only an icon** (R15): the card's, column's, board's, workspace's and person row's ⋯, the toast's and chip's ×, the calendar's arrows and the sidebar toggle. It is `size.target-min` square (24 / 44), with a `size.icon` 16 Phosphor glyph in `color.muted-foreground` and `radius.control`. It has no fill at rest. Hover steps the edge to `color.border-hover` and pressed to `color.border-pressed`, at `border.width` inside the shape, and keyboard focus adds `shadow.focus-ring`. It always has an `aria-label`. The card's ⋯ is revealed on hover at a fine pointer and must stay in the tab order, so it is shown by `group-hover` and `group-focus-within`, never removed. ADR-018's *nothing disabled by opacity* is about disabled controls, not this reveal.
5. **The destructive fill is `#E11D48`, rose-600** (R17), at 4.70:1 with white, a pass with little margin. ADR-017 §3.2 gives the button as `#BE123C` (6.29:1). That is `color.destructive-hover` since [ADR-040](adr-040-menus-and-the-confirmation.md). The file's values stand.

R16, a heading map per screen, is a reference table and lives in the review doc.

### 9. The code

- **Links inside a sentence are underlined**, `text-sm underline`, from `type.link`.
- **Field labels are `text-sm font-medium`**, which is shadcn's `Label` as shipped.
- **The auth screens' sides start at a 136px top padding**, `pt-[136px]`, from 1024 up. They are not centred vertically.
- **The presence cluster has no negative margin.** The faces keep `ring-2 ring-background`, and `--avatar-overlap` is not created.
- **The state stack's sentence uses `text-wrap: balance`.** 2.8's sentence wraps with *joined.* alone at 400, which Penpot can't balance.
- **A dialog list's scroll area is `max-height: calc(var(--control-height) * 7.5 + 7 * 4px)`**, using the density variable.
- **The 2.4 heading row is `items-baseline`.**
- **Current and focused is the ring outside the plum edge**: `ring-2 ring-ring ring-offset-2` on the current row, the current segment and the chosen option, as on any focused control. Build it for all six parts that have a current or chosen state.

### 10. Open

1. **The phone bar at Coarse.** The title is left 150px, and *Q3 Launch Plan* needs 155, so on a phone it would be cut by about 5px. Long board names were always going to be cut, but the reference board now is too. Recommended: **two faces and the seat below 640** (ADR-031 keeps ADR-019 §8's three), which gives the title back its 174. The other choice is three faces and a cut title.
2. **Two other grey buttons.** *Invite people at 390* and *2.4 + create board, a short title* still draw `Not satisfied`. Q1 was asked about the sign-in screens, and A's wording, *keep Not satisfied only where the gate is the point*, would also reach these. Recommended: **plum on both**, since the field's own message already says what is wrong. They were left as drawn until the user answers.

## What was not looked at

- **Dark and Coarse, by eye.** A theme or density switch changes the file's saved state, and the review was told not to change it. The new values add no colour, and the new text styles reuse existing values, so contrast is unchanged. The fit at Coarse was worked out from the token values (§2, §10.1).
- **Exports were looked at, in Light + Fine,** for: 2.1, 2.2, 2.4 at rest and empty, *2.4 + user menu*, 2.5 + members, 2.8, 2.10 and 2.15. On Components, for the boards of Card, Sidebar row, Segment, Choice row, Presence cluster and List, and on Foundations for the type steps. Everything else was checked by data.

## Options considered

- **Q1:** keep the button grey until the fields are filled, as recorded, which matches every other form. Rejected: on the first screen a new person sees, it looks inert and isn't.
- **Q2:** keep the overlap and show one initial per face; or keep it as drawn, names a press away. Rejected: *Ayu* and *Arif* would both read *A*, and presence is the product's only *who's here* signal.
- **Q3:** keep the sentence-only stack. Rejected: 2.13's heading read fastest.
- **Q4:** trial one other face on a throwaway copy. Not taken for Phase 1.
- **Q5:** move chosen options to a near-black edge. Rejected: five parts would change, and plum would lose a job that is a kind of *where you are*.
- **Q6:** the review doc only, with ADRs written per item. Rejected for one ADR now.
- **For `spacing.auth-top`:** keep both sides centred and give Login's form Register's height. Rejected: a fixed height that code wouldn't have.
- **For the role's baseline:** borrow `spacing.list-gap` (also 4). Rejected: the coupling ADR-023 rejected. Penpot can't align baselines, so the value is Penpot-only.
- **For R20:** sage (taken by *Website refresh*), steel (too close to plum). Olive was chosen, with the preselect knock-on.

## Out of scope

- Redrawing the empty-state drawings, the landing page, and a link-preview image.
- `Picker row`, `Day` and `Swatch` in Penpot: their current-and-focused look is built in code only (§4).

## Downstream edits this ADR requires

- **[design-file-inventory.md](../design-file-inventory.md) §7.5**: the Card's `Menu` → `typography(13px)` row leaves the expected list. Done.
- **The ADRs this one changes** have a one-line pointer added to their Status: ADR-017, -018, -031, -032, -034, -038, -039, -043 and -050. Done.
- **`CLAUDE.md`'s *Now*** and **`docs/build-log.md`**. Done.
- **The scaffold checklist** (ADR-018's *Downstream edits* item 6) gains §8's five rules when scaffolding starts.

## Operational note

Found while drawing, in the order a later session will meet it:

- **Applying a typography token resets the text's decoration**, and setting a decoration on a bound text drops its typography binding. An underlined style needs a token of its own (`type.link`).
- **Penpot ignores a maximum height on a frame that hugs its content.** Draw the height fixed and use `max-height` in code.
- **Binding a margin token can switch the margin back to *same top and bottom***, and a bottom margin bound on its own didn't move an item aligned to the end. Binding top and bottom together did. Use equal margins with `alignSelf: end`, and read `layoutChild.marginType` after binding.
- **`clone()` on a variant's main returns an empty handle**, but it does add a new look to the container, a copy named *Value N*, at the original's position. Find it by comparing the container's children before and after. **`variants.addVariant()` copies the container's first look** (Rest on `Card`).
- **Applying two tokens to one shape in one call can lose the second**, typically a fill after a typography. Read the bindings in the next call and apply again.
- **A cloned child of a flex frame is placed before its original.** Swapping the texts is simpler than reordering.
- **A stale layout survives a binding change** until a child is hidden and shown again, in two calls. Read sizes after that, not before.
