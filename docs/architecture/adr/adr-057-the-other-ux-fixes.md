# ADR-057: The Other UX Fixes of the Second Design Review

- **Status:** Accepted (2026-12-06). **Not drawn yet**: step 8 draws them. §8 (*See archived boards*) needs backend item 1 before it is *built*.
- **Date:** 2026-12-06
- **Scope:** the fixes that held in every direction of the second design review, plus the triage's smaller UX findings and ADR-051 §10's two open questions. It **supersedes** or **narrows** these, and nothing else in them:
  - [ADR-033](adr-033-workspace-screens.md) §5's `Segment` part, which becomes tabs (§1), and §8's *"the empty state adds no button of its own"* (§4)
  - [ADR-033](adr-033-workspace-screens.md) §6's *N members* button, which becomes *Members* (§2)
  - [ADR-035](adr-035-sidebar-loading-failure-and-switcher-mark.md) §1's row-sized blocks (§3)
  - [ADR-051](adr-051-design-review-outcome.md) §3's *"the whole-screen empties of ADR-033 don't change"* (§4), and §10, both questions answered (§10, §11)
  - [ADR-038](adr-038-board-states-group-d.md) §4's drawer title and description, which gain a hover look (§6), and §15's 2.12 *archived* button (§8)
  - [ADR-042](adr-042-the-forms.md) §13's *No CollaboTask account uses this address.*, which gains a next step (§5)
  - [ADR-031](adr-031-presence-cluster.md) §4's three faces below 640 (from [ADR-019](adr-019-responsive-touch-scope.md) §8), now two (§10)
  - [ADR-018](adr-018-state-vocabulary.md) §5's *not satisfied* look on two more form buttons (§11)
  - frontend-architecture.md's silent redirect for a workspace that can't be opened (§9)
- **Upstream edits:** none. No endpoint, schema or permission rule changes. §8 uses the archived list, already backend item 1.

## Context

The critique ([review.md](../design-review-ux-and-look/review.md)) found twelve UX problems. The user marked them at triage (2026-12-01): U1 is [ADR-056](adr-056-the-card-composer.md), U3 is [ADR-053](adr-053-the-board-in-its-colour.md) §8, and U5 is [ADR-054](adr-054-the-move-and-the-name-tag.md). U6, U8 and U9 were closed. U2, U4, U7, U10, U11 and U12 are here. U12, a 404 page, was added by the user.

At step 5 the user brought three more points that weren't about the look:
- on 2.4 the unselected *Archived* looked as if it couldn't be pressed;
- the sidebar's loading blocks were too big and stacked oddly around *All boards*;
- *11 members* read as a count, not as a way to see the team.

The directions page fixed them the same way in every direction, and showed each with its options. ADR-051 §10's two questions were carried in and answered there too.

## Decision

### 1. *Active* and *Archived* are tabs

- **Underline tabs**, `spacing.section-gap` 24 apart, on a row with a 1px rule under it (`shadow.rule-bottom`, [ADR-036](adr-036-one-sided-rules-as-inset-shadows.md)).
- **Each tab** is `size.control-height` tall, its words in `type.label` (14/20, 500).
- **The current tab**: `color.foreground` words and a **2px plum underline**, `shadow.tab-current` (new, once per theme set: an inset 2px in `{color.primary}`). Measured against the page: 6.54 in Light, 6.90 in Dark.
- **The other tab**: `color.muted-foreground` words (7.63 / 13.26) and no underline.
- **Hover and pressed darken the words** to `color.foreground`. A tab has no edge to step, so ADR-018 §6's edge ladder has nothing to act on. Focus adds `shadow.focus-ring`.
- **Spoken as tabs**: a `tablist` named *Boards*, with arrow keys between the two.
- **Still plum's *where you are*, not state 18.**

The `Segment` part goes, and a `Tab` part replaces it. The rejected options: a segmented track, which the user's point said looked disabled on its unselected side; and a switch, which reads as on and off.

### 2. *Members* names where it goes

- **2.4's heading button reads *Members*** with Phosphor `Users` before it and the count after it, *Members 11*. The count is in `color.muted-foreground`.
- **It is still an Outline button** and still opens the members list ([ADR-043](adr-043-the-lists.md)).
- **Below 640**, where the heading wraps, the same button.
- The rejected option: B's three faces and *Members*, which belonged to B's direction.

### 3. The sidebar's cold load keeps the rows' shape

Narrows [ADR-035](adr-035-sidebar-loading-failure-and-switcher-mark.md) §1. A block the size of a whole row was too big, and stacked oddly around *All boards*, which isn't loading.

- **Each board row** is a row at its real height (`size.control-height`), holding a 16 block in the mark's slot (`radius.badge`) and a 10-tall bar for the name, `spacing.icon-gap` after it. The three bars are 62%, 44% and 54% of the space for the name, so they don't read as one block.
- **The switcher** keeps its `CaretUpDown`, with a 10-tall bar for the workspace's name.
- ***All boards* is drawn as itself**, current on 2.4. It needs no data.
- **The blocks are `color.skeleton`**: 1.12 against the pale plum sidebar in Light and 1.19 in Dark, weaker than the old 1.26. Check them by eye.
- **On the board's cold load (2.9)** the same, when the list isn't cached.

### 4. The empty workspace screens carry their own button (U2)

- **2.3 with no workspaces and 2.4 with no active boards use the state stack**: the drawing ([ADR-055](adr-055-the-state-drawings-and-their-shape.md)), the title, the sentence, the button.
- **The button is Primary**: *Create workspace* on 2.3, *Create board* on 2.4.
- **While the screen is empty, the heading's button is hidden**, so the screen still has one. When something exists, it returns to the heading.
- **2.4's *Archived* tab, empty**, gets the stack with no button. There is nothing to create there, and the heading's *Create board* stays if there are active boards.

| Screen | Title | Sentence | Button |
|---|---|---|---|
| 2.3, empty | *You’re not in a workspace yet.* | *Create one, or ask a teammate to invite you.* | *Create workspace* |
| 2.4, Active, empty | *No boards here yet.* | *Create the first one for your team.* | *Create board* |
| 2.4, Archived, empty | *Nothing archived.* | *Boards you archive will show up here.* | — |

ADR-051 §3 made each message's first sentence its title. The 2.4 messages had one sentence each, *No boards to show here yet.* and *No archived boards to show.*, so each is shortened to a title and gains a sentence.

### 5. An unknown address says what to do next (U4)

In *Invite people*'s results ([ADR-042](adr-042-the-forms.md) §13), a row whose address has no account now reads:
- *No CollaboTask account uses this address.* in rose, as before;
- then *Ask them to create an account, then invite them again.* in `type.meta`, `color.muted-foreground`;
- then a Ghost button, ***Copy sign-up link***, with Phosphor `Link`.

**Pressing it** copies the sign-up page's address (`<app origin>/register`) in the browser. For two seconds the button reads *Copied* with Phosphor `Check`, and a polite live region says *Sign-up link copied.* One button for the whole result list when several rows have no account, under the last such row. The product sends no email, so the inviter has to tell the person themselves. No backend change.

### 6. The drawer's title and description show they can be edited (U7)

- **At rest**, as now: text, no edge. It already sits inside the field's padding, so nothing moves when the edge comes.
- **On hover**, the field's edge appears, `color.border-hover`, with `radius.control`, as on the drawer's other fields.
- **On press or focus** it becomes the field, as ADR-038 §4 says.
- **On touch**, a tap edits it, as now. There is no hover to show.

### 7. Four keys for card work (U10)

| Key | Where | What it does |
|---|---|---|
| **N** | a column, or a card in it, has focus | opens the composer in that column (ADR-056) |
| **Enter** | a card has focus | opens the card's drawer |
| **M** | a card has focus | opens *Move card to…* ([ADR-041](adr-041-the-card-drawers-pickers.md)) |
| **Esc** | a picker, the composer or the drawer is open | closes the innermost one |

- **The letters act only while a card or a column has focus, and never inside a text field.** That meets WCAG 2.1.4: a one-letter key that can't fire by accident while typing.
- **No modifier**, so no clash with the browser. Ctrl / ⌘ + \\ for the sidebar stands ([ADR-034](adr-034-side-menu.md)).
- **Each element names its key** with `aria-keyshortcuts`. The board ⋯ menu gains no shortcut list in Phase 1.

### 8. An archived board points to *Archived* (U11)

- **2.12 *This board was archived.*** gets the Outline button ***See archived boards***, in place of *Go to All boards*. It opens 2.4 with the *Archived* tab current.
- The user chose the button over adding the sentence *It's under Archived on All boards.*
- **It needs the archived list**, backend item 1, before it is *built*.

### 9. A 404 page, and a workspace that can't be opened (U12)

Two screens in the state stack, with the drawings of ADR-055 §1:

| Screen | When | Title | Sentence | Button (Outline) |
|---|---|---|---|---|
| **Not found** | an address the app doesn't have: a typo, an old link | *This page doesn’t exist.* | *Check the address, or go back to your workspaces.* | *Go to your workspaces* |
| **Workspace can't be opened** | `/workspaces/:wsId` is refused (403 or 404) | *This workspace can’t be opened.* | *It may have been deleted, or you may no longer be in it.* | *Go to your workspaces* |

- **Both sit in 2.3's frame**: the app bar with the logo, no sidebar, the stack centred on `color.background`.
- **A board that can't be opened** stays 2.12.
- **The remembered workspace at `/` stays silent.** If it is refused, the value is cleared and the app goes to `/workspaces`, as now: nobody asked for that page.
- **The not-found page shows signed in or not**, so a typo before sign-in doesn't send you to *Sign in* first. *Go to your workspaces* then takes you to sign-in if you need it.
- The wordings were drafts at triage and are settled here.

### 10. Two faces and the seat on a phone (ADR-051 §10.1)

**Below 640 the presence cluster shows two faces and the seat**, not three. *Q3 Launch Plan* needs 155 at Coarse and was left 150; two faces give the title back its 174. Above 640, five as before. *Reconnecting…* still takes the seat's place ([ADR-031](adr-031-presence-cluster.md) §5).

### 11. Plum on two more form buttons (ADR-051 §10.2)

***Create board*, with a title too short, and *Invite people* at 390 are Primary at rest**, like Sign in and Create account since ADR-051 §1. Pressing runs the checks, and the field's own message says what is wrong.

**ADR-018 §5's *not satisfied* look stays only where the gate is the point**: *Delete workspace*'s confirmation, which waits for you to type the name ([ADR-040](adr-040-menus-and-the-confirmation.md)).

### 12. Tokens, and the catalogue after this review

`shadow.tab-current`, once in each theme set: two entries.

| ADR | Entries |
|---|---|
| Before the review | 241 |
| [ADR-052](adr-052-the-direction-and-the-new-hues.md), the hues (80 for 32) | +48 |
| ADR-053, the board (eight added, two retired) | +6 |
| ADR-054, the move | +3 |
| ADR-055, the drawings (five added, five retired) | 0 |
| ADR-056, the composer | 0 |
| ADR-057 | +2 |
| **After** | **300** |

### 13. The code

- **Tabs** are shadcn's `Tabs`, restyled to an underline. The current tab sets `?view=archived` in the URL, so §8's button can link to it and the back button works.
- ***Members*** and ***Copy sign-up link*** are `Button`s. The copy uses `navigator.clipboard.writeText`.
- **The keys** are one `useBoardKeys` hook on the board, reading the focused card or column from the DOM's focus.
- **Routes**: a catch-all `*` route, `not-found.tsx`, outside `_authenticated`. The workspace layout route (`workspaces.$wsId.tsx`) renders *Workspace can't be opened* as its error element on 403 or 404, in place of redirecting.
- **The presence cluster's faces below 640** come from the same breakpoint constant as the rest of the phone layout.

## Options considered

- **A segmented track** for Active / Archived. The unselected side looked disabled, the user's own point.
- **A switch.** It reads as on and off.
- **B's faces on the members button.** They belonged to B.
- **A sentence on 2.12, *It's under Archived on All boards.*** The user chose the button, which goes there.
- **A silent redirect for a workspace that can't be opened**, as before. It leaves you wondering what happened to your link.
- **Three faces and a cut title on a phone.** ADR-051 §10.1's other choice.

## Out of scope (deferred, recorded)

- **A list of shortcuts** in the app. Four keys don't need one yet.
- **Sending the invitation by email.** Phase 1 sends no email.

## Downstream edits this ADR requires

1. **Annotate the Status lines** of ADR-018, -031, -033, -035, -038, -042 and -051.
2. **frontend-architecture.md**: the catch-all route and the workspace layout's error element; the keys; `?view=archived`.
3. **Penpot, step 8**: `shadow.tab-current`; a `Tab` part in place of `Segment`; the *Members* button; the sidebar's loading rows; the empty stacks on 2.3 and 2.4; the invite result's next step; the drawer's hover; 2.12's button; two new screens on the `Workspaces` page; two faces on the phone bar; Primary on the two buttons.
