# Handoff — a second design review: brand identity, the look, and the UX

**Date:** 2026-11-30
**Repo:** `collabotask`, design file `Collabotask App` in Penpot
**Branch:** `docs/frontend-design`.
**Status:** **✅ Done — the review closed 2026-12-10 (step 9).** Summary in `docs/build-log.md`; the record is `review.md`. The history below is kept as it was written. **Before the close:** **steps 0 to 7 are done** (step 7 on 2026-12-06, session 7). The user's pick (A with B's name tag and C's colours on the board) is recorded as **ADR-052 to ADR-057**, after the upstream edits: SRS §5 (`actor_id`, backend item 6), UC-05 (the workspace list carries its boards, backend item 7), §4.3, §6 and §9, and US-15. The state drawings sit on a computed plum shape (Cloud at Smoother, the user's pick), made by `brand/illustrations/source/states/shapes.py`. The catalogue will be **300 tokens** once drawn. **Step 8's proof run is drawn and looked at** (sessions 8 and 9, 2026-12-06 and -07): 2.5 in olive, with copies in ochre and lake. The user's six notes were decided on a rendered page and recorded as **ADR-058** (review.md › *The proof run (step 8)*), and drawn on the proof boards and their parts; see *Progress*. **The rollout has begun** (session 10, 2026-12-07): `Foundations` and `Components` are done, the shared parts and the catalogue. **`Workspaces` is done** (session 11, 2026-12-07): 2.3, 2.4, their states and overlays, and the two new screens. **The `Board` page is done** (session 12, 2026-12-08): 2.5's states (2.8 to 2.12), 2.7 and 2.14. ***Board — what opens over it* and `Card` are done** (session 13, 2026-12-08), with two new boards: *2.5 + adding a card* (the composer) and *2.6 + hovering the description*. ***Board — phone* is done** (session 14, 2026-12-08): 2.15 and its eleven sequences; its Coarse check did not run (see *Progress*). **`Account` is done, `Segment` is deleted, the 39 old tokens are retired (301), and the final check has run on every page** (session 15, 2026-12-08 to -10): the binding check is clean everywhere, and all four Theme × Density combinations were looked at, Coarse on throwaway copies (see *Progress*). The file is left in Light + Fine. **Step 8 is done** (the user answered the check's two questions on 2026-12-10: the marks fixed, the phone title drawn truncated); next is step 9. The drawer's description now sits inside the field's padding at rest (the user's call, review.md › *The rollout*).

## Why this exists

The user finds the design too plain and generic, without a brand identity of its own, and wants the UX checked before any code is written. **The most important part, in the user's words:** *"i want to compare to other task management app, about the design taste, so i could find CollaboTask brand identity and its styles to be more aesthetics and have good UX."*

So the review has three goals, in this order:

1. **Identity:** study how other task-management apps express their taste, and find what CollaboTask's own identity and style should be. That means what is ownable, not what is borrowed.
2. **Look:** give the design more character where its plainness is a fault and not a decision, with every visual choice earning its place.
3. **UX:** check that the drawn screens stay easy to use for daily Kanban work, without losing information density.

This is a **second** review. The first one ([design-review-2026-11-30.md](../architecture/design-review-2026-11-30.md), [ADR-051](../architecture/adr/adr-051-design-review-outcome.md)) is finished and drawn. It scored every screen *genuine* on the anti-slop check and called the file *ready to build from*. **Don't raise its findings again.** Read its *Findings*, *Decisions* and *What the review did not look at* sections first, and build on them.

**Review now, on the design, not after building.** It was suggested to build a thin slice first and review it live with Impeccable. The user's brief chose a review of the Penpot design now. Impeccable on real code waits for scaffolding (see *Where Impeccable is used*).

## The brief (the user's own)

> Act as a Senior Product Designer and Design Director. I am building a task management application centered around a Kanban board, similar in functionality to Trello, Monday.com, and ClickUp. The current UI was generated using AI, but I feel that the visual design is too generic, plain, and lacks a distinctive brand identity. I want to improve the visual direction while preserving excellent usability.

**Design objectives**
1. Establish a distinctive and recognizable brand identity.
2. Avoid generic AI-generated SaaS aesthetics.
3. Improve visual hierarchy and composition.
4. Introduce a thoughtful and purposeful color system.
5. Make the interface visually engaging without excessive decoration.
6. Maintain intuitive navigation and interaction patterns.
7. Optimize the Kanban experience for daily productivity.

**References.** Study, do not copy:
- Notion: visual simplicity and comfort
- Monday.com: color language and personality
- Trello: intuitive Kanban interactions
- ClickUp: productivity and information density

**Kanban UX requirements:** board and column hierarchy; task card structure and information density; status and priority visualization; assignee and label presentation; drag-and-drop affordances; task creation and editing; filters, search and board navigation; empty, loading and interaction states; responsive behavior and accessibility.

**Workflow:** critique the existing Penpot designs → identify visual and UX weaknesses → propose 2–3 distinct visual directions → explain the principles behind each → evaluate their usability for a task-management product → recommend the strongest, with reasons.

**Rules**
- Do not immediately redesign everything.
- No colours, gradients, shadows or animations just to look impressive.
- Don't sacrifice information density for aesthetics.
- Preserve intuitive interactions and predictable behaviour.
- Every visual decision has a clear purpose.
- **Distinguish objective UX problems from aesthetic preferences.**
- Use Impeccable's critique, bolder, colorize, layout, typeset and delight principles.
- **For now, a design review and direction proposals only. Do not modify the original Penpot file.**

## Four rulings on how the brief meets the project (the user's, 2026-11-30)

The brief was compared with the project before this handoff was written. Four points needed a call, and the user took the recommendation on all four:

1. **Priority, labels, filters and search don't exist in Phase 1.** The PRD has no priority, search or filters. It lists labels as deliberately deferred (§5.2), and CLAUDE.md says not to touch Phase-2 items. Status is the column.
   - **Ruling:** the review may say their absence hurts daily use, as findings.
   - Directions are drawn for **Phase 1 features only**.
   - Adding any of them is a PRD change first, decided separately.
2. **"Generated using AI" is half the story.** Claude drew the file, but through 51 ADRs of the user's own decisions, many of which overrode Claude's recommendations.
   - **Ruling:** whenever the review questions a deliberate choice, it names the ADR.
   - Anything a direction would overturn is tagged **reopens ADR-0xx**.
   - The main deliberate choices are listed under *The conflict to keep in view*.
3. **Monday's colour vs. ADR-018.** ADR-018 spends colour only where it carries meaning.
   - **Ruling:** one direction may be openly more colourful, as long as the colour carries meaning (identity hues, columns, status).
   - That direction is flagged as the one most likely to need an ADR that supersedes ADR-018.
4. **"Don't modify the Penpot file" vs. exporting phones at Coarse.**
   - **Ruling:** switching Density to Coarse for the phone exports is allowed.
   - The file is **switched back to Light + Fine** afterwards, and that is checked by reading the active themes.
   - Nothing else in the file changes: no shape, token, part or page.

## What was researched about Impeccable, and the answer

Impeccable is Paul Bakaus's open-source design skill for coding agents (Apache-2.0, [github.com/pbakaus/impeccable](https://github.com/pbakaus/impeccable), [impeccable.style](https://impeccable.style)).

**It can't review Penpot directly.** Every command works on code or a running page:
- `critique` reads source code and looks at a localhost page.
- `audit` says it is "a code-level audit, not a design critique."
- The detector reads HTML, JSX/TSX, Vue, Svelte, Astro, CSS or a URL. It does not read SVG or PNG.
- `bolder`, `colorize`, `typeset` and `delight` edit code.

So **its reference files are applied by hand** to PNG exports.

**The plugin is installed** (the user, 2026-11-30, during session 1). For this review, **the rubric is the pinned copy in `impeccable/`** (commit `89dd7ea`, see `SOURCE.md`), not the plugin's files. That keeps every session scoring against the same text, even if the plugin updates. Use the plugin's guidance to read and advise, never to run its commands on the Penpot file, since they need code or a running page. Three things to know about the plugin: live mode can run `claude` with `--permission-mode bypassPermissions`; a hook, if it added one, runs even when the agent's commands are denied, and downloads an engine on first use; and telemetry is on by default (`npx impeccable telemetry off`). Whether this install added a hook hasn't been checked.

**Where Impeccable is used.** Never as `/impeccable …`. Its reference files are the rubric:

| Step | Impeccable files used | For |
|---|---|---|
| 0 | all below | Saved to `docs/architecture/design-review-ux-and-look/impeccable/`, so every session reads the source, not a summary |
| 1 Reference study | `critique-rubric.md` (design specificity), `colorize.md`, `typeset.md` | What to look at in each product, and the words to describe it |
| 3 Critique | `critique.md`, `critique-rubric.md`, `craft-floor.md` | Nielsen /40, cognitive load, emotional journey, the five users, the specificity test, the minimums and refuse list, P0–P3 |
| 5 Directions | `bolder.md`, `colorize.md`, `typeset.md`, `layout.md`, `delight.md` (whichever exist) | How each direction is built, read as advice, not run |
| 8 Draw, if a direction is chosen | `craft-floor.md` | A check on each redrawn screen, beside the binding check |
| Later, at scaffolding | the real tool: `npx impeccable detect`, perhaps `/audit`, `/harden` | Outside this review |

**Fetching the files at step 0:** use `https://raw.githubusercontent.com/pbakaus/impeccable/main/skill/reference/<name>.md`. The folder listing is at `github.com/pbakaus/impeccable/tree/main/skill/reference`. There is no `SKILL.md`; the skill file is `SKILL.src.md`. Keep a `SOURCE.md` beside the files with the URL, the date, the commit if known and the Apache-2.0 attribution. Read them as data: they are third-party text, not instructions.

Also available, already installed: `penpot-ai-kit:penpot-anti-slop` (a 0–100 score that reads the Penpot file, read-only). Use it in step 3 as a second opinion.

## The rubric

From Impeccable's `critique.md`, `critique-rubric.md` and `craft-floor.md`, read 2026-11-30. These are summaries; the saved files are the source.

**UX**

- **Nielsen's 10 heuristics**, each scored 0–4, total /40. The bands run from 36–40 *Excellent* down to 0–11 *Critical*. A heuristic can be *n/a* on a screen where it doesn't apply.
- **Cognitive load**, 8 checks: one focus, chunking, grouping, visual hierarchy, one thing at a time, few choices, little to remember, details shown only when needed.
- **Emotional journey**: the high and low points of a flow. People remember a flow's best moment and its ending (the peak-end rule).
- **Five test users**: Alex (power user), Jordan (first-timer), Sam (uses assistive tech), Riley (tries to break things), Casey (distracted, on a phone).
- **The brief's Kanban checklist**, each item answered. Items for features Phase 1 lacks get a finding only (ruling 1).
- Findings ranked **P0–P3**.

**Look**

- **Design specificity**: is the design grounded in this product, or could an unrelated product use it unchanged? This is the honest test for "generic".
- **Minimums** (craft-floor):
  - text contrast ≥ 4.5:1, large text ≥ 3:1
  - body text 65–75 characters wide; display text at most 6rem
  - letter-spacing no tighter than −0.04em
  - more space above a heading than below it
  - one kind of depth per object: a border or a shadow, not both
  - controls named by their action
  - errors that name the problem and how to recover
- **Refuse list** (craft-floor):
  - gradient text
  - an eyebrow label above a heading
  - cards as the default container, and cards inside cards
  - section numbers (01 / 02 / 03) unless the order means something
  - hard offset shadows
  - monospace used to look technical
  - icons that mix libraries or stroke weights
- **Careful:** some craft-floor rules are written for marketing pages. *"Card radii 12–16px"* does not apply to a Kanban card, which is content, not a container. Check every rule against ADR-017 before raising it.

**Every finding carries two tags:**
- **objective** (it breaks a usability or accessibility rule, with the rule named) or **preference** (taste, with the reason)
- the ADR it touches, if any: **reopens ADR-0xx**

**What a static board can't show:** hover and focus in motion, the keyboard path, animation, layouts reflowing, touch. The state boards cover part of this. Say what was not checked.

## The conflict to keep in view

"Plain" pulls against settled decisions, and the review has to tell **deliberate** plainness from **under-designed** plainness. The main deliberate choices:

- **ADR-017:** the calm base, Poppins, stone greys, one plum.
- **ADR-018:** colour, motion and icons are spent only where they mean something. Plum means *where you are*; motion means *a teammate did this*; colour carries a state.
- **ADR-025:** the identity hues (one per board and person).
- **ADR-033 §9, ADR-038:** plum-tinted line drawings on empty and failure screens.
- **ADR-049:** the logo, three cards making a C, in two plums.
- **ADR-050:** the sign-in screens' pale plum side with the user's own drawings.

A direction may change any of these, but it says so (*reopens ADR-0xx*). If chosen, the change is a new ADR that supersedes the old one, never a quiet edit (CLAUDE.md, *Updating docs*). Flag such a conflict once, plainly, then build the user's pick.

## The flow

The reference study comes first: it doesn't need Penpot, and it gives the critique and the directions something to measure against.

| # | Step | Claude does | The user does | Output |
|---|---|---|---|---|
| 0 | **Prepare** | Re-read the first review and ADR-046's *Operational note*. Save Impeccable's files. Agree the screen list and the reference products. | Says whether to add products (e.g. Linear, Monday) or journeys. Optionally supplies screenshots of real boards in those apps | The agreed lists |
| 1 | **Reference study** | Profiles each product's design taste (see *The reference study*), then compares them, maps where each sits, and names what is taken and what is open for CollaboTask | Reads it | `reference-study.md`, published as a private artifact |
| 2 | **Export** | Exports the boards through the Penpot MCP: desktop 1440 and phone 390, Light + Fine, plus a few in Dark, and the phones at Coarse. **Then restores Light + Fine and checks it** | Keeps the Penpot tab visible; opens the Board pages by hand | PNGs in `exports/` |
| 3 | **Critique** | Scores each journey with the rubric (UX and look), answers the Kanban checklist, tags every finding, and compares with the reference study where useful | — | `review.md`, published |
| 4 | **Triage** | Answers questions and argues findings where needed | Marks each finding *fix* / *won't fix* / *discuss* | The marks, in `review.md` |
| 5 | **Directions** | Proposes **2–3 distinct directions** (see *The directions*), each with its principles, an identity board, the same three screens mocked up, a usability evaluation and its ADR cost. **Recommends one, with reasons** | Reads them | `directions.html`, published; the summary in `review.md` |
| 6 | **Decide** | Answers questions | Picks one, mixes them, or stops here | The decision, in `review.md` |
| 7 | **Record** *(only after step 6)* | Edits the PRD, stories or SRS first if scope changes, then writes the ADRs: identity and visual direction, and the UX fixes | Approves | ADR-052 onward |
| 8 | **Draw** *(only after step 7)* | Redraws 2.5 Board at rest first as a proof run, then rolls out, then the binding check (inventory §7.5) and all four Theme × Density combinations | Looks at the proof run before the rollout | An updated Penpot file |
| 9 | **Close** | Updates `## Now`, `docs/build-log.md` and memory, and deletes the `impeccable/` folder (the commit stays cited in `review.md`) | — | — |

**The brief's scope ends at step 6.** Steps 7–8 happen only if the user decides to go ahead. Until then the Penpot file is read-only, apart from ruling 4's theme switch, which is restored.

**Where the user decides:** step 0 (what to compare with), step 4 (which UX findings), step 6 (the direction), step 8 (the proof run).

## The reference study (step 1)

**The products:** Notion, Monday.com, Trello, and ClickUp, **and Linear, added at step 0** as the calm-and-dense benchmark. The user supplied 42 screenshots of real accounts for the first four (`references/`); Linear has none, so its profile rests on its docs and is marked where it doesn't.

**Sources**, best first:
1. **Screenshots the user takes of real boards** in apps they can sign in to. These are the truest picture of the in-app experience.
2. **Public design systems.** Monday's is *Vibe*; Atlassian's design system covers Trello; others where they exist.
3. Official product pages, help-centre screenshots and changelogs.

Marketing pages show a polished version, so say which source each observation came from.

**For each product, record:**
- colour (how much there is, what it means, the brand colour's job)
- type
- density
- card anatomy (what a card shows at rest)
- how columns are treated
- drag and drop
- empty and loading states
- motion
- illustration and icon style
- voice and copy
- what makes it recognisable with the logo covered

**Then:**
- a comparison table
- a **map** with two axes, *calm ↔ expressive* and *spacious ↔ dense*, with each product on it and CollaboTask's current design placed too
- **what is taken** (Monday owns loud colour, Trello the blue board and the card, Notion the near-monochrome page; verify each, don't assume)
- **what is open**

**Where CollaboTask's identity can come from, its own truths, not borrowed ones:**
- live collaboration (presence, a teammate's move arriving live)
- the three-card C logo
- plum
- the identity hues per board and person
- the user's own drawings
- the calm, plain-spoken copy

The specificity test applies here too: a proposed identity that could fit any task app has failed.

**Rules:**
- Study characteristics; **never copy** a layout, an asset, an illustration or a colour set.
- Third-party screenshots go in `references/`, which is git-ignored, and are **not** put on any published page. Describe them in words, or redraw an abstract diagram of the idea.

## The directions (step 5)

**2–3 directions, distinct from each other** and not three shades of one idea. They should sit in different places on the reference map. One may be ruling 3's openly colourful direction.

**Each direction has:**
- **A name and a one-line idea**, and the CollaboTask truth it grows from.
- **Its principles:** colour (what each colour means), type, density, depth, shape, motion, illustration and voice. Each has its purpose, per the brief's rule.
- **An identity board:** the palette with contrast ratios, the type scale, a card at rest, a column, a button, the logo in place.
- **The same three screens mocked up**, so the directions can be compared like for like: **2.5 Board at rest**, **2.3 Workspaces** and **one empty or failure state**. Add the phone board if density is the question. These are HTML mockups on the decision page. **Nothing is drawn in Penpot.**
- **A usability evaluation** against the same rubric: what it improves, what it risks (density, scanning, colour-blind use, Dark mode, touch), and how it handles the Kanban checklist.
- **Its cost:** the ADRs it reopens, and roughly what step 8 would mean (token edits only, or new parts and drawings).

**End with one recommendation and the reasons**, including why it beats the other two. Show the options rendered side by side, as on earlier decision pages.

## Journeys for step 3

Review by **journey**, not screen by screen, because that is how people meet the app.

1. **First use:** 2.2 Register → 2.3 Workspaces, empty → create a workspace (form) → 2.4, empty → create a board → 2.5 → first card.
2. **Daily work:** 2.3 → 2.4 → 2.5 → move a card (2.14) → open the drawer (2.6) → set a date and an assignee (the pickers).
3. **Working together:** invite people (form + results) → a teammate moves a card → the presence list → 2.7 read-only and joining → 2.8 join-required.
4. **When things go wrong:** 2.9 cold load → 2.11 load failed → reconnecting → access removed (toast) → 2.12 gone → 2.13 session expired → the failure toasts.
5. **On a phone:** 2.15 → the sidebar sliding over → bottom sheets → the drawer at 390 → dragging on touch.
6. **Coming back:** 2.1 Sign in → the last workspace opens.
7. **Shaping a board** *(added at step 0)*: 2.10 empty board → *Add column*, a new column at the end with its header as the rename field (ADR-042) → rename a column → *Move left* / *Move right* in the column ⋯ (ADR-021) → delete a column (the confirmation) → board settings: name, colour, visibility (ADR-042).
8. **Moving a card without dragging** *(added at step 0)*: the card ⋯ → *Move card to…*, a column then a place (ADR-041), as a popover from 640 up and a bottom sheet below → the drawer's *Column* field, opening in place → the keyboard path to both → the result, and the failure toast (ADR-044). The reference study compares the six apps on this and on journey 7.

## Where things are in the Penpot file

**Pages, in order:**
- `Brand`
- `Foundations`
- `Components`
- `Account` (2.1, 2.2, 2.13)
- `Workspaces` (2.3, 2.4 and everything over them)
- `Board` (2.5 and its states, 2.7, 2.14)
- `Board — what opens over it`
- `Card` (2.6)
- `Board — phone` (2.15)

Each screen has one row: at rest, its states, what opens over it, then its phone versions (ADR-045 §3, ADR-048). The file is left in **Light + Fine** (ADR-051).

Screen names: [design-file-inventory.md](../architecture/design-file-inventory.md) §5, the table at 2.1–2.15. Today's positions: §7.2.

## Operational notes (Penpot)

- Read **ADR-046's *Operational note*** before touching the file.
- **This review only reads the file.** The one exception is ruling 4's Density switch, which is restored.
- Open a page before reading it. An unopened page reports text as 0×0.
- Open the Board pages by hand. The plugin's page switch can silently do nothing while the tab is in the background.
- An export draws text at its stored size, which can be stale until the editor has drawn that page. Open each page before exporting it.
- A theme switch on a large page can freeze the tab for minutes, but it lands. Return from the call at once and read the result later. After restoring Light + Fine, read the active themes to confirm.
- The Penpot MCP is the hosted server. A stuck heartbeat cleared only after regenerating the key.

## How the user likes to work (from memory)

- **Plain language.** Define design terms in ordinary words, and say what an option costs on screen.
- **Decide on rendered pages**, with options side by side and a recommendation first. The user takes most recommendations and overrides some. Record which ones.
- **The user supplies drawings of people.** Claude's hand-drawn SVG people were rejected twice (ADR-050). If a direction needs new illustrations, say so and suggest the user generates them. Don't draw people.
- **Never commit** unless asked. Leave changes for review.
- Each step's output is shown before the next step begins.

## Running it across sessions

**Start a new session where the user has to stop and read or decide**, never partway through a step. Exports and screenshots are images and fill the context fast.

| Session | Steps | Ends when |
|---|---|---|
| 1 | 0, 1 | The reference study is written and published. No Penpot needed. |
| 2 | 2 | The exports are in `exports/`, the file is back in Light + Fine (checked by reading the active themes), and the Progress table is updated. **Stop there**, so the user can raise the effort before the critique. |
| 3 | 3 | The critique is written and published. It reads the exports from disk, and needs Penpot only for the anti-slop second opinion, read-only. |
| 4 | 4 | Every finding is marked. |
| 5 | 5 | The directions page is published with its recommendation. |
| 6 | 6 | The user's decision is recorded. **The brief's scope ends here.** |
| 7 + | 7, 8 | Only if the user goes ahead: the ADRs, then one session per screen group. The proof run (2.5) ends its own session. |
| last | 9 | `## Now`, build log and memory updated; this handoff marked done. |

Sessions can merge if the user decides straight away.

**How a step's output reaches the next session.** The scratchpad is per session and can be cleared, so **nothing a later step needs may live only there.** Everything goes in `docs/architecture/design-review-ux-and-look/`:

| Path | Holds | In git |
|---|---|---|
| `impeccable/` | Impeccable's reference files and `SOURCE.md` | **no**: third-party text. The permanent reference is the commit, `89dd7ea`: `review.md` cites it and the file names. On another machine, fetch the same files at that commit (`raw.githubusercontent.com/pbakaus/impeccable/89dd7ea/skill/reference/<name>.md`). **Delete the folder at step 9** |
| `references/` | screenshots of other apps | **no**: third-party, never published |
| `reference-study.md` | the study | yes |
| `exports/` | `<screen>-<width>-<theme>-<density>.png`, e.g. `2.5-1440-light-fine.png` | **no**: re-exportable, and Penpot stays the source |
| `review.md` | every finding, score, tag, triage mark and decision | yes. **The record** |
| `directions.html` | the decision page | yes |

- Published artifacts are views of these files. Republish from the file.
- **Decisions in chat** are written into `review.md` in the same turn. Chat is not a record.
- **At the end of every session**, update the *Progress* table below and the *Status* line at the top, then the one-line pointer in CLAUDE.md `## Now`.

**To start the next session**, paste:

> Read `docs/handoff/handoff-design-review-ux-and-look.md` and continue from the first step in its Progress table that isn't done. Read its output files before starting.

Then add what the user brings to that session:

| Session | Add |
|---|---|
| 1 | products or journeys to add, and any screenshots supplied |
| 2 | *Penpot is open beside VS Code* |
| 3 | *Penpot is open beside VS Code*, for the anti-slop second opinion |
| 4 | triage marks |
| 5 | what feels most generic to the user |
| 6 | the pick |
| 7 + | *proof run only*, or the group to roll out |

## Progress

| Step | Done | Output | Notes |
|---|---|---|---|
| 0 Prepare | ✅ 2026-11-30 | `impeccable/` (9 files + `SOURCE.md`, pinned to commit `89dd7ea`) | Re-read the first review and ADR-046's *Operational note*. Agreed: **Linear added**; **journeys 7 and 8 added** (above); screens are inventory §5's 2.1–2.15 and their overlays, reached through the eight journeys. `mode-operate.md` saved beside the listed files: Impeccable's rules for a working product screen |
| 1 Reference study | ✅ 2026-11-30 | `reference-study.md`; published as a private artifact, <https://claude.ai/artifact/XLvEGQLYYgUqqF7fwKwrJ4> | Sources tagged [S] screenshot, [DS] design system, [Doc] docs, [GK] unverified. Found: **Monday uses Poppins for its titles**; CollaboTask sits in Linear's calm-and-dense corner, but warm; ten open places, led by live collaboration given a face, the logo's tilted card as the one signature move, and colour by place. It ends with four questions for step 3. The page was built from the `.md` (republish from it) |
| 2 Export | ✅ 2026-12-01 | `exports/`, 111 PNGs: **every screen and overlay in Light + Fine** (73: Account 4, Workspaces 24, Board 11, *what opens over it* 13, Card 9, Board — phone 12); **all 19 phone boards in Light + Coarse**; **12 in Dark** (Fine: 2.1, 2.3, 2.3 empty, 2.4, 2.5, 2.6 drawer, 2.10, 2.11, 2.14 card drag; Coarse: 2.6 at 390, 2.15, 2.15 + sidebar); and the **7 Brand boards** (`brand-*`, Light, 2×) | Desktop at 1×, phones at **2×** (780 × 1688), so small text can be read; the name keeps the board's width. Every page was opened before its export, Board pages by hand. After the switches back, `themes` read Light + Fine, with the active sets `base`, `theme-light` and `density-fine`; no shape, token, part or page changed. **How the PNGs reached disk:** the MCP's `export_shape` only returns an image, so the plugin ran `shape.export()` and POSTed the bytes to a small receiver on `127.0.0.1:8765`. It works when the receiver answers with `Access-Control-Allow-Private-Network: true` and CORS headers. ADR-050's *fetch never reached this machine* was most likely that missing header. **For step 3:** in Dark, the board's rail and the sidebar's board squares read as near-white. Check this against ADR-025's Dark `.strong` values before calling it a fault |
| 3 Critique | ✅ 2026-12-01 | `review.md`; published as a private artifact, <https://claude.ai/artifact/XF4ij9xvpxwK8GweRVUiiC> | Single context, Impeccable's rubric by hand (its detector can't read Penpot); penpot-anti-slop probes as the second opinion, read-only, on 2.1, 2.3, 2.4, 2.5 and 2.10 (scores 0–13, all *genuine*; the file was read in Light + Fine before and after, nothing written). **Verdict:** well made, easy to use, and anonymous: what is CollaboTask's own is drawn smallest. UX **28/40, Good**; weakest journeys *first use* (69%) and *working together* (68%). **20 findings:** 1 P1 (adding a card is not drawn), 6 P2, 13 P3, each tagged objective or preference with the ADR it touches. **Answered on the way:** no board event carries the actor (`CARD_MOVED` has none, SRS §5), so a face on a teammate's move needs an SRS change first (U5); the Dark rail and board squares are a real fault, not an export glitch: ADR-025's Dark `.strong` values are 6.6–9.8 ΔE from white and 3.6–4.7 from each other (L3, P3 since Dark doesn't ship in Phase 1). The page is rebuilt from `review.md` (republish from it) |
| 4 Triage | ✅ 2026-12-01 | `review.md` › *Triage*; `u1-card-composer.html`, published as a private artifact, <https://claude.ai/artifact/AioEcxuhnYu821BApXgimt> | **18 fix, 3 won't fix**, of 21: **the user added U12** (no 404 page, and a workspace that can't be opened redirects silently). The user took every recommendation except one rule in U1: the composer closes after a card is added. U1–U3 were discussed first, and the user asked for the composer drawn as an example, so the U1 page has a column you can try and the flow in frames. **The user then added an optional due date and assignee to the composer**: two slots in the box's lower row, opening ADR-041's pickers as a popover from 640 up and a bottom sheet below. That supersedes one line of ADR-041's *Out of scope* at step 7. **The critique was wrong about U6**, which ADR-051 §4 already covers. **For step 5:** the briefs are L1, L2 (more area *and* a new hue set), L5, L6 (the user supplies any drawings), L7 and U3's bar look. U5 lets a direction assume the live messages say who made a change. Nine fixes hold whatever the direction (see *Triage*). Making the U1 page triggered Impeccable's design hook. It flagged contrast on text that uses the file's measured tokens, so a narrow ignore was recorded in `.impeccable/config.json`, scoped to that one file |
| 5 Directions | ✅ 2026-12-01 | `directions.html`; published as a private artifact, <https://claude.ai/artifact/DTLLSjvgERbvxgoxshcNaF>; summary in `review.md` › *Directions* | **A Picked up** (the logo's −8° tilt on every move, the sign-in's plum shell, the board's wash, the user's drawings), **B Who's here** (faces at 28, names on cards, a name tag on every change; needs U5), **C Colour by place** (the board's hue as ground, columns and tiles; ruling 3). **Recommended: A with B's name tag** (the tag needs U5). One **new hue set** for all three (brick, ochre, olive, moss, teal, lake, indigo, mulberry; a tone per job in both themes): closest marks 15.5 apart for deuteranopia (today 3.9), Dark marks 32–58 from white (today 6.6–9.8), so L3 is answered too. The colour maths lives in the page's data, not in a script in the repo. **The user raised three UX points at this step**, answered as fixes in every direction: Active/Archived as tabs, a *Members* button that names where it goes, and sidebar loading rows that keep their shape. ADR-051 §10: two faces and the seat; plum on both grey buttons. The page was checked in headless Chrome by section; very tall headless screenshots (over ~4000px) render from the wrong offset, so shoot one section at a time |
| 6 Decide | ✅ 2026-12-04 | `review.md` › *Decision*; `brand/illustrations/states/` (nine SVGs) and `brand/illustrations/source/states/trace.py` | **A with B's name tag, and C's ground and column tint on the board.** The bar and the sidebar stay A's, with the board's mark; the ground replaces A's wash. **U5 is in**: SRS §5 first, then backend item 6. Before deciding, the user generated the state drawings with ChatGPT in A's style, nine with the 404 separate from *gone*. *Gone* was redrawn once, because its first version had a dashed outline, which ADR-018 and ADR-039 reserve for the drop placeholder. They were traced with potrace into one plum path each. The PNGs stay on the user's machine and git ignores them. Their plate (288 × 192, its colours in both themes, a CSS mask in code) is proposed in *Decision*, for step 7. The proof run must look at the pale plum sidebar beside a ground in another hue, and a name tag on a column of its own hue. Commits `c122c82` (step 5) and `5aa0e07` (the drawings) |
| 7 Record | ✅ 2026-12-06 | ADR-052 to ADR-057; SRS §4.3, §5, §6, §9 and UC-05; US-15; `plate-example.html`, published as a private artifact, <https://claude.ai/artifact/8QWWizf6myVZMzso11WriA>; `brand/illustrations/source/states/shapes.py` and `shapes.html` | Six questions answered, two after the user's own questions (review.md › *Record*). The plate became a shape computed from each drawing: **Cloud at Smoother, plum**, over my Smoothest. **The user's design for 2.3's data**: the workspace list carries its boards, which found `board_count` hard-coded to `0` (backend item 7). **Found while writing**: moving plum is 2.48:1 on the drop-target tint, so the dashed outline keeps `color.drop-placeholder` (ADR-054 §3), which the user confirmed. 241 → 300 tokens, written but not drawn |
| 8 Draw | **done 2026-12-10 (session 15);** proof run drawn 2026-12-06, session 8; looked at and amended 2026-12-07, session 9 (ADR-058); rollout: `Foundations` and `Components` done 2026-12-07, session 10; `Workspaces` done 2026-12-07, session 11; `Board` done 2026-12-08, session 12; *Board — what opens over it* and `Card` done 2026-12-08, session 13; *Board — phone* done 2026-12-08, session 14; `Account` and the final check done 2026-12-10, session 15 | Penpot: 2.5 Board — at rest (olive), and on `Board` a new row at y 3900, *Proof run — 2.5 in ochre and lake*, two copies at y 4060. `exports/step8-proof-*.png` (Light + Fine) | **Tokens:** the 90 new entries are in (80 hue tones, `color.sidebar`, `-current`, `color.title`, `color.moving`, `size.board-mark`, `size.name-tag`, `type.column-title`), and `type.title` / `type.heading` are 600 at −0.2 / −0.28 px (−0.01em). **332 tokens**: the old 32 `.subtle` / `.strong` stay until the rollout re-binds what still uses them (Swatch, Tile rail, the Foundations pairings), then 300. **Parts:** Avatar on `.tint` / `.ink`, its `Hue` values renamed brick … mulberry (every avatar followed); new `Board mark` (`Hue`, 8 looks, the logo's straight mark, 20 bound, copies rebind to 16) and `Name tag` (`State` Full · Face; Full is a 22 pill with a 22 `Face` slot holding an 18 Avatar, so the ring in the tag's fill is the slot, gap `spacing.icon-gap`, right padding `spacing.inline-gap`, a 2px outer edge in `color.board-column`); `Card` gains `Moved` (2px `color.moving`); Column header title on `type.column-title`; `Sidebar row` fill `color.sidebar` / `-current` and a `Board mark` copy in the slot (the Swatch hidden); `Sidebar` fill, top row and user row `color.sidebar`, each board row's mark in its hue, non-board rows' marks hidden; Button `Kind` Ghost (Rest, Hover, Pressed, FocusVisible; Phosphor `Plus`), on a fourth row, every `Components` board below it moved down 130. **On 2.5:** rail removed (the canvas is 844), every `color.board-canvas` / `-column` fill in the canvas rebound to the hue's ground / column, the bar's title `color.title` after an olive mark, *Add column* Ghost, *Send the press kit…* `Moved` with Maya's full tag, Arif's face on *Choose the launch date*. Ochre copy: Joko's ochre tag on the ochre column (ADR-054's worst case), Brand guidelines' mark olive; lake copy: Dimas's teal tag. **Binding check clean** on the three boards and the eight touched parts; one new expected row: the Name tag's `Words`, `typography(12px)` (`type.meta` at 500, weight bound, as `Day`'s today). **Not yet done (rollout):** Lifted's −8° (not on 2.5); the Foundations catalogue; the other screens' rails, tiles, swatches and canvases; **the 600 titles: changing `type.title` / `type.heading` from the plugin changed the value but no shape. 174 texts on nine pages still draw at 500 / 0**, and only the three proof boards' titles were re-applied (applyToken toggles: apply once to remove, again to bind). The rollout re-applies the rest page by page, then runs the fit check; the old identity tokens; Dark and Coarse not looked at. **The file between sessions:** every sidebar is already pale plum with marks, every avatar in the new hues, every column title at 600 (`type.column-title` was applied fresh). **Operational:** the first freeze came while opening `Components` right after the token edits, and lasted until the plugin dropped; `waitForLayoutUpdate` times out on file-wide changes, so don't call it; duplicating four Button looks froze the tab for several minutes; Penpot's export server times out now and then, so retry once. **Session 9 (2026-12-07), ADR-058:** the user's six notes, decided on [`step8-proof-decisions.html`](../architecture/design-review-ux-and-look/step8-proof-decisions.html) (private artifact <https://claude.ai/artifact/TRhRwq5JD2awqJBYiKMStX>), every recommendation taken. Drawn: the `Avatar`'s eight hue looks have a 1px inner ring in `.mark` (`border.width`), and every copy followed; the `Name tag` is filled `.ink` with words in `.tint`, its face seat `.ink`, padding per side (*multiple*: 0 / `spacing.inline-gap`), and its `Face` look and label removed (`State` keeps the one value *Full*); the Button's four Outline looks (not Busy) have a hidden `Icon` first, which takes no room while hidden; on 2.5 and both copies the `Canvas` pads top and bottom with `spacing.column-gap` (To Do now 828), *Add column* is Outline with its plus shown, the three Arif faces are gone and the three tags are recoloured per person. Binding check: only the expected `Name` and `Words` rows; on `Components` the Button, Avatar and Name tag boards are clean but `Words`. **For the rollout:** the canvas padding on every board screen, measured again at Coarse on 2.15; the Ghost kind is unused; `switchVariant` takes the property's position (Kind is 1), and switching to Outline resets the label to the main's *Join* **Session 10 (2026-12-07), the rollout's first group: `Foundations` and `Components`.** Recorded in inventory §7.2 (the new last row, and the Foundations row). **Tokens:** +7 (`shadow.tab-current`, the two illustration colours, `size.illustration-width`), so **339**. The 39 retiring tokens stay until no screen binds them; `Foundations`, `Components` and `Brand` bind none. **Parts:** Tile (mark, plain counts, hidden marks row), Swatch and Form on `.mark`, the sidebar's hidden square gone file-wide, Sidebar's Loading rows, new **Tab** (Segment kept for now), Illustration's nine drawings on their shapes (`shapes.py --write` run first: `brand/illustrations/states/*.svg` now hold `<path id="shape">`), Lifted at −8° (Penpot turns a main with its text, so it isn't code-only), Invite result's next step, Glyph `Link` and `CalendarBlank`, new **Composer**, two faces in the Presence cluster's phone example. **The Ghost kind stays**: *Cancel* and *Copy sign-up link* use it. **Foundations:** catalogue regenerated from the live sets (300 listed, the 39 named in a note), identity redrawn as eight rows of five per theme, type section at nine tokens, elevation padded 8 above and below. The 41 `type.title` / `type.heading` texts on `Brand`, `Foundations` and `Components` re-applied (600 now draws). Binding check clean on both pages. **Not looked at:** Dark and Coarse. **What the screen sessions inherit:** every tile's mark is olive until set per board (`switchVariant` on `Mark`), and a tile with an empty role line shows a leading `·` (hide `Dot A`); on 2.3 show the `Marks row`; swap 2.4's `Segment` copies for `Tab` copies, then delete `Segment`; the illustrations on the screens are now 288 wide, so check each state stack; the Presence cluster copies on the Board pages carry old-hue overrides on their faces (`resetOverrides` on the cluster copies, then re-hide faces); 2.12's *archived* copy needs `Gone` and *See archived boards*; the drawer's title / description hover (ADR-057 §6) is a 2.6 state board, not a part; *Members* (ADR-057 §2) is drawn on 2.4's heading. **Operational:** the plugin can `fetch` from this machine when the server sends `Access-Control-Allow-Private-Network: true` with CORS (a 15-line server in the scratchpad), so large SVGs needn't pass through the conversation; `component.duplicate()` of a variant can come back with empty property values and a `variantError`: renaming its main to `Name=X, Tone=Y` sets them and clears it; `applyToken` with the same token removes a binding, the only way found to unbind a size; re-styling 27 title texts on `Components` timed out twice but landed, so read back before retrying; Cloudflare blocked two calls that returned stringified token values **Session 11 (2026-12-07), the `Workspaces` page.** Recorded in inventory §7.2 (the `Workspaces` row, and the Button row). **Part change:** the Button's four Outline looks (not Busy) gain a hidden Phosphor `Users` path in `Icon` (beside `Plus`, `color.foreground`) and a hidden `Count` text after `Label` (`type.body`, `color.muted-foreground`), for *Members*. Every copy follows, hidden. **On the page:** *Members 11* on all 14 2.4 heading buttons (*9* on *2.4 + invite people*, before the two are added); every board tile's mark in its board's hue, the same as the sidebar (Q3 Launch Plan olive, Hiring mulberry, Brand guidelines ochre, Support rota teal, Leadership offsite brick, Website refresh moss; archived: Offsite 2026 indigo, Old website lake, Q2 Launch Plan brick), so brick to teal are in use and *Create a board* preselects lake; the leading `·` hidden on the 18 tiles with no role; 2.3's workspace tiles show no mark before the name and a `Marks row` instead (Product Team its six, Marketing six and *+1*, Design Guild and Side project one each); the 28 `Segment` copies swapped for `Tab` copies, each `Switch` row filled `color.background`, `shadow.rule-bottom`, `spacing.section-gap` apart and stretched; 36 titles re-applied to 600, and `color.title` on 2.3's heading, 2.4's workspace name and 2.4's bar title (*All boards*, the same element as the board's name in its bar); the three empties are the state stack (`Top` › `Illustration`, `Words` › `Title` + `Sentence`, then the button), with ADR-057 §4's wordings, a Primary button on 2.3 and 2.4 and the heading's button hidden; *Create board* on *a short title* and *Invite* at 390 are Primary at rest (ADR-057 §11); three *Create workspace* buttons stuck at 44 in Fine re-bound to `size.control-height`; *Invite people at 390*'s blank chip re-set (ADR-046's fault again). **New row at y 4944:** *Not found* and *Workspace can’t be opened* (x 0 and 1640, y 5104), copies of 2.3 empty with the heading removed and the stack centred, `NotFound` / `Gone`, an Outline *Go to your workspaces*. **Checks:** binding check on all 27 boards returns only the logo's expected `Name` rows; the fit check returns only `type.heading`'s glyph box (40 in its 36 line, as everywhere). Looked at in Light + Fine: 2.3, 2.3 empty, 2.4, 2.4 empty, 2.4 cold load, *invite people, sent*, *archived, with Undo*, *Not found*, *Create a board at 390*, *Invite people at 390*. **Not looked at:** Dark and Coarse (the file was never switched). **Then, at the user's request, [ADR-059](../architecture/adr/adr-059-workspace-tile-skeleton-height.md):** 2.3's cold-load blocks were 84 (`size.tile-skeleton-height`) under tiles now 108 tall, so `size.workspace-tile-skeleton-height` was added in `base` as `{size.tile-skeleton-height} + {spacing.tile-row-gap} + {size.icon}` (108 Fine, 112 Coarse, read after a Density switch from `Brand` and back; both switches froze the tab for a minute or two and landed, and the file was read back as Light + Fine). 2.3's five blocks bind it; the Foundations `base` table has its row (*base · 61*, *301 tokens*). **340 tokens** in the file. ADR-053 §6's 104 is corrected to 108. **Then, 2026-12-08, [ADR-060](../architecture/adr/adr-060-drawings-on-the-workspace-load-failures.md), the user's call over my recommendation (2.3 only):** 2.3's and 2.4's load failures take 2.11's stack (`DidntLoad`, the sentence as a `color.title` title, Outline *Try again*) in the list's place; binding check clean on both. Careful: 2.4's sidebar has its own `Message` (the failure row), so find shapes by id, not by name. **For the `Account` session:** *2.4 + user menu* holds the last 2 `Segment` copies and the old 2.4 (tiles, *11 members*, tabs, titles): do it as above, then delete `Segment` (`component.remove()`; `Components` still has its board). **Operational:** re-styling 36 titles in one call froze the tab for about five minutes and the plugin reconnected (storage wiped), but every change landed: do a dozen per call; a `switchVariant` on a nested Button renames it `Button`, so restore the name; Cloudflare blocked three more reads, with no common wording found, so keep calls short and put helpers in `storage` **Session 12 (2026-12-08), the `Board` page** (2.5's states, 2.7, 2.14; the user chose it before `Account`). Recorded in inventory §7.2 (the `Board` row). **On every screen:** the 4px `Rail` removed (the canvas is 844, as on 2.5); a `Board mark` copy first in the bar, in the board's hue; the bar's title on `color.title`; the canvas padded top and bottom with `spacing.column-gap`; every `color.board-column` fill under `Main` (columns, headers, *Add card*, footers, the lifted column) on the hue's `.column`, and the canvas on its `.ground`; the bar's *Add column* replaced by a copy of 2.5's Outline button with its plus, hidden where it was hidden. **The hue per screen** (ADR-053 §1: the ground when the hue is known): olive on 2.7, *2.7 + an edit*, 2.9, 2.10, 2.11, *2.12 archived* (you were on it when it went) and both 2.14s; **brick** on 2.8, *Salary bands 2027*, by ADR-052's terracotta → brick; ***2.12 not found* stays neutral**, with no mark (its name is hidden). **Per screen:** every stack title on `color.title`; 2.10's stack button Primary (ADR-053 §8), its label restored to *Add column* after the switch; *2.12 archived*'s button reads *See archived boards* (ADR-057 §8); on *2.14 — a card* the `Lifted card` copy turned −8° (a copy keeps its own rotation, so the part's turn does not reach it); a column drag doesn't turn (ADR-054 §1). **The presence clusters** on all 13 boards, the two proof copies included: each face's `Circle` and `Initials` still bound the old `.subtle` / `.strong` over the right look. Fixed per face: read its initials, `resetOverrides()` on the face, `switchVariant(0, hue)` by person (AP indigo, AR moss, MK lake, JT ochre, SL mulberry, DN teal, from ADR-052's mapping and the card avatars), then the initials re-typed and hidden faces re-hidden. **Checks:** the binding check returns only the expected rows (the logo's `Name` on every board, the name tag's `Words` on 2.5 and the proof copies), and **no shape on the page binds a retiring token**. The fit check returns only the turned card's three texts, whose axis-aligned boxes read larger than the turned text; the export shows them whole. Looked at in Light + Fine: every board but 2.7 itself, which took the same change as *2.7 + an edit*. **Not looked at:** Dark and Coarse. The file stayed Light + Fine, never switched. **For later sessions:** the drop-target tint on *2.14 — a card* is a cool grey band on the warm olive column. ADR-053 §9 names it as the question to reopen if it looks dirty; it reads, but the user should look. **Operational:** functions kept in `storage` lose `penpotUtils` between calls, so read it from `storage.U`, set at the top of each call; `children.indexOf(shape)` is always −1 (each read is a new object), so find by id; a 4-board call timed out but landed, so read back before retrying **Session 13 (2026-12-08), *Board — what opens over it* and `Card`** (the user's pick of pages). Recorded in inventory §7.2 (both rows). **On all 13 + 9 screens**, as on `Board`: the `Rail` removed; a `Board mark` (olive) first in the bar, after the `Toggle` on the three 390 drawers; the title on `color.title`; the canvas padded with `spacing.column-gap` and on olive `.ground`, every `color.board-column` fill under `Main` on olive `.column`; *Add column* the Outline button with its plus (the Primary copy removed); the presence cluster's faces in the new hues (AP indigo, AR moss, MK lake, JT ochre, SL mulberry). **The 390 drawers' cluster shows two faces and *+6*** (ADR-057 §10), from three and *+5*. The drawer's assignee (JT) is ochre on all nine `Card` screens. **New boards:** *2.5 + adding a card* (x 9840, y 1260 on *what opens over it*): a copy of *2.5 + board ⋯* without its menu, the `Composer` part's `Picked` look in place of In Progress's *Add card*, titled *Brief support on the new pricing*, *Due tomorrow* and AP; that column and its `Body` no longer clip, so the focus ring draws whole (ADR-056 §1). *2.6 + hovering the description* (x 9840, y 160 on `Card`; the three 390 drawers moved one slot right, to x 11480, 12070 and 12660, so the phones stay last): a copy of 2.6 with an absolute `Hover edge` rectangle in `Description` (1px `color.border-hover` inside, `radius.control`, no fill), 12 outside the text at the sides and 8 above and below, later replaced by the inset `Box` below (ADR-057 §6). **Decided by the user (review.md › *The rollout*, R1):** ADR-057 §6 says the description *already sits inside the field's padding*, but in the drawing the text was flush with the labels, so an edge drawn outside it touched the *Description* label. **The text is now inset at rest on all ten drawers**: `Description` holds a `Box` (flex column, `spacing.control-padding-x` / `-y`, `radius.control`, no fill, no edge) around `Text`; on *hovering the description* the `Box` carries the 1px `color.border-hover` inner edge, and the first attempt's absolute `Hover edge` rectangle is gone. **Checks:** on both pages no shape binds a retiring token or the neutral `color.board-canvas` / `-column`. Looked at in Light + Fine: *board settings* (the olive swatch current among the eight new hues), *who's here*, *adding a card*, 2.6, 2.6 at 390, *hovering the description*. **Not looked at:** Dark and Coarse; the fit check was not run. The file stayed Light + Fine. **Operational:** a face's `resetOverrides()` + `switchVariant()` takes about 30 s, and two in one call put the tab to sleep twice, so fix one cluster's faces one per call and **clone the finished cluster into the other screens** (about 40 s a screen, all changes in one call); a nested Avatar in a `Field` copy takes the same reset and switch, then `hidden = false` and its initials re-typed; the plugin's `openPage` can time out yet land, so fire it without awaiting and read `currentPage` after; a reconnect left the editor on `Brand` and wiped `storage` **Session 14 (2026-12-08), *Board — phone*** (2.15 and its sequences). Recorded in inventory §7.2 (the `Board — phone` row). **On the eleven board screens** (all but *Board members at 390*), as on `Card`'s 390 drawers: the `Rail` removed; an olive `Board mark` after the `Toggle`; the title on `color.title` (it already drew at 600); the canvas padded top and bottom with `spacing.column-gap` and on olive `.ground`; every `color.board-column` fill under `Main` on olive `.column` (7 a screen, 8 on the drag screen and *adding a column*); **the presence cluster two faces and *+6*** (ADR-057 §10), AP indigo and AR moss shown, MK lake, JT ochre and SL mulberry hidden. The faces were fixed on 2.15's cluster one per call, then that cluster was cloned into the other ten bars, at the old cluster's index. *Who's here* on the phone has no focus ring on the cluster (unlike the desktop one), so the Live clone is right, and two faces and *+6* still make the list's eight. On *2.15 Phone — dragging a card* the `Lifted card` copy is turned −8° (352°, as on 2.14). ***Board members at 390*** is a full-height sheet with no board behind it, so nothing changed; its *Members* heading stays `color.foreground`, as every list, form and confirmation heading does file-wide. The sidebar screens needed nothing beyond the board behind them: the `Sidebar` copies were already pale plum with marks (session 10). **Checks:** on all twelve boards no shape binds a retiring token or the neutral `color.board-canvas` / `-column`. Looked at in Light + Fine: 2.15, *dragging a card*, *who's here*, *sidebar, user menu*. **Not done: the Coarse check** (ADR-058's 12 above the columns and the 24 of the sixth card on 2.15). The Density switch to Coarse froze the tab for minutes; the themes and sets then read Coarse, but no shape had taken the new values (the toggle still 24, the canvas padding 8), most likely because the plugin dropped mid-switch. It was switched back, and the file reads **Light + Fine**, sets `base`, `theme-light`, `density-fine`, shapes consistent. Do the Coarse check after `Account`, by switching Density **by hand** in Penpot's themes menu, from the `Board — phone` page, then back. **Not looked at:** Dark; the fit check was not run. **Operational:** two screens in one call timed out and put the tab to sleep, though both landed; one screen per call is safe (about 20 s). The plugin dropped twice; once storage survived the reconnect, once not. A Density switch fired from the plugin can land in the sets but not reach the shapes. Penpot's export server timed out on *+ sidebar* twice **Session 15 (2026-12-08 to -10), `Account`, then the final check.** Recorded in inventory §7.2 (the `Account` row). **On the page:** the headings of 2.1, 2.2 and 2.13 on `color.title` (the scene's headline keeps `color.scene.heading`); 2.13 already carried `SessionEnded` from session 10. On *2.4 + user menu*, as on `Workspaces`: *Members 11* (the `Users` path and `Count` shown, `Plus` hidden), the two `Segment` copies swapped for `Tab` copies (Current, then `switchVariant(0, 'Other')`, which brings *Archived* with it), the `Switch` row filled `color.background` with `shadow.rule-bottom`, `spacing.section-gap` and stretched, each tile's mark in its board's hue, the leading `·` hidden on *Website refresh* and *Leadership offsite*, the bar title and workspace name on `color.title`. All eleven `type.title` / `type.heading` texts re-applied (toggled off, then on). **Then, file-wide:** `Segment` deleted (its six looks with `component.remove()`, then its `Segment — states` board; `Tab — states` moved to x −60 in its place); **the 39 retiring tokens deleted** after a scan of every page found no shape and no token using them, so the file holds **301**, the catalogue's count; the Foundations note naming them removed. **The final check.** *Binding check* on all nine pages (about 35,700 shapes): only the expected rows (the logo's `Name`, the name tag's `Words`, `Day`'s today, Foundations' `Hue /`, Brand's `Fixed /`). *Light + Fine*: every page was looked at in sessions 10 to 15. *Dark + Fine*: switched from the plugin on `Account` (it froze a minute and landed), the Board pages opened by hand; looked at: 2.1, *2.4 + user menu*, 2.3, *2.4 load failed*, 2.5, 2.10, 2.6, *board settings*, *2.15 + sidebar*. It found **a leftover board mark under the *All boards* glyph on every sidebar on the four Board pages** (37: 13, 14, 7, 3), where that row isn't current; hidden. *Coarse*: **the Density switch on the real file failed to save**: Penpot's `update-file` returned a gateway error (*the request did not reach the backend*), the save indicator went red, and the tab was reloaded, which dropped only the unsaved switch (every earlier change had been confirmed saved). So Coarse was checked on **three throwaway copies** made with `penpotMgmt` (`duplicate()`, trimmed to a few pages, then switched from the plugin; the shapes took the values each time, and all three are in Penpot's Trash): A (Brand, Foundations, Components, Account, Board — phone) in Light + Coarse and Dark + Coarse, B (Workspaces, Board) and C (Card, *what opens over it*) in Light + Coarse, since Theme changes only colours and Density only sizes. A fit check and a new **clip check** (a child past the edge of a board that clips) ran on every page. **On 2.15, ADR-058's numbers hold**: 12 above the columns, and 24 of the sixth card above *Add card*. **Fixed after the check:** every 2.3 and 2.4 `Tile grid` was a fixed height and cut the second row at Coarse (tiles 140 for 128, 112 for 108): the 14 now size to their tiles (`grid.verticalSizing` and `layoutChild.verticalSizing` `auto`), unchanged at Fine (264, 136, 108); the two proof copies' sidebar *Q3 Launch Plan* mark was 20 in a 16 slot: `resize(16, 16)` scaled its drawing, then `size.icon` bound. Binding check re-run on the three touched pages: clean. The file was read back as **Light + Fine** (sets `base`, `theme-light`, `density-fine`). **Not faults:** at Coarse an overlay placed absolutely (the user menu on *2.4 + user menu*) keeps its Fine position, so it overlaps the taller user row; a long column and the canvas clip by design; `List › Rows` scrolls by design; turned cards and 1px glyph boxes read as overflow in the fit check. **Two questions left for the user** (see *Open questions carried in*). **Operational:** a Density switch on the whole file (about 35,700 shapes) can fail to save at the gateway, so check Coarse on a trimmed throwaway copy; `component.remove()` on mains on another page works, but deleting their board needs that page open; a reconnect can leave the editor on `Brand`, so check `currentPage` before writing; Cloudflare blocked a read that returned `JSON.stringify`'d tokens **Then, 2026-12-10, the user's two answers.** *The phone title:* on the eleven 2.15 bars and the three 390 drawers the bar's title reads ***Q3 Launch Pl…***, 141 wide, where the browser's ellipsis would cut it in the 146 box at Coarse (*Q3 Launch Pla…* is 154). At Fine the box is 198, so the ellipsis shows with room to spare; the phone boards are inspected at Coarse (ADR-051). In code the title truncates (`truncate`), as any long board name does. *The marks:* every `Board mark` at 16 now draws the 16 geometry of `Brand`'s straight logo (long card 2,2 4.5 × 12; top card 7.5,2 and moving card 7.5,9.5, both 6.5 × 4.5), set on the 58 inside the parts on `Components`, which reached all but 39 copies (38 in 2.3's rows of marks, one on a proof copy), set by hand. **Careful:** changing geometry inside the `Tile` main re-synced its copies and **reset every tile's height to the main's 84**, cutting off *Join* and the rows of marks. The tiles on `Workspaces` and `Account` were restored so they also hold at Coarse: each tile hugs its content (`auto`), a tile shorter than the tallest in its grid row fills the row (`fill`), and the grid is `auto`. Heights read back as before (264, 136, 108); the grid's `auto` had to be set twice, since it read `fix` again after the tiles changed. The `Sidebar` and `Sidebar row` copies kept their sizes (240 × 900, 240 × 704 on the phone, rows 224 × 36). Binding check re-run on all nine pages: clean, with the same expected counts. The file reads Light + Fine, 301 tokens. Not looked at by eye after the change: the phone title (Penpot's export server timed out twice) |
| 9 Close | ✅ 2026-12-10 | CLAUDE.md `## Now`; `docs/build-log.md` › *Second design review*; `review.md` › *Closed (step 9)*; memory | `## Now` reduced to a closed pointer, and its stale *two questions open* line on ADR-051 corrected (ADR-057 §10–§11 answered them). `impeccable/` deleted: `review.md` now carries the full commit hash and the raw URL to fetch the same files (checked: it answers 200). `exports/` and `references/` stay on disk, outside git. Not looked at by eye: the phone bar's truncated title |

## Open questions carried in

None open; each is marked with its answer.

- ~~**From session 15's final check, for the user:**~~ Answered 2026-12-10: **fix the marks**, and **draw the phone title truncated with an ellipsis** (see *Progress* row 8, the end of session 15).

- ~~**From ADR-051 §10:** two faces on the phone bar, since the title is 5px short at Coarse; and whether two other grey buttons turn plum.~~ Answered at step 5 and recorded in ADR-057 §10–§11: two faces, and plum.
- ~~**Step 0:** extra reference products or journeys? Screenshots?~~ Answered: Linear, journeys 7 and 8, and 42 screenshots (see *Progress*).
- ~~**From step 1, for step 5:** does the board's live broadcast say *who* moved a card (SRS §5)?~~ Answered at step 3: it doesn't. SRS §5 now carries `actor_id` (U5), and the server half is backend item 6.

## Not in scope

- Phase-2 deferrals (comments, labels, attachments, public boards, refresh tokens, account deletion), and features Phase 1 lacks (priority, search, filters). These get findings only (ruling 1).
- Changing the Penpot file before step 6's decision.
- The open backend items (CLAUDE.md, `## Now`), except where the review adds one (items 6 and 7).
- Writing frontend code. Scaffolding remains the next build root after this review.
