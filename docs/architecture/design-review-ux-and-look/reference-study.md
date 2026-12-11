# Reference study: how five task apps show their taste, and where CollaboTask can stand

**Step 1 of the second design review** ([handoff](../../handoff/handoff-design-review-ux-and-look.md)), written 2026-11-30.
It studies Trello, Monday.com, ClickUp, Notion and Linear. It does not critique CollaboTask: that is step 3. It gives the critique and the directions (step 5) something to measure against.

**Study, don't copy.** Nothing here proposes taking a layout, an asset, an illustration or a colour set. The screenshots stay in `references/`, which git ignores, and none is put on a published page. Some of them also show the user's own email address.

## Sources, and how far to trust each

| Tag | Source | Trust |
|---|---|---|
| **[S]** | The user's screenshots of real accounts, 2026-11-30, in `references/` (42 images: Trello 13, Monday 12, ClickUp 11, Notion 6) | Highest: the real in-app experience |
| **[DS]** | Public design systems and their source code: Monday's *Vibe* (the `mondaycom/vibe` repository's style package), the Atlassian Design System (which covers Trello), ClickUp's brand page | High, but describes intent, not every screen |
| **[Doc]** | Official docs and posts: Linear's *How we redesigned the Linear UI (part II)* and *A design reset* (both March 2024), Linear's board-layout and display-options docs and brand page; Notion's help pages on boards and styling | Good for behaviour; marketing tone |
| **[GK]** | General knowledge, **not verified this session** | Low. Used only for Linear's look, where no screenshot was supplied, and always marked |

**Limits that change how the study reads:**
- **Three of the four apps were captured in Dark** (Trello, ClickUp, Notion). Monday is in Light. So the amount of colour is compared on uneven ground. Dark makes colour look louder.
- **The Notion board is a third-party template** (*Task Management Kanban*). Its emoji and tag colours are the template author's choices, not Notion's defaults. What is Notion's own: the page around the board, the tinted columns, the menus, the side peek.
- **Linear has no screenshots.** Its behaviour is from its docs [Doc]; its look is mostly [GK]. If Linear turns out to matter in step 5, a few screenshots of a real Linear board would settle it.
- **The phone screenshots are of each app's website at a narrow width,** not of its native phone app. Monday and ClickUp have native apps that look different. That's fair for comparison, because CollaboTask's phone layout is also a website.
- Not captured anywhere: loading states, motion (only stills), Notion's login, empty board, phone and drag.

## The products at a glance

| | Trello | Monday.com | ClickUp | Notion | Linear |
|---|---|---|---|---|---|
| **One-line taste** | The board is yours to paint | Colour is the status | Everything, all at once | The board is a page in a document | Quiet, fast, keyboard first |
| **Colour volume** | High: the board's background fills the screen [S] | High: solid status blocks [S] | Medium: status-tinted columns, coloured icons, purple banners [S] | Low chrome, tinted columns [S] | Low: neutral by design [Doc] |
| **What colour means** | The board's identity (user's pick) and labels | Status | Status, priority, view type | Status groups, tags | Status, priority [GK] |
| **Brand colour's job** | Blue, on *Create* and the logo only [S] | Blue `#0073EA` for primary actions and links [DS] | A four-colour gradient on the logo only [DS] | Blue on *New* and the selection outline [S] | Blue accent, deliberately reduced in 2024 [Doc] |
| **Type** | Atlassian Sans in the app, Charlie Sans in marketing [DS] | **Poppins for titles, Figtree for text** [DS] | Plus Jakarta Sans for headlines, Inter for text [DS] | Default, Serif or Mono, the user's choice [Doc] | Inter Display for headings, Inter for the rest [Doc] |
| **Content density** | High: compact cards, 7–8 per column on a laptop [S] | Low: tall, roomy cards [S] | High: one-line meta rows [S] | Low to medium: four-row cards [S] | High [GK]; cards drop descriptions [Doc] |
| **Chrome load** (controls around the work) | Medium | Very heavy | Very heavy | Light | Light [GK] |

## Each product

### Trello: the board is yours to paint

- **Colour** [S]. The whole board sits on a background the user chooses: a flat colour (blue, magenta) or a photo. Columns are near-black trays floating on it, and cards are dark grey. Trello's own blue is spent on the *Create* button and the logo, almost nowhere else. The second colour layer is labels: short coloured bars at the top of a card.
- **Type** [DS]. Atlassian Sans in the app. Body text is 14px, Atlassian's default for components. Column titles are bold, and card titles are regular.
- **Density** [S]. Compact. A card with a single badge row is about one title line plus one row of small glyphs, and a laptop screen shows 7–8 cards in a column.
- **Card at rest** [S]:
  - label bars on top, then the title
  - a row of small glyphs: watching, the due date as a chip (red when late, green when complete), description, comments, checklist *3/6* (green when done), attachments
  - the assignee's initials circle at the bottom right
  - cover images inline
- **Columns** [S, DS]. A tray with rounded corners, the title, a count and a ⋯ at the top, and *+ Add a card* at the foot. Atlassian's design system names this structure: columns are *sunken* surfaces, and cards are *raised*, because they "are reserved for cards that can be moved, such as Jira and Trello cards" [DS].
- **Drag and drop** [S]. The card tilts a few degrees under the pointer. Its old place stays as a faded copy, and the target column gets a light outline.
- **Moving a card without dragging** [S]. Two routes. The open card shows its list as a chip at the top left (*DONE ▾*), and its ⋯ menu has *Move*. What the *Move* dialog asks for (board, list, position) was not captured.
- **Shaping a board** [S]. *+ Add another list* is the last column. Lists are free names, not statuses. The board menu is a side panel: share, visibility, settings, change background, custom fields (paid), automation, labels, stickers, activity.
- **Empty board** [S]. The background photo and one *+ Add a list* button. No sentence, no drawing.
- **Illustration and icons** [S]. On the login screen: flat, many-coloured cartoon people, a dog and a pink monster, in the corners. In the app: a single outline icon set.
- **Voice** [S]. Plain and short: *Add a card*, *Add another list*. Upsells are everywhere on the board screen (*Try Premium free*, a Jira banner and button).
- **Phone** [S]. A designed narrow layout: one column about 85% wide with the next one peeking, the board colour behind, a bottom tab bar.
- **Recognisable with the logo covered?** Yes, by the painted board with dark floating lists, and by the label bars.

### Monday.com: colour is the status

- **Colour** [S, DS]. The Kanban view is a table regrouped by its status column, so **columns are status values**. Each column's header is a solid bar in the status colour, white bold text and a count. Vibe's light theme names them:
  - `done-green` `#00C875`
  - `working_orange` `#FDAB3D`
  - `stuck-red` `#DF2F4A`

  The same colours return as left-edge bars on the cards' status chips. They also fill the status field as a full-width block in the open card, and make up a stacked "battery" bar summarising the board. The brand blue `#0073EA` is the primary colour [DS]. The logo is three coloured strokes.
- **Type** [DS]. **Titles in Poppins** (bold at 32px for h1), **text in Figtree**. This matters for CollaboTask, which uses Poppins (ADR-017; kept for Phase 1 by ADR-051 Q4): Poppins is already Monday's heading face.
- **Density** [S]. Roomy. A card shows its title, status chip, date chip, priority chip, a notes line, an avatar and two glyphs, about four rows. The chrome is very heavy:
  - an icon rail (Workspace, Sidekick, Agents, Vibe, Workflows, Notetaker, Favorites)
  - a workspace sidebar
  - a header with *AI suggestions*, *Integrate*, *Automate*, *Agents* and *Invite*
  - view tabs, then a toolbar (Search, Person, Filter, Sort)
  - a floating *Ask, create, analyze* AI pill
- **Card at rest** [S]. The user picks which fields a card shows, in a *Customize your Kanban card* side panel. Chips have a coloured left edge, and the avatar sits bottom left.
- **Drag and drop** [S]. The card tilts. A dashed outline marks where it will land. The column is not tinted.
- **Moving a card without dragging** [S]. The card's ⋯ menu has *Move to ›* (a submenu, contents not captured). Changing the status field moves the card to that column, because the column *is* the status.
- **Shaping a board** [S]. Columns are the status column's labels, so shaping the board means editing a field's options.
- **Open card** [S]. A centred modal. On the left, a two-column table of fields (label, value). On the right, *Updates* and an *Activity Log*, which lists every field change as before → after chips, **each with its own *Undo***.
- **Empty board** [S]. Four empty coloured headers over grey columns. No sentence.
- **Workspace** [S]. A large letter tile, the name, tabs, and the boards as a **table**, not tiles.
- **Login and register** [S]. A split screen. On one side a white form with a large, light headline; on the other a pale ground with a fragment of the product, a **3D-rendered character**, a photo of a person, a tilted green *Done* chip and cursor arrows. Register reads *You lead, agents act.*
- **Voice** [S]. Upbeat, with status names that sound like speech: *Working on it*, *Stuck*. AI is offered on every screen.
- **Phone** [S]. No narrow layout on the website. The desktop shrinks, sidebar included.
- **Recognisable with the logo covered?** Instantly, by the solid green, orange and red blocks.

### ClickUp: everything, all at once

- **Colour** [S, DS]. Columns are status groups. Each sits on a dark panel faintly tinted in its status's hue (blue for *In progress*, green for *Complete*), under a small solid status pill with an icon. *+ Add Task* is in the status colour. Each view tab has its own coloured icon. A purple notification banner runs across the top. The brand is a four-colour gradient, `#FF02F0`, `#FC6D2D`, `#6647F0` and `#0091FF`, used on the logo [DS].
- **Type** [DS]. Plus Jakarta Sans for headlines, Inter for text, Sometype Mono for captions.
- **Density** [S]. The densest of the four. Cards are a title and one row of chips. The chrome is the heaviest:
  - an icon rail of 14 entries, then a second sidebar with channels, DMs and spaces
  - a banner, a breadcrumb, five view tabs
  - a toolbar of nine controls
- **Card at rest** [S]. Title, then chips: the assignee, the date (*Today* in green), a priority flag in colour with its word (*High* yellow, *Normal* blue, *Urgent* red). **Empty fields still show as ghost glyphs**, so you can fill them in place.
- **Drag and drop** [S]. The card lifts and the others make room. No tilt, and no outline of the landing place. It's the hardest of the four to read in a still.
- **Moving a card without dragging** [S]. The ⋯ menu has over 20 entries. *Move to* moves the task to another list, not another column. To change column you change its status pill.
- **Shaping a board** [S]. *+ Add group* sits after the last column, and groups are statuses.
- **Add a task** [S]. An inline card with ghost rows (*Add assignee*, *Add dates*, *Add priority*) and a *Save ↵* button that shows its keyboard key.
- **Empty board** [S]. Three status columns, each with *+ Add Task*. No sentence.
- **Workspace** [S]. A dashboard of widget panels (*Recent*, *Docs*, *Bookmarks*, *Folders*) with grey icons and small *Add* buttons, plus an AI-controls popover.
- **Login** [S]. Centred, the gradient logo, *Welcome back!*, Google and SSO, then email and password, with a pastel gradient wash at the top.
- **Voice** [S]. Feature-led: *Ask Brain for a presentation, document or prototype*. *Upgrade* is always in the rail.
- **Phone** [S]. The desktop rail stays. One column with a peek.
- **Recognisable with the logo covered?** By the density of controls, the status pills and the coloured view icons. Less by any one move.

### Notion: the board is a page in a document

- **Colour** [S, Doc]. The interface around the board is near-monochrome warm grey. "Board view columns are colored by default" [Doc]: each column and its cards take a soft, low-saturation tint of the status colour (amber for *In Progress*, green for *Done*), under a pill header with a dot. Blue appears on the *New* button and the outline of the selected card.
- **Type** [Doc]. A page chooses *Default*, *Serif* or *Mono*. The board sits under a large bold page title.
- **Density** [S]. Low to medium. Cards stack their properties one per line: a priority tag, a category tag, the date written out (*February 28, 2025*), then an avatar and name.
- **Structure** [S]. The board is a database view **inside a page**: the page's icon, its title, view tabs (*Status*, *Priority*, *Categories*, *Calendar*), then the columns. It reads as a document with a board in it, not as a board.
- **Card at rest** [S, Doc]. The user picks which properties show (*Property visibility*), the card size, and a preview (cover, content or media) [Doc]. On hover, a pencil and a ⋯ appear.
- **Moving a card without dragging** [S]. The card's ⋯ menu opens on a *Search actions…* field and shows keyboard shortcuts beside each entry (*Duplicate ⌘D*, *Move to ⌘⇧P*). *Move to* moves it to another page, not another column. To change column you edit the *Status* property (*Edit property ›*, or in the side peek).
- **Shaping a board** [S, Doc]. A column's ⋯ menu has *Edit groups*, *Show aggregation*, *Hide group* and *Move to Trash*. Columns are the options of the grouping property, and the header's number is a calculation, a count by default [Doc].
- **Open card** [S]. A side peek over the right half, with the board still visible on the left: icon, title, properties in a row, comments, and a template picker for the body.
- **A new card** [S]. Ghost property rows (*Add Priority*, *Add Category*, *Add Due Date*, *Add Assigned To*), as ClickUp does.
- **Voice** [S]. Quiet: *New item*, *Template is ready*. AI is present as *Search or ask* and *New chat* in the sidebar.
- **Recognisable with the logo covered?** By the page around the board: an icon, a big title, the warm grey sidebar with an emoji per page.

### Linear: quiet, fast, keyboard first

No screenshots, so this profile leans on Linear's own words [Doc] and marks the rest [GK].

- **Colour** [Doc]. The 2024 redesign aimed to "return to a more neutral and timeless appearance". It did so by limiting "how much chrome (blue in our case)" goes into the colour system. Themes are generated in the LCH colour space from three inputs, "base color, accent color, and contrast", in place of 98 hand-set variables per theme. There is a theme generator. **[GK]:** status is drawn as small circle icons that fill as work progresses, and priority as bar glyphs, with only *Urgent* coloured.
- **Type** [Doc]. Inter Display for headings, "to add more expression", and Inter for everything else.
- **Density** [Doc]. "Descriptions are not shown on cards." What a card shows is chosen in display options (`Shift V`). The choices include ID, status, assignee, priority, project, due date, estimate, labels and pull requests, and can be set as the workspace default.
- **Columns** [Doc]. Grouped by status by default, always in workflow order. A column can be hidden from its ⋯ and empty ones toggled off. *+* adds an issue to that column, and sub-grouping makes swimlanes. A header shows the count or the total estimate.
- **Moving a card without dragging** [Doc]. The keyboard is the main path:
  - `X` selects an issue, and `Option/Alt Shift ↑ ↓` sends it to the top or bottom of its column.
  - `S` or the command menu changes its status, which puts it **at the top** of the new column. A mouse drop keeps the exact place.
  - `Space` peeks at an issue.
- **Voice** [Doc]. Terse and principled: "There is a lost art of building true quality software." Sections are short imperatives (*Scope projects down*).
- **Brand** [Doc]. Little is published beyond rules: "Provide plenty of space around Linear assets"; the wordmark "has stronger brand recognition" than the mark.
- **Recognisable with the logo covered?** [GK] By the dark, quiet, compact list, the issue IDs and the status circles. Its identity is mostly its speed and keyboard, which a still can't show.

## The two journeys added at step 0

These were added to step 3's list (journeys 7 and 8). Here is how the references handle them, so the critique has something to compare with.

### Shaping a board (making and arranging columns)

| | Columns are… | Add a column | Reorder | Colour |
|---|---|---|---|---|
| Trello | free names | *+ Add another list*, the last column [S] | drag; ⋯ menu (not captured) | none per list; the board's background |
| Monday | a status field's options | edit the field [S] | edit the field | each status has its colour |
| ClickUp | statuses | *+ Add group* after the last column [S] | drag | each status has its colour |
| Notion | a property's options | *Edit groups* [S] | drag | tinted by default, can be turned off [Doc] |
| Linear | workflow statuses | team workflow settings [Doc] | fixed to workflow order [Doc] | status icon colour [GK] |
| **CollaboTask** | **free names** | *Add column* adds one at the end, its header the rename field (ADR-042) | drag, or *Move left* / *Move right* in the column ⋯ (ADR-021) | none per column; the board's hue on a 4px rail (ADR-037) |

**What this means:** CollaboTask's columns are **free names, like Trello's**, not statuses (ruling 1: status *is* the column). Monday, ClickUp, Notion and Linear colour a column *because it is a status*, so the colour carries meaning there. **Borrowing their colour language would colour CollaboTask's columns with no meaning behind it**, against ADR-018. A colourful direction (ruling 3) has to find its meaning elsewhere: the board's hue, the people, the date states.

### Moving a card without dragging

| | Route | Says where in the column? |
|---|---|---|
| Trello | the list chip on the open card; *Move* in its ⋯ [S] | not captured |
| Monday | *Move to ›* in the card ⋯; or change the status [S] | no (status change) |
| ClickUp | change the status pill; *Move to* goes to another list [S] | no |
| Notion | edit the *Status* property; *Move to* goes to another page [S] | no |
| Linear | `S` or the command menu; `Alt Shift ↑ ↓` [Doc] | top or bottom only |
| **CollaboTask** | *Move card to…* from the card ⋯ (a popover, or a bottom sheet below 640) and from the drawer's *Column* field, in place (ADR-041) | **yes**: *Top of column*, *After "card"*, *Bottom of column* |

**What this means:** on what was captured, **CollaboTask's non-drag move is the most complete of the six**. It is the only one that names an exact place without a pointer. It exists because WCAG 2.5.7 asks for a non-drag route for every drag (ADR-019 §6, ADR-021 for columns). This is a UX strength step 3 should keep, and an honest piece of identity: *every move you can drag, you can also say*. What was not captured: the exact contents of Trello's *Move* dialog and Monday's *Move to ›* submenu.

## Comparison table

| | Colour | Type | Density | Card at rest | Columns | Drag | Empty | Motion | Illustration | Voice |
|---|---|---|---|---|---|---|---|---|---|---|
| **Trello** | The board's picture; labels | Atlassian Sans | High | Label bars, title, glyph row, avatar | Dark trays on the picture | Tilt, faded copy, column outline | One button | not captured | Many-colour cartoon people (login) | Plain, upsells |
| **Monday** | Solid status blocks | Poppins + Figtree | Low (heavy chrome) | Title, edged chips, notes, avatar | Coloured header bars | Tilt, dashed landing place | Empty coloured headers | not captured | 3D characters, photos | Upbeat, AI |
| **ClickUp** | Status tints, pills, gradient | Plus Jakarta + Inter | High (heaviest chrome) | Title, chips, ghost slots | Tinted panels, status pills | Lift, no tilt | Empty columns | not captured | Grey icons, AI art | Feature-led |
| **Notion** | Monochrome UI, tinted columns | Default / Serif / Mono | Low–medium | Stacked properties, date in full | Tinted, pill headers | not captured | not captured | not captured | Emoji, page icons | Quiet |
| **Linear** | Neutral, LCH themes | Inter Display + Inter | High | Chosen properties, no description | Status, workflow order | [GK] | not captured | not captured | [GK] | Terse |
| **CollaboTask today** | Near-monochrome; plum = *where you are*; 8 earthy hues | Poppins | Medium–high (light chrome) | Title, date in words, avatar | Grey panels on a grey canvas | Armed, lifted 2%, place dimmed | Sentence, plum drawing, *Add column* | Means *a teammate did this* | One-plum line drawings; the user's own on sign-in | Plain, says states in words |

## The map

Two axes, both judged from the sources above, not measured:
- **calm ↔ expressive:** how much the screen's look speaks: colour volume, saturation, decoration.
- **spacious ↔ dense:** how much *work* a screen shows: cards per column, fields per card. The controls around the work (chrome) are noted separately, because Monday and ClickUp are dense in chrome but not in cards.

```
                   dense
                     │
      Linear [GK] ●  │          ● ClickUp (heavy chrome)
                     │
       CollaboTask ◆ │  ● Trello
calm ────────────────┼──────────────────────── expressive
                     │
           Notion ●  │
                     │              ● Monday (heavy chrome)
                     │
                  spacious
```

**Where CollaboTask sits today:** calm, and dense in its content with light chrome. That is **the same corner as Linear**. The difference is temperature: Linear is cool and neutral by design [Doc], while CollaboTask runs on warm stone greys, a dusty plum and eight earthy hues (ADR-017 §3). Notion is warm and calm, but spacious and page-like.

## What is taken

What each product owns, so a CollaboTask direction that reaches for it reads as borrowed. Each claim was checked against the sources.

- **Monday owns solid status colour.** Green, orange and red blocks as column headers and field fills (`#00C875`, `#FDAB3D`, `#DF2F4A` [DS]), and status names said like speech. **It also uses Poppins for its titles** [DS], so Poppins alone gives CollaboTask no identity. This doesn't reopen ADR-051 Q4. It does mean type cannot be where the identity comes from while Poppins stays.
- **Trello owns the painted board.** The user's colour or photo behind dark floating lists, and coloured label bars on top of cards [S]. The tilted card on drag is shared with Monday [S], so it is a genre convention, not Trello's alone.
- **Notion owns the board-as-a-page.** A board inside a document, under an icon and a big title, with near-monochrome warm-grey chrome and softly tinted status columns [S, Doc].
- **ClickUp owns maximal density and the gradient.** The most controls per screen, coloured icons per view, and a four-colour gradient brand [S, DS]. Its violet (`#6647F0`) is the closest any of the five comes to plum.
- **Linear owns calm, cool, keyboard-first.** Neutral chrome, LCH-generated themes, Inter, and moving work from the keyboard [Doc]. Its status circles are well known [GK].
- **Nobody owns the genre's conventions**, and CollaboTask can use them freely:
  - a column header with its name, a count and a ⋯
  - *+ Add* at a column's foot
  - initials avatars
  - a drawer or peek for the open card
  - a ⋯ card menu with a move entry
  - a card that tilts while dragged

## What is open

Places none of the five holds, judged on the sources above. Each is a candidate for step 5, not a decision.

1. **Live collaboration you can see on the work itself.** No captured screen shows who is looking at a board's cards or who just moved one, *as it happens*. Monday and Trello show it afterwards, in activity logs [S]. CollaboTask already animates a teammate's change, and that is what motion means (ADR-018 §8). But it does so **without a face**: the rule "needs no actor field". So its strongest truth is drawn at half strength today. *Step 5 should check what the broadcast carries (SRS §5) before a direction puts a name on a move.*
2. **Warm, calm and dense together.** Linear holds calm and dense, but cool. Notion holds warm and calm, but spacious. A warm, dense Kanban board is unclaimed, and it is where CollaboTask already half stands.
3. **The board's own colour without painting the screen.** Trello paints the whole board, and the others colour by status. **Colour by place** is open: each board's hue, in a muted, earthy set (terracotta to mauve), at a volume between a 4px rail and Trello's full background. Today the hue appears as the rail under the app bar, the tile's left edge, a 12px square in the sidebar, and the avatars. *Whether that is too little to register is a question for step 3, not this study.*
4. **Plum.** None of the five has a dusty plum brand: Trello and Monday are blue, Linear's chrome is blue, ClickUp's purple is a saturated violet inside a gradient. Plum is open **as long as it stays deep and dusty** (`#6B4E9E`), away from ClickUp's violet. Alone, though, a colour fails the specificity test: any app could be plum.
5. **The tilted card as one signature move.** Trello and Monday tilt the dragged card [S], but neither ties it to its brand. CollaboTask's logo already *is* that moment: three cards, one "tilted as if someone has just picked it up" (ADR-049). The product's lifted card doesn't tilt; it grows 2% (ADR-039). Linking the mark and the moment is open, and specific to this product. Impeccable's rule for working screens fits it: the look lends type, palette, density and **one signature move**, never the layout or the controls (`impeccable/mode-operate.md`).
6. **Every move said as well as dragged.** As the journey table shows, CollaboTask's non-drag move is the most complete of the six. That is a UX truth more than a look, but it is specific, and the copy can carry it.
7. **Dates and states in words.** The others show a date as a coloured chip or a written-out date. CollaboTask says *Due tomorrow* and *Overdue · Nov 20* (ADR-037). It's small, and it's specific.
8. **Drawings in one plum line.** Trello uses many-colour cartoon people, Monday 3D characters and photos, ClickUp product art [S]. One-colour line drawings on a see-through ground, the user's own on sign-in (ADR-050) and plum-tinted ones on empty and failure screens (ADR-033 §9, ADR-038), are a style none of the five uses.
9. **No upsell, no AI pill.** Every captured board screen carries an upgrade or AI prompt: Trello's *Try Premium*, Monday's *See plans* and *Ask* pill, ClickUp's *Upgrade* and AI popover, Notion's *Search or ask* [S]. CollaboTask's bar holds only the board. That's a real difference in calm, but an absence is hard to recognise, so it supports an identity rather than being one.
10. **A board designed for the phone's browser.** Of the four, only Trello's website has a designed narrow layout [S]. CollaboTask has one (ADR-019, 2.15). It's a UX strength, not a look.

## Where CollaboTask's identity can come from: the specificity test

The test asks whether an unrelated product could use the idea unchanged. Applied to the six truths the handoff lists:

| Truth | Passes? | Why |
|---|---|---|
| Live collaboration (presence, a teammate's move arriving) | **Yes** | Specific to a realtime Kanban board. Open territory (1). Half drawn today |
| The three-card C logo, one card tilted | **Yes, with the product** | A card-and-motion mark; it becomes identity once the product shares its moment (5) |
| Plum | **No, alone** | A colour any app could take. It works as the voice of 1 and 5, not as the idea |
| The identity hues per board and person | **Partly** | The earthy set is distinctive, and colour by place is open (3). It depends on volume |
| The user's own drawings | **Partly** | One-plum line is a style none uses (8). Drawings are seen rarely, on sign-in and empty states |
| The calm, plain-spoken copy | **Partly** | Dates in words and *say every move* are specific (6, 7). Calm alone is not |

**The strongest candidates combine a truth that passes with one that only partly does:** live collaboration given a face, the logo's tilted card as the product's one signature move, and colour by place rather than by status. Step 5's directions should each grow from at least one truth that passes alone.

## Questions this study hands to step 3

- Does the board's hue register at today's volume (a 4px rail, a tile edge, a square), or does the board read as grey?
- Is the calm deliberate (ADR-017, ADR-018) or under-designed on each screen? Impeccable's own provocation: "A grey screen with one accent colour is the category default without the category's polish" (`impeccable/mode-operate.md`). ADR-018's answer is that colour means something every time it appears. Step 3 has to judge which holds, screen by screen.
- Is a teammate's move findable and understandable without a face on it?
- With Poppins shared with Monday, what else carries the type's character: weight, size steps, the numbers?
