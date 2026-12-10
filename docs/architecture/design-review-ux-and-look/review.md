# Second design review: the critique (step 3)

**Step 3 of the second design review** ([handoff](../../handoff/handoff-design-review-ux-and-look.md)), written 2026-12-01. It reads the 111 exports in `exports/` (taken 2026-12-01, Light + Fine, phones also at Coarse, 12 in Dark), the [reference study](reference-study.md), and the first review ([design-review-2026-11-30.md](../design-review-2026-11-30.md), [ADR-051](../adr/adr-051-design-review-outcome.md)). It does not repeat the first review's findings. Nothing in the Penpot file was changed.

**This file is the record.** Steps 4 (triage), 5 (directions) and 6 (the decision) add to it.

## How it was done

- **Method: single context, Impeccable's rubric applied by hand.** Impeccable's `critique` is built to run two separate assessments, a design review and its code detector. Its detector reads only HTML, JSX, CSS or a live URL, and this design exists only as Penpot boards and PNG exports, so it cannot run (handoff, *What was researched about Impeccable*). The rubric is the pinned copy in `impeccable/`, commit `89dd7ea` (`89dd7ea1627fa5a68fc528212293fa9e46ee8972`, [pbakaus/impeccable](https://github.com/pbakaus/impeccable), Apache-2.0): `critique.md`, `critique-rubric.md`, `craft-floor.md` and `mode-operate.md`. The folder was deleted when the review closed (step 9); fetch the same files from `https://raw.githubusercontent.com/pbakaus/impeccable/89dd7ea1627fa5a68fc528212293fa9e46ee8972/skill/reference/<name>.md`. The steps also used `colorize.md`, `typeset.md`, `bolder.md`, `layout.md` and `delight.md`.
- **In place of the detector: penpot-ai-kit's anti-slop probes**, run read-only on 2.1, 2.3, 2.4, 2.5 and 2.10. They read the shape tree for the tells an AI default leaves (see *Second opinion* below). The file was confirmed in Light + Fine before and after.
- **Journeys, not screens.** The eight journeys in the handoff, each scored on Nielsen's ten heuristics.
- **Every finding has two tags:** *objective* (it breaks a named usability or accessibility rule) or *preference* (taste, with the reason), and the ADR it would reopen, if any. Severity is P0 (blocks the task) to P3 (polish).
- **One fact was checked in the spec**, because step 1 handed it on: **no board event says who made the change.** `CARD_MOVED` carries `{ card_id, from_column_id, to_column_id, position }` and nothing else (SRS §5; ADR-017 says so too). A design that puts a face on a teammate's move needs an SRS change first.
- **What a still picture can't show**, and was not checked: hover, keyboard focus moving, the keyboard path through a board, the motion that means *a teammate did this*, layouts reflowing between widths, touch, and a screen reader. Dark was looked at on 12 boards only.

## Verdict

**The design is well made and easy to use, and it is anonymous.** Nothing in it reads as AI-generated: the anti-slop probes found no counted tell on any screen, and the second opinion agrees with the first review's scores. But the stricter test the user asked for, Impeccable's *could an unrelated product use this unchanged?*, mostly comes back **yes**. Cover the logo on 2.5 and it is a calm, competent Kanban board that could belong to any team tool.

The reason is not too little decoration. It's that **the things only CollaboTask has are drawn at the smallest size on the screen**: the board's own colour is a 4px line, the people working live are 20px initials in a row at the top right, the tilted card exists only in the logo, and a teammate's move arrives without a name. The calm is deliberate (ADR-017, ADR-018). The quietness of these particular things is not a decision any ADR made; it's what was left when every other channel was kept calm.

**On UX it scores 28/40, *Good*.** Its strengths are real and rare in the category: dates said in words, a move you can make without dragging that names the exact place, and nearly every failure drawn with its own wording. Its gaps are a few places where the design stops before the task does: **adding a card is not drawn at all** (P1), the first-use screens leave their only action in a corner, and the loudest button on the board is its rarest action.

**The single biggest opportunity** is the one the reference study pointed at: **live collaboration given a face**. It is the product's reason to exist (the PRD's scope: *"presence (who's here) plus every board change reflected to everyone in real time"*; the sign-in screen promises *"Everyone sees each change the moment it happens"*), none of the five reference apps shows it on the work itself, and today the board never pays off that promise visibly.

## Design specificity

*Impeccable asks this first: does the design feel made for this product, or could it be swapped into another one?*

| Screen | With the logo covered, could it be another product's? | What is CollaboTask's own on it |
|---|---|---|
| 2.1 Sign in, 2.2 Register | **No** | The user's own one-plum drawings and the line *Everyone sees each change the moment it happens.* The most specific screens in the file |
| 2.5 Board | **Yes**, at a glance | *Overdue · Nov 20* and *Due tomorrow* in words; a 4px olive rail; six 20px faces. All three need a close look to find |
| 2.6 Drawer | Yes | The *Column* field that moves the card in place |
| 2.4 Workspace detail | Yes | A 4px coloured edge on each tile |
| 2.3 Workspaces | **Yes, entirely** | Nothing: a heading, a button, four grey-chipped tiles in one row, most of the page empty |
| 2.8, 2.10–2.12 state screens | Yes | The wording. The drawings are stock metaphors: a padlock, a plug, an easel, a box |
| 2.15 Phone | Partly | A column-and-peek layout built for a phone's browser, which only Trello's website also has |

**So:** the identity exists in the *sign-in screens* and in the *copy*, and nowhere in between. A new user meets a characterful product at the door and a generic one inside.

**The study's four questions, answered:**
1. *Does the board's hue register?* **No.** On 2.5 it is a 1200 × 4 line under the bar and a 12px square in the sidebar. The board reads grey. The eight hues also sit close together: lightness 29–46, the closest pair (ochre and olive) ΔE 19 apart in normal vision and **3.8 apart for deuteranopia** (red-green colour blindness), which is near the limit of telling two colours apart. See L2.
2. *Is the calm deliberate or under-designed?* **Deliberate on the board's surfaces, under-designed on its people and its moments.** The near-monochrome cards, columns and canvas are ADR-018 working as written. The presence cluster, the rail and the drag have no ADR that asked them to be small; they are small because nothing asked them to be large.
3. *Is a teammate's move findable without a face?* **Only if you are looking at that card when it moves.** The motion says *something changed*; nothing says *who*, and nothing remains a second later. The broadcast carries no actor (above).
4. *With Poppins shared with Monday, what carries the type's character?* **Nothing yet.** Five sizes and three weights do the reading order well and say nothing of their own. Poppins stays for Phase 1 (ADR-051 Q4); character will have to come from somewhere else (step 5).

## Scores: Nielsen's ten heuristics

*Each heuristic is scored 0–4: 4 is genuinely excellent. Most real products land at 20–32 of 40.*

### The app as a whole

| # | Heuristic | Score | The main reason |
|---|---|---|---|
| 1 | You can see what's happening | 3 | Cold loads, failures, reconnecting, a move that didn't stick: all drawn. Missing: who changed a card, and what adding a card looks like |
| 2 | It speaks your language | 3 | *Due tomorrow*, *Couldn't move "Final pricing sign-off". Someone changed the board at the same time.* Plain throughout. *Owner* beside a workspace name, unlabelled, can read as anyone's role |
| 3 | You can back out | 3 | Cancel and Escape everywhere, *Undo* after archiving, a failed move snaps back. Deleting a card or column has a confirmation but no undo |
| 4 | Consistent | 3 | One system, cleanly applied. Two exceptions: two different empty-state layouts, and *Add column* in two weights on one screen (2.10) |
| 5 | Prevents errors | 3 | Confirmations on every delete, type the name to delete a workspace, a live password checklist, pickers instead of typed dates, only board members can be assigned |
| 6 | Shows rather than makes you remember | 3 | Columns say their counts; the move picker shows them too. The card's ⋯ and the drawer's editable title are hidden until hover. No search, so a card on a long board is found by scanning |
| 7 | Fast for experts | 2 | Only one shortcut (Ctrl / ⌘ + \\ for the sidebar). No keys for a new card, opening a card or moving one. Adding people to a board is one person per press |
| 8 | Nothing unnecessary | 3 | Very clean, light chrome, no upsell. The board's one plum button is its rarest action |
| 9 | Helps you recover from errors | 3 | Failures name the cause. The invite result *No CollaboTask account uses this address.* names the problem but not what to do next |
| 10 | Help when you need it | 2 | Inline explanations are good (the invite form, *Who can see it*). No help anywhere else, no first-run guidance beyond the empty states |
| | **Total** | **28 / 40** | **Good**: a solid base with weak spots |

### By journey

*n/a where a heuristic has nothing to act on in that journey; the maximum shrinks with it.*

| Journey | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | Total | Band |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 First use | 3 | 3 | 3 | **2** | 3 | 3 | n/a | 3 | 3 | **2** | 25 / 36 (69%) | Acceptable |
| 2 Daily work | 3 | 4 | 3 | 3 | 3 | **2** | **2** | 3 | 3 | n/a | 26 / 36 (72%) | Good |
| 3 Working together | **2** | 3 | 3 | 3 | 3 | 3 | **2** | 3 | **2** | 3 | 27 / 40 (68%) | Acceptable |
| 4 When things go wrong | 4 | 3 | 3 | 4 | n/a | 3 | n/a | 3 | 3 | n/a | 23 / 28 (82%) | Good |
| 5 On a phone | 3 | 3 | 3 | 3 | 3 | 3 | **2** | 3 | 3 | n/a | 26 / 36 (72%) | Good |
| 6 Coming back | 3 | 4 | 3 | 4 | 3 | 3 | **2** | 4 | 3 | **1** | 30 / 40 (75%) | Good |
| 7 Shaping a board | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | n/a | 27 / 36 (75%) | Good |
| 8 Moving without dragging | 3 | 4 | 3 | 4 | 3 | **2** | 3 | 4 | 3 | n/a | 29 / 36 (81%) | Good |

**The two weakest journeys are the two that matter most for a new team:** *first use* (an undrawn card composer, actions in corners, two empty screens in a row) and *working together* (a teammate's change has no name; an invite to an unknown address is a dead end). The strongest is *when things go wrong*, the result of ADR-018's 39 enumerated states.

## Cognitive load, on the board (2.5)

*Eight checks; 0–1 failures is low load.*

| Check | Result |
|---|---|
| One focus | Pass: the columns are the page |
| Chunking | Pass: columns chunk the cards |
| Grouping | Pass: the panel groups each column |
| Visual hierarchy | **Fail**: the eye goes first to the plum *Add column*, the board's rarest action (U3); a column's title is lighter than the card titles under it (L4) |
| One thing at a time | Pass |
| Few choices | Pass: the bar has four controls; the card menu three entries |
| Little to remember | Pass |
| Detail only when needed | Pass: the drawer holds the rest |

**One failure: low load.** 2.4's heading row (*11 members*, *Invite people*, *Create board*, ⋯) is at the limit of four, and passes.

## Emotional journey

*People remember a flow by its best moment and how it ends (the peak-end rule).*

- **Peak:** Register. The drawn teammates, a password checklist that ticks green as you type, and a promise: *Bring your team onto one board.* It is the warmest screen in the file.
- **The valley comes straight after.** A new account lands on 2.3 empty: a small plant pot and one grey sentence on a white 1440-wide page, with the only button in the far corner. Then 2.4 empty, the same again. **The product's most characterful screen is followed by its two least.**
- **The ending of a working session is a board that never shows its promise.** *Everyone sees each change the moment it happens* is said at the door; inside, a teammate's change is a short motion with no name. The peak-end rule says this is what people will remember: a quiet tool, not a shared one.
- **High-stakes moments are well reassured:** typing a workspace's name to delete it, *Its members will see that you joined* before joining a private board, *Nobody gets an email, so each person needs a CollaboTask account first* before inviting.

## The five test users

**Alex, the power user.** Can't add a card from the keyboard, because neither the composer nor a key for it is specified. No key to open, move or assign a card: every move is ⋯ → *Move card to…* → column → place, four presses. Adding three people to a board is three separate presses in a list. No search to jump to a card. Will find the app pleasant and slow.

**Jordan, the first-timer.** Registers happily, then meets two empty screens whose sentence says what to do (*Create one*) while the button is about 700px away in the top-right corner. On the board, the loudest thing is *Add column*, so Jordan adds a column before understanding there are already four. Can't tell the drawer's title and description are editable until hovering them.

**Sam, keyboard and screen reader.** Well served on paper: focus looks are drawn for every part (ADR-051), the move picker is the full non-drag route, dates are in words, the heading map is written. Not checkable on stills: whether a teammate's move is announced (a live region), and the tab order through 30 cards. Red flag: the card ⋯ is hidden at rest, so Sam's route to *Move card to…* depends on the card's focus revealing it; ADR-051 drew the focus look, so confirm the ⋯ shows with it.

**Riley, who tries to break things.** Invites `rina.w@example.com`, gets *No CollaboTask account uses this address.* and has nowhere to go: no link to send, no *ask them to register, then invite again*. Opens a board in two tabs, moves the same card in both: the second gets *Someone changed the board at the same time.*, which is honest and good. Deletes a column with 12 cards: asked first, but no undo afterwards.

**Casey, on a phone.** The board is built for the phone: a 318 column with the next one peeking, *Add card* stuck at the bottom where the thumb is, *Move card to…* as a bottom sheet. Red flags: the sidebar toggle and the board ⋯ (where *Add column* lives below 640) are at the top corners, the hardest reach; at Coarse the board name runs into the faces (*Plan* touches *AP*, the open question ADR-051 §10 carried). Dragging a card to another column means hitting the 48px of the next column that peeks in, so Casey will use the sheet instead, which works.

## The brief's Kanban checklist

| Item | Answer |
|---|---|
| **Board and column hierarchy** | Clear: name in the bar, columns as panels on a darker canvas, cards white. Two weak points: a column's title (400) is lighter than its cards' titles (500) (L4), and in Dark the column panel barely separates from the canvas (L9) |
| **Card structure and density** | A strength. Title (up to two lines), then one meta row: the date in words on the left, the assignee on the right. About 10 cards in a column on a 1440 × 900 laptop at Fine, 5 and a peek on a phone at Coarse. Cards with no meta are one line. Linear-class density, warmer |
| **Status and priority** | Status is the column, by design. **Priority doesn't exist in Phase 1** (ruling 1). Finding only (U8) |
| **Assignee and labels** | One assignee, as 20px initials in the person's hue, readable. **Labels are a Phase-2 deferral** (PRD §5.2). Finding only (U8) |
| **Drag-and-drop affordances** | Good. Armed and lifted looks, a dashed landing place, the target column's card area tinted, the source dimmed. Not checkable on stills: the motion. The lifted card grows 2% rather than tilting (ADR-039), which leaves the logo's tilt unused (L1) |
| **Task creation and editing** | **Creation is not drawn** (U1, P1). Editing is a drawer: fields as rows with pickers opening in place, which is good; the title and description give no sign they are editable at rest (U7) |
| **Filters, search, navigation** | Navigation is good: a sidebar with your boards, the app opening on your last workspace, the board name in the bar. **No search or filter in Phase 1** (ruling 1). Finding only (U8) |
| **Empty, loading, interaction states** | The file's best area. Skeletons inside real column panels, six empty flavours, failures with reasons, a read-only banner with *Join board*, a session that ends without losing your place. Weak spot: two empty layouts (U2) |
| **Responsive and accessibility** | Phones in scope with a real layout (ADR-019); every text pair passes 4.5:1 (first review); dates not by colour alone; a non-drag route for every drag. Weak spots: the identity hues can't be told apart for deuteranopia at sign size (L2), and collapse to near-white in Dark (L3) |

## Findings

**Mark** is filled in at step 4: *fix*, *won't fix* or *discuss*.

### UX

| ID | P | Tag | Finding | Why it matters | Fix | Touches | Mark |
|---|---|---|---|---|---|---|---|
| **U1** | **P1** | objective: coverage, H1 | **Adding a card is not drawn.** *Add card* is a row (ADR-037 §4) and ADR-041 says it "takes a title", but no board shows what it turns into: where the field opens, what Enter and Escape do, whether it stays open for the next card, what an empty title does, the 500-character limit | It is the second most frequent action on a board, and journey 1 ends on it. Without a drawing the build will improvise it | Draw the composer on 2.5 and 2.15: a title field in place of the row; Enter adds and keeps the field open; Escape or an empty Enter closes it; the new card shows as pending | extends ADR-037 §4 | **fix** |
| **U2** | P2 | objective: H4, and the action is far from its message | **The workspace empties keep their action in the corner.** 2.3 empty and 2.4 empty are a drawing and one sentence, with *Create workspace* / *Create board* top right. The board empties (2.10) got a title and a button in the stack in ADR-051 (L4); these two didn't | A new account meets both, one after the other, at the moment it most needs to be told what to do | Give both the board empties' stack: drawing, title, sentence, a Primary button | extends ADR-051's L4 fix; reopens ADR-033 §8 | **fix** |
| **U3** | P2 | objective: visual hierarchy | **The board's loudest button is its rarest action.** *Add column* is the board's one plum fill (ADR-037). Adding cards, the daily action, is a quiet grey row. On 2.10 the bar's Primary *Add column* sits beside the stack's Outline one, so the action next to the message is the weaker of the two | The eye goes to the plum button on every visit; Jordan adds a column first | Make the bar's *Add column* an Outline or a ghost button (or move it into the board ⋯, as below 640), and make the 2.10 stack's button the Primary one | reopens ADR-037 (the bar) | **fix** |
| **U4** | P2 | objective: H9 | **An invite to an unknown address is a dead end.** *No CollaboTask account uses this address.* names the problem, not the recovery. Since the product can't send email, the inviter has to tell the person themselves | Riley and every real admin hit this on day one | Add the next step: *Ask them to create an account, then invite them again.* and a *Copy sign-up link* | ADR-042 (the wording) | **fix** |
| **U5** | P2 | objective: H1 | **A teammate's change doesn't say who.** Motion means *a teammate did this* (ADR-018 §8), but nothing names them and nothing remains afterwards. `CARD_MOVED` carries no actor | Live collaboration is the product's core promise, and its only visible trace is a short motion with no name | **A scope decision first**: add `actor_id` to board events (SRS §5, then the backend). Then step 5 can show the face. Ties to the PRD's vision of a stand-up view (*what each person moved yesterday*) | reopens ADR-018 §8's "no actor field"; SRS §5 | **fix**, only if a direction needs it |
| U6 | P3 | objective: H6 | **The card ⋯ is hidden at rest on a pointer.** The column ⋯ is shown at rest (ADR-027); the card's isn't. *Move card to…* lives behind it | The non-drag move is a strength, and it is the least visible thing on a card. Common in the genre (Trello does the same) | Confirm the ⋯ appears with the card's focus look; consider showing it on the hovered and focused card only, as now, but say so in the spec | ADR-037, ADR-051 (card focus) | **won't fix**: already covered |
| U7 | P3 | objective: H6, signifiers | **The drawer's title and description look like plain text.** Pressing turns them into fields (ADR-038 §4); nothing at rest says so, and the hover look isn't drawn | Jordan doesn't know they can be edited | Draw their hover: the field's edge, as the drawer's other fields get | ADR-038 §4 | **fix** |
| U8 | P3 | finding only (ruling 1) | **No search, filter, priority or labels.** On 2.5's ~30 cards scanning works. At 100 it doesn't, and *my cards* is the view people want daily | The brief lists all four; Phase 1 has none | None now. Adding any is a PRD change first | PRD §5.2 | **won't fix** in this review |
| U9 | P3 | finding only | **No password reset.** Recorded as a Phase-2 deferral (PRD, ADR-021): forgetting a password loses the account | Journey 6 dead-ends for anyone who forgets | None now; already recorded | ADR-021 | **won't fix**: already deferred |
| U10 | P3 | objective: H7 | **No keyboard shortcuts for card work** are specified: new card, open, move, assign | Alex's speed. Linear is the model here (reference study) | Specify a small set for the scaffold (e.g. `N` new card in the focused column, `Enter` open, `M` move) | frontend-architecture.md | **fix** |
| U11 | P3 | objective: H3 | **The archived board's screen doesn't say where it went.** 2.12 *This board was archived.* offers *Go to All boards* only | An admin who could restore it isn't told it's under *Archived* | Add *It's under Archived on All boards.* | ADR-038 | **fix**: the button opens Archived |
| U12 | P3 | objective: coverage, H9 | **There is no 404 page.** *Added at triage by the user.* A board that can't be opened has 2.12 *Gone — not found*, but a workspace that can't be opened redirects to `/workspaces` without a word (frontend-architecture.md, *entry route*), and an address that doesn't exist (a typo, an old link) has nothing designed | Without a drawing the build will improvise it, as with U1. A silent redirect leaves the person wondering what happened to their link | A catch-all page in 2.12's stack: drawing, *This page doesn't exist.*, *Check the address, or go back to your workspaces.*, Outline *Go to your workspaces*. A workspace that can't be opened shows *This workspace can't be opened.* with the same button instead of redirecting silently. Its drawing falls under L6 | extends ADR-038 (2.12), frontend-architecture.md (routes) | **fix** |

### Look

| ID | P | Tag | Finding | Why it matters | Fix (or question for step 5) | Touches | Mark |
|---|---|---|---|---|---|---|---|
| **L1** | P2 | preference, with a reason: specificity | **What is CollaboTask's own is drawn smallest.** The board's hue is a 4px rail; the people present are 20px initials; a teammate's move has no face; the tilted card is only in the logo; the lifted card grows 2% instead. With the logo covered, 2.5 is any calm Kanban | This is the user's complaint, named. The calm is not the problem; the scale of these four things is | **For step 5**, not a fix here. Each direction should give at least one of them real size: the hue by place, presence on the work, the tilt as the one signature move | ADR-031, -037, -039, ADR-018 §8 | **fix** (step 5 brief) |
| **L2** | P2 | preference, with a functional reason | **The board's colour doesn't register, and the eight hues are hard to tell apart.** It appears as a 1200 × 4 line, a 12px square, a 4px tile edge. The deep values sit at lightness 29–46; the closest pair is ΔE 19 apart, and for deuteranopia 3.8 (ochre and olive), 8.8 (terracotta and sage) | The hue's job is *which board am I on, at a glance*. Too thin and too close to do it | For step 5: more area (a tinted canvas or bar, not a stripe) and a set spread further in lightness | reopens ADR-017 §3.3, ADR-025, ADR-037 (rail) | **fix** (step 5 brief) |
| L3 | P3 (Dark doesn't ship in Phase 1, ADR-017 §7) | objective: the hue stops carrying its meaning | **In Dark the board colours all turn near-white.** The rail, tile edges and sidebar squares use `.strong`, which in Dark is each hue's pale value: 6.6–9.8 ΔE from white and 3.6–4.7 from each other (0.6 for deuteranopia). On the Dark exports all four sidebar squares look white | ADR-025 §2 sized `.strong` for contrast against the surface, which it meets (16–18:1); it didn't ask whether the hues stay different | Before Dark ships: a mid-tone per hue for marks, separate from the initials' value | reopens ADR-025 §2 | **fix** before Dark ships |
| L4 | P3 | preference, with a hierarchy reason | **A column's title is lighter than the cards under it.** Column titles are `type.body` 400; card titles 500. ADR-027 accepted this | The group's label is weaker than its members; with grey-on-grey panels, columns read as trays rather than headed lists | Column title at 500 or 600 | reopens ADR-027 (title weight) | **fix**: 600 |
| L5 | P3 | preference; on Impeccable's refuse list | **The tile's left rail** is *"a bar down one side of a rounded box"*, which `craft-floor.md` refuses; the probe counts it too (×6, recorded as the user's call) | It is also where the board's hue mostly lives on 2.4, so it ties to L2 | For step 5: a full tint or a leading colour mark instead | reopens ADR-033 §3 | **fix** (step 5 brief) |
| L6 | P3 | preference | **The state drawings are stock metaphors**: padlock, plug, easel, box, plant pot, hourglass, in a thin line with a faint plum tint that almost vanishes on the grey canvas. Beside the user's own drawings on sign-in they look like a different product | They pass the slop check and fail the specificity test | For step 5 only. Redrawing them was the user's call to leave out of scope (ADR-050); a direction may propose it and suggest the user supply them | ADR-033 §9, ADR-050 §3 | **fix** (step 5 brief) |
| L7 | P3 | preference | **2.3 Workspaces is the plainest screen**: a heading, a button, four tiles in one row, most of the page empty. Workspaces have no colour, so nothing distinguishes the tiles | It's rarely seen (the app opens on your last workspace, ADR-034), so it ranks low | For step 5: what a workspace looks like, if anything | ADR-033 | **fix** (step 5 brief) |
| L8 | P3 | preference | **The count chips look like tags.** *11 members*, *6 boards*, *12 cards* are grey filled chips on tiles. They are counts, not controls or labels | A filled chip reads as clickable or as a category | Plain meta text with a separator, as the card's meta row already does | ADR-026, ADR-033 | **fix**: tiles only |
| L9 | P3 (Dark) | preference | **In Dark, columns barely separate from the canvas.** Near-black panels on black | Dark doesn't ship in Phase 1 | Before Dark ships | ADR-017 §3 | **fix** before Dark ships |

**Carried in, not new:** the phone bar at Coarse (ADR-051 §10 question 1) is visible in the exports: *Q3 Launch Plan* touches the first face. And the two grey buttons (question 2). Both go to step 5, as the handoff says.

## What's working (keep these)

1. **Dates and states in words.** *Due tomorrow*, *Overdue · Nov 20*, *Couldn't move "Final pricing sign-off". Someone changed the board at the same time.* No other reference app says a card's state this plainly, and it survives colour blindness and Dark.
2. **Every move can be said as well as dragged.** *Move card to…* names a column (with its count) and then an exact place, from the card ⋯, the drawer's *Column* field, or a bottom sheet on a phone. The reference study found it the most complete of six apps.
3. **The states.** Skeletons inside real column panels, a read-only board that tells you how to join, a session that ends and returns you to the same page, failure toasts with a reason, *Undo* after archiving. Journey 4 scores 82%.
4. **Density without chrome.** About ten cards per column on a laptop, nothing on the bar but the board, no upsell, no AI pill. That is the reference study's *warm, calm and dense* corner, open territory, already half held.
5. **Honest copy.** *Nobody gets an email, so each person needs a CollaboTask account first.* *Its members will see that you joined.* The voice is plain and specific, and it is the one place the identity already runs through every screen.

## Second opinion: the anti-slop check

*penpot-ai-kit's anti-slop check reads the Penpot shapes for the marks an AI default leaves (violet gradients, glows, glass, a centred hero, an eyebrow label, three identical cards, buzzwords) and scores 0 (decided by a person) to 100 (an AI default). Pass is 35, target 15. It ran read-only; nothing was written to the file.*

| Screen | Probe findings | Counted | Template (0–4) | Signals | Score |
|---|---|---|---|---|---|
| 2.1 Sign in | Poppins (inherited from the tokens) | none | 3: the common split sign-in | specific copy | **13**, genuine |
| 2.3 Workspaces | Poppins (inherited) | none | 3: heading, button, grid of cards | specific copy | **13**, genuine |
| 2.4 Workspace detail | the tile's left rail ×6 (the user's call, ADR-033), Poppins | none | 2 | product visible, specific copy | **1**, genuine |
| 2.5 Board | the 4px rail (a page-wide strip, not a card edge: a false hit), Poppins | none | 2: genre convention | product visible, specific copy | **1**, genuine |
| 2.10 Empty board | the rail, Poppins | none | 3: the stock empty state | specific copy | **13**, genuine |

Score = 25 × template ÷ 4, less 6 for each signal of a person's decision; with no counted tells the tell share is 0.

**Where the two instruments agree and disagree.** They agree with the first review: nothing here is slop. They disagree on what that means. The anti-slop check looks for the *presence* of AI habits, and finds none. Impeccable's specificity test looks for the *presence of the product*, and finds it only at the door. **The design isn't generic because it imitates AI; it's generic because it is careful and anonymous.** That is the gap step 5 has to close, and it can't be closed by removing anything, only by giving the four things in L1 their size.

## Questions for step 5 (directions)

- What if the people working on a board were the most visible thing on it, not the smallest?
- What if the board's colour were the place you're in (the bar, the canvas), not a stripe under it?
- The logo already shows a card being picked up. What if the product's drag were that same moment, and the only motion besides a teammate's?
- Which of these needs the actor in the broadcast (U5), and is that SRS change worth making before the frontend?
- Can a warmer, denser board stay as calm as ADR-018 asks, with colour that still means something every time?

*Questions skipped for this session: triage is step 4 (handoff), where each finding above is marked.*

## Triage (step 4)

*Marked by the user on 2026-12-01, one group at a time. **fix** means it goes to step 7's ADRs and step 8's drawing (for the look findings marked *for step 5*, it means every direction must answer it). **won't fix** is closed with its reason. **discuss** was answered here before the mark. The Penpot file is unchanged.*

**The outcome: 21 findings (20 from the critique, U12 added by the user at triage): 18 fix, 3 won't fix, none left open.** The user took the recommendation on every finding but one rule inside U1: after a card is added, the composer closes. U1, U2 and U3 were discussed first. The critique was wrong about one finding: U6 was already covered by ADR-051.

**Where each finding goes:**
- **Fixed whatever direction is chosen** (written at step 7, drawn at step 8): U1 the composer (with an optional date and assignee), U2 the empty workspace screens' button, U3 *Add column* no longer the loudest (its exact look per direction), U4 the invite's next step, U7 the drawer's hover, U10 four keys, U11 *See archived boards*, U12 a 404 page and a workspace that can't be opened, L4 column title at 600, L8 plain counts on tiles.
- **Briefs for step 5**, which every direction answers: L1 (give CollaboTask's own things real size), L2 (the board's colour by area, and a new hue set), L5 (the tile's rail may go), L6 (a style for the state drawings, U12's included, which the user would supply), L7 (what a workspace looks like), and the bar's exact look for U3. **U5** lets a direction assume the live messages say who made a change; the SRS and backend change only if the chosen direction uses it. ADR-051 §10's two open questions are still carried in, as the handoff says.
- **Before Dark ships**: L3 and L9. Not drawn in this review.
- **Closed**: U6 (already covered), U8 (outside Phase 1; *Only my cards* noted as the cheapest later candidate), U9 (already deferred).

**ADRs that step 7 reopens or amends because of these marks:** ADR-017 §3's *"one plum button"* (U3), ADR-033 §8 and ADR-051 §3 (U2), ADR-037 §3 and §4 (U1, U3), ADR-041's *Out of scope* line on creating a card (U1), ADR-038 (U7, U11's wording, U12's two screens in 2.12's stack), frontend-architecture.md's routes (U12), ADR-042 (U4's wording), ADR-027 (L4), ADR-026 and ADR-033 for the tiles (L8). The step 5 briefs may add ADR-017 §3.3, ADR-018 §8, ADR-025, ADR-033 §3 and §9, and ADR-050 §3, depending on the direction chosen.

**Backend:** U11 needs the archived list, which is backend item 1, already planned. U5 may add a sixth item, only if the chosen direction uses it.

| ID | Mark | Recommendation taken? | Note |
|---|---|---|---|
| U1 | **fix**, with the composer's rules below; one overridden | all but one | **Discussed.** The composer opens in place of the *Add card* row at the bottom of the column: a card-shaped text box with an *Add card* button and *Cancel*. Escape, or adding with an empty title, closes it. Clicking elsewhere with text typed keeps it open. A failed save shows *Couldn't add "X".* and puts the title back in the box. The new card uses the existing pending look (ADR-018 state 1). **The user's call, over the recommendation: after a card is added, the composer closes** rather than staying open for the next one. The recommendation was to stay open, because people often add several cards at once. The user asked for the flow drawn as an example; see the composer page below. **Added later the same session, the user's call: the composer also takes an optional due date and assignee** (option a of two). The box's lower row holds two slots, a calendar on the left and a person on the right, where the card shows those values. Each slot opens the drawer's own picker (ADR-041), as a popover from 640 up and a bottom sheet below. A picked value shows as the card will show it, and *Enter* sends everything in one request (SRS UC-14 already takes `assigned_to` and `due_date`, so no backend change). The rejected option (b) showed the two fields at all times, which makes every quick add longer. **Two findings from drawing it:** the calendar (284) is wider than a column's inside (264), so it can't open in place as in the drawer; the popover hangs 10px past the column on each side. And a row of *Add card*, *Cancel* and two 44px buttons needs about 324px against a phone column's 294, which is why the slots sit inside the box. **This supersedes one line of ADR-041's *Out of scope*** (*"Add card takes a title; US-14's optional fields are set in the drawer afterwards"*) |
| U2 | **fix**: the button moves | yes | **Discussed.** This reopens ADR-033 §8 (*"the empty state adds no button of its own"*) and ADR-051 §3's choice to keep 2.3 and 2.4 out of the stack change. While 2.3 or 2.4 is empty, the heading's *Create workspace* / *Create board* is hidden, and the stack (drawing, title, sentence, button) carries it as Primary. Once something exists, it returns to the heading. The screen still has one button |
| U3 | **fix**: *Add column* stops being the loudest thing on the board | yes | **Discussed.** This narrows ADR-017 §3's *"one plum button"* for the resting board, which now has none: plum shows *where you are* (the sidebar's current row) and what you are doing (the composer's button, a confirmation). The empty board's stack button becomes Primary. **The bar's exact look, Outline or moved into the board ⋯, is left to each step 5 direction** |
| U4 | **fix**: the wording and *Copy sign-up link* | yes | The result row gains *Ask them to create an account, then invite them again.* and a button that copies the register page's URL in the browser. No backend change |
| U5 | **fix**, only if a direction needs it | yes | Step 5 may assume the board's live messages say who made the change. Only if the chosen direction uses that does step 7 edit SRS §5 (one field on about 16 messages; the `Broadcast(boardID, event)` port carries no actor today) and add a sixth backend item. That also reopens ADR-018 §8's *"no actor field"* |
| U6 | **won't fix**: already covered | yes | **The critique missed this.** [ADR-051](../adr/adr-051-design-review-outcome.md) §4 draws the card's `FocusVisible` look with the ⋯ shown, and §8 rule 4 reveals it with `group-hover` / `group-focus-within`, never removing it from the tab order. At Coarse it is shown at rest (ADR-019 §6). Hidden until hover on a fine pointer stays |
| U7 | **fix**: draw the hover | yes | The drawer's title and description get a hover look, the field's edge as on the drawer's other fields. On touch, a tap edits them, as now. A small drawing in step 8 |
| U8 | **won't fix** in this review | yes | Recorded as a gap (ruling 1). If a PRD change is opened later, *Only my cards* is the cheapest candidate: a filter in the browser by `assigned_to`, with no backend change. Step 5 draws none of the four |
| U9 | **won't fix**: already deferred | yes | Stays a Phase 2 deferral (ADR-021). Phase 1 sends no email, and a reset needs it |
| U10 | **fix**: `N` / `Enter` / `M` / `Esc` | yes | Written into frontend-architecture.md at step 7 for the scaffold: `N` opens the composer in the focused column (U1), `Enter` opens the focused card, `M` opens *Move card to…*, `Esc` closes. Single-letter keys act only while a card or column has focus, which meets WCAG 2.1.4 |
| U11 | **fix**: the button opens Archived | yes, over adding a sentence | 2.12 *This board was archived.* gets the Outline button ***See archived boards***, which opens 2.4 with *Archived* selected, in place of *Go to All boards*. It amends ADR-038's 2.12 wording. It needs the archived list, which is backend item 1, already planned |
| U12 | **fix** | yes | **Raised by the user at triage**, not by the critique. Two screens are drawn at step 8 in 2.12's stack: a catch-all for unknown addresses (*This page doesn't exist.*, *Check the address, or go back to your workspaces.*, *Go to your workspaces*) and a workspace that can't be opened (*This workspace can't be opened.*), replacing the silent redirect to `/workspaces` for a link someone followed. The remembered-workspace fallback at `/` stays silent, since nobody asked for that page. The wording is a draft for step 7. The drawing's style is part of L6 |
| L1 | **fix**: a brief for step 5 | yes | Each direction gives at least one of the four real size: the board's colour by place, the people on the work, the tilted card, a face on a teammate's change (the last needs U5) |
| L2 | **fix**: more area and a new set | yes | Directions may give the board's colour more area (the bar or the canvas, not a stripe) **and** replace the eight hues with a set spread further in lightness, checked for deuteranopia and protanopia. Reopens ADR-017 §3.3, ADR-025 and ADR-037's rail |
| L3, L9 | **fix** before Dark ships | yes | Not in this review's drawing (Dark doesn't ship in Phase 1, ADR-017 §7). Recorded as must-fix before Dark ships: a mid-tone per hue for marks, separate from the initials' value (L3, reopens ADR-025 §2), and columns that separate from the canvas (L9). **If L2 brings a new hue set, its Dark values answer L3 at the same time** |
| L4 | **fix**: column title at 600 | yes | Kept whatever the direction. The column title goes from `type.body` 400 to 600, above the card titles' 500. Reopens ADR-027's title weight; step 7 decides whether it is a new type token or a weight override |
| L5 | **fix**: directions may replace the tile's rail | yes | Answered with L2: a full tint or a leading colour mark. **The rail was the user's own call in ADR-033**, so it stays if the user prefers it when the directions are shown side by side |
| L6 | **fix**: directions may propose a style | yes | Narrows the user's ADR-050 call to leave the state drawings out of scope: a direction may say what they become. If chosen, **the user supplies the drawings** and Claude checks, simplifies and places them, as on the sign-in screens. Claude draws no people |
| L7 | **fix**: a brief for step 5 | yes | Each direction shows what a workspace looks like on 2.3, if anything. Low priority: the app opens in your last workspace (ADR-034) |
| L8 | **fix**: tiles only | yes, over plain text everywhere | The tiles' counts become plain `type.meta` text with a separator, as on the card's meta row (*12 cards · 3 members*). The column header keeps its Count chip (ADR-026), where it sits apart from the title and reads as a count |

**Pages made during triage:**
- **U1, the card composer**: [`u1-card-composer.html`](u1-card-composer.html), published as a private artifact, <https://claude.ai/artifact/AioEcxuhnYu821BApXgimt>. It has a column you can try, with the date and assignee slots and their pickers. Below that are the quick path in six frames, picking a date and an assignee in five, two phones at Coarse (the keyboard up, and the calendar as a bottom sheet), and the rules. The first version's switch, which compared the user's closing rule with the recommendation, was removed once the rule was settled. Two rules are left for step 7: the count from 450 characters, and one composer open at a time. Step 7 reads the rules from that page.

## Directions (step 5)

*Written 2026-12-01, session 5. The decision page is [`directions.html`](directions.html), published as a private artifact, <https://claude.ai/artifact/DTLLSjvgERbvxgoxshcNaF>. It has the three directions side by side (with the logo covered), the briefs table, the map, each direction in full (principles, an identity board, the signature move, 2.5, 2.3, 2.4, 2.3 empty and the 404, the phone at Coarse, a usability check and its cost), the new hue set, and the fixes that hold in every direction. Controls switch every mockup between the eight board colours, Light and Dark, and typical, deuteranopic and protanopic vision. Nothing in Penpot changed.*

**What the user brought to this session** (what feels most generic): the board could be any calm Kanban with the logo covered; the board's colour is a 4px line and a 12px square, so every board reads grey; the people are tiny initials and a teammate's move says nothing about who; the tilted card is only in the logo; the sign-in screens feel like CollaboTask and the rest doesn't; the state drawings are stock symbols that don't match the sign-in drawings; 2.3 is the plainest screen; the type has no character. **And three UX points, new at this step:** on 2.4, the unselected *Archived* looks as if it can't be pressed; the sidebar's loading blocks are too big and stack oddly around *All boards*; and *11 members* reads as a count, not as a way to see the team.

### The three directions

| | A · Picked up **(recommended)** | B · Who's here | C · Colour by place |
|---|---|---|---|
| **Idea** | The logo's moment, a card just picked up, becomes the product's own; the sign-in's plum room comes inside | The people working are the biggest thing on the board; every change says who | Each board is a place with its own colour |
| **Grows from** | The mark (ADR-049) | Live collaboration (PRD scope, the sign-in's promise) | The identity hues (ADR-025), openly colourful (ruling 3) |
| **L1, what gets real size** | The tilted card: your drag and every teammate's move tilt −8°, the logo's angle; a moving-plum ring stays 3 s | The people: faces at 28 with *8 here*, first names on cards, a name tag on every change | The board's colour, everywhere |
| **L2, the board's colour** | A wash over the canvas; the board's mark is the logo's three cards in its hue | The bar, tinted | The canvas in the hue's ground, the columns tinted, the tile filled |
| **L5, the tile's rail** | Goes: the three-card mark | Goes: a square | Goes: the whole tile tinted |
| **L6, state drawings** | Scenes in the user's sign-in style, about eight, the user draws | None: faces where there are people, nothing where there aren't | Made of the product's parts, in the place's colour; Claude can draw them |
| **L7, a workspace on 2.3** | Its boards' marks (needs each workspace's boards) | Its people's faces (needs each workspace's members) | Its own hue, a lettered square (no data) |
| **U3, the bar** | *Add column* a quiet button with a plus | *Add column* leaves the bar: the board ⋯ and a column-shaped row at the end | *Add column* Outline |
| **U5** | Not needed | **Needed** for its signature move | Not needed |
| **Type** | Titles in the wordmark's voice: 600, deep plum, −0.01em | Names become type | Unchanged; the colour carries it |
| **Map** | Calm and dense, warmer | Calm and dense, colour from people | Expressive and dense, beside Trello |

**The new hue set (L2, L3), shared by all three.** Eight hues, so `hash(id) % 8` and ADR-042's eight buttons stay: brick, ochre, olive, moss, teal, lake, indigo, mulberry, with plum's angle (298°) left out. Each hue has a tone per job in both themes: mark, tint, ink, wash, ground, column and band. Built in OKLCH, with lightness spread so colours that look alike for red-green colour blindness still differ in lightness, and hues dark in Light are light in Dark. Closest pair of marks, ΔE76 (the critique's measure): **Light 24.2 / deuteranopia 15.5 / protanopia 12.0** (today 19.1 / 3.9 / 7.8); **Dark 26.6 / 15.8 / 13.6**, 32–58 from white (today 3.6 / 0.9 / 1.8, and 6.6–9.8 from white), which answers L3. Every Light mark is 3.5:1 or more on white; every Dark mark 4.8:1 or more on a dark card. **Pale areas can't separate eight hues for colour-blind people** (washes 0.3 apart for deuteranopia), so every direction keeps a full-strength mark beside the area.

**Fixes that hold in every direction** (recommended, each shown with its options on the page):
- **Active and Archived become tabs**: underline tabs, the current one with a plum underline, the other muted. Options shown: a segmented track, a switch (not recommended). Reopens ADR-033's Segment part.
- **The members button names where it goes**: *Members* with a people glyph and the count second (A and C); B's version shows three faces and *Members*. Amends ADR-043.
- **The sidebar's cold load keeps the rows' shape**: a mark-sized square and a text-sized bar per row at the row's real height, the switcher keeps its arrows, and *All boards* looks like the rows around it. Narrows ADR-035.
- **ADR-051 §10.1: two faces and the seat** on the phone bar, in all three.
- **ADR-051 §10.2: plum** on *Create board* with a short title and *Invite people* at 390, in all three.

### The recommendation

**A, Picked up, with B's name tag on a teammate's move.** Reasons: it grows from what passes the specificity test (no other app ties its drag to its mark); it keeps ADR-018's rules (motion still means *a teammate did this*, now visible for 3 seconds); it closes the gap the user named between the sign-in and the app (the plum room, the wordmark's titles, the user's drawings on every state screen); every board reads as its own; density and the board's data don't change. **Why not B alone:** at rest it's today's board with bigger faces, and its best piece fits A's arriving card. **Why not C:** strongest at a glance, but it spends ADR-018's colour on a texture that never changes, reads as Trello's move at thumbnail size, and loses most of its colour in Dark. **The name tag needs U5** (SRS §5 and a sixth backend item); without it A still works. **A's own risk:** a pale violet shell is close to a common AI default; if the proof run reads generic, the sidebar tint goes first.

**What A would reopen** (step 7): ADR-017 §3 (canvas always neutral), §3.1 (plum's places), §3.3 and ADR-025 (the hues), ADR-018 §8 and its ledger (moving plum, the tilt), ADR-033 §3 and §9, ADR-034 (sidebar fill, the square), ADR-037 (the strip, the bar), ADR-039 (2% → −8°); extends ADR-049. With the name tag: ADR-018 §8's *no actor field* and SRS §5.

## Decision (step 6)

*Decided 2026-12-04, session 6.*

**A, Picked up, with B's name tag, and C's colours on the board itself.** All of A stands except one piece. On the board, the canvas takes C's ground in the board's hue and the columns take C's column tint, with the cards white, as C's 2.5 is drawn. This replaces A's wash rather than adding to it. The app bar and the sidebar stay as A draws them: a white bar and the sign-in's pale plum sidebar, each carrying the board's mark (the logo's three cards, in the board's hue).

| | Taken from | What |
|---|---|---|
| **L1, the signature move** | A | Your card tilts −8° when it lifts. A teammate's card arrives tilted and straightens inside the 200ms move, then keeps a moving-plum ring for 3 s on screen. With reduced motion: no tilt, the 110ms cross-fade, and the ring |
| **The name tag** | B | A teammate's arriving card names who moved it, with their face, in their hue. **Needs U5** |
| **L2, the board's colour** | **C on the board**, A around it | The canvas in the hue's ground, the columns in its column tint. 2.5 is the reference frame, so this holds wherever the board's canvas shows: its states, 2.14 and 2.15. The bar and the sidebar are A's, with the board's mark; the 4px strip goes |
| **L5, the tile's rail** | A | Goes. The three-card mark before the name |
| **L6, state drawings** | A | The user's scenes. Nine are drawn and traced (2026-12-04), in `brand/illustrations/states/`, see below |
| **L7, a workspace on 2.3** | A | Its boards' marks |
| **U3, the bar** | A | *Add column* is a quiet button with a plus |
| **Type** | A | Titles in the wordmark's voice: 600, deep plum, −0.01em; column titles at 600 (L4) |
| **The new hue set and the five fixes** | all three | As under *Directions*. The ground and column tones were already part of each hue's set |

**What C's ground brings with it.** The directions page names these risks, and they come with the choice:
- at thumbnail size a board in its own colour reads as Trello's genre;
- the ground never changes, so on the board ADR-017's *colour is an event, not a texture* is set aside;
- for some colour-blind pairs two grounds look alike, though the mark and the name still tell the boards apart;
- in Dark the grounds turn near-black and most of the effect goes. Dark doesn't ship in Phase 1 (ADR-017 §7), and L3/L9 stays a must-fix before it does.

**New with the mix, to look at in the proof run (2.5, step 8):**
- the pale plum sidebar beside a ground in another hue, such as ochre or olive. If they fight, the directions page's advice stands: drop the sidebar tint first;
- a name tag in a person's hue on a column tinted in the board's hue, worst when the two are the same hue.

**What step 7 must do:**
- **U5 is in scope.** Add an `actor_id` to about 16 board messages; the `Broadcast(boardID, event)` port carries none today. Edit SRS §5 first, then it becomes **backend item 6**. This reopens ADR-018 §8's *no actor field*. Without it the tag can't name anyone, but the rest of A works.
- **Reopen** A's list (above) and what C's ground adds to it: ADR-017 §2 (the near-monochrome board) and ADR-018's colour budget. ADR-017 §3 and §3.3 are on A's list already.
- **Re-measure on every hue's column tint, in both themes.** Each of these was measured on today's grey column:
  - the moving-plum ring and the name tag's edge (3:1 for a non-text edge);
  - the skeleton blocks (ADR-029);
  - the drop-target tint (ADR-039);
  - the count chip (ADR-026);
  - *Add card* and its stuck footer (ADR-037);
  - the muted text inside a column.

**The state drawings.** The user generated them with ChatGPT in their sign-in style, one per state, the 404 separate from *gone*. *Gone* was redrawn once after a check, because the first version had a dashed outline, which ADR-018 and ADR-039 reserve for the drop placeholder. They were then traced with potrace into one plum path each, like `login.svg`:

| File | For |
|---|---|
| `no-workspaces.svg` | 2.3, no workspaces yet |
| `no-boards.svg` | 2.4, no boards yet |
| `nothing-archived.svg` | 2.4, nothing archived |
| `no-columns.svg` | 2.10, an empty board |
| `private-board.svg` | 2.8, a private board |
| `didnt-load.svg` | 2.11, didn't load |
| `gone.svg` | 2.12, gone, and a workspace that can't be opened (U12) |
| `not-found.svg` | the 404 (U12) |
| `session-ended.svg` | 2.13, session ended |

`trace.py` beside the PNGs remakes them: potrace `--flat -t 12 -k 0.55 -O 0.4`, cropped to the drawing with 4% of its height on every side, coordinates in whole units. The PNGs are the user's own (1536 × 1024, about 1.1 MB each) and are ignored by git.

**Proposed for step 7, not decided: how they sit on a screen.** The sign-in drawings stay light in Dark (ADR-050). A state drawing sits inside the app, so it gets a plate:
- **The plate:** 288 × 192 (3:2), radius as a surface. The drawing is inset 16 and fitted by height, so the people come out a similar size on every screen. On 2.13 the plate sits at the form's left edge.
- **The colours:**

  | | Plate | Drawing |
  |---|---|---|
  | Light | `#F4F0FA` | `#6B4E9E` (5.83:1 on the plate) |
  | Dark | `#C1B9D1`, dimmed so it isn't the brightest thing on screen: 10.47:1 on `#0C0A09`, below the muted text's 13.26:1 | `#4E3878` (5.15:1) |

  These would be `color.illustration-plate` and `color.illustration-drawing`.
- **In code:** one SVG per drawing, used as a CSS mask on an element filled with the drawing's colour, so it follows the theme; an `<img>` can't. The element is `aria-hidden`, because the title under it says the same thing.
- **The ADRs this touches:** it supersedes ADR-050 §3's rule 1 (*only on 2.1 and 2.2*) and ADR-033 §9's line rules for state screens, extends ADR-047's `size.illustration`, and retires `color.illustration-ink` and `-tint`.

**Next: step 7**, in a new session: SRS §5 (U5) first, then ADR-052 onward.

## Record (step 7)

*Session 7, 2026-12-04.*

**Done first, upstream of the ADRs:**
- **SRS §5 (U5):** every mutation frame carries `actor_id` in the envelope, beside `type`: an id only, never null, the cascade's starter for a cascade frame, and absent from presence frames and `ACCESS_REVOKED`. §5.3 says how the client resolves it (the present set, then the roster, then profiles seen this session; otherwise the change is applied without a name) and that `actor_id == self` gets no name tag. §9 records it, and it is **backend item 6** in CLAUDE.md.
- **US-15** gains *And they can see that I moved it*.

**Six questions, answered by the user the same day.** Two of my recommendations changed after the user's questions:

| # | Question | Answer | Recommendation taken? |
|---|---|---|---|
| 1 | The plate behind the state drawings | **Asked to see an example first**: [`plate-example.html`](plate-example.html), published as a private artifact, <https://claude.ai/artifact/8QWWizf6myVZMzso11WriA>. It shows the three options (the plate; no plate with the line turned light in Dark, which reads as a photo negative; no plate, Light only, the plum line at 3.02:1 on near-black), the plate on every board colour beside a plate in the board's column tint (Light only: in Dark that tint is near-black), all nine drawings, 2.13 and a phone | **Settled 2026-12-05 (round 3, below): Cloud at Smoother, in plum** | no: Cloud yes, but Smoother over the recommended Smoothest; plum as recommended |
| 2 | The moving-plum ring is 2.55:1 on the new column tints and 2.86:1 on the white card, short of 3:1 | **`#9475CC` in Light** (3.70 on the card, 3.30 on the faintest column, 1.77 against the focus plum); Dark keeps `#A78BD9` (5.3:1 or better). A token, `color.moving`, also used by the dashed landing place. The logo keeps `#A78BD9` | yes |
| 3 | The name tag's life, and which changes get one | **B's rule**: the tag and the ring stay for 3 s *on screen* (in view, tab in front), then the tag shrinks to the face for a minute, then goes. One tag per card, the newest wins, at most three full tags at once. **Only moves and new cards** (*Maya moved this*, *Maya added this*); no tag on edits, deletes or cascade frames. The screen reader hears the move; a burst of more than three cards in a second gets one summary | yes |
| 4 | Where 2.3 gets each workspace's board colours | **The user's version, over my recommendation** (the browser fetching each workspace's board list): the workspace list carries a slim `boards: [{ id, title, background_color }]`, only the active boards you can see, and `board_count` becomes that list's length. One request, all or nothing, and the count can't reveal a private board you haven't joined (§2.2's 404-hide). The visibility rule is reused from `getUserBoardsInWorkspace` across all your workspaces at once, not copied. Creating or archiving a board refreshes the workspace list too. SRS UC-05 is edited first; one backend item | no: the user's own, after asking which is more robust |
| 5 | Boards that already store an old hue | **Just the new values, no lookup**, the user's point: the app isn't live, so no real board holds an old value. Unknown values fall back to the board id, as today. SRS §4.3 gets the new eight | changed after the user's question (I had recommended reading the old eight as their new hues) |
| 6 | How many ADRs | **Six**: 052 the direction and the hue set, 053 the board in its colour, 054 the move and the name tag, 055 the drawings and their plate, 056 the composer, 057 the other UX fixes | yes |

**Question 1, round 2 (same day).** The user found the plate too plain and asked for an abstract shape with many curves that follows the drawing and covers all of it. The page was rebuilt (same artifact, republished): five looks side by side (the plate, **Hug**, **Cloud**, **Pebble**, **Layered**), each computed from the drawing in headless Chrome: blur the silhouette (r1), keep everything above threshold t1 or under a line, blur again (r2) and threshold at t2, trace the outer edge, simplify, smooth with Catmull-Rom. Settings at a 360px drawing height: Hug 12 / 0.05 / 9 / 0.5; Cloud 24 / 0.04 / 16 / 0.3; Pebble 38 / 0.04 / 26 / 0.28. Coverage: Hug and Cloud 99.5% or more on every drawing; Pebble down to 97.4%, at the floor lines' ends. The shapes are stored in the page's data. The shape is `#E9E1F5` / `#C1B9D1` (5.16:1 / 5.15:1 under the drawing). **Recommended: Cloud**, with Pebble's setting for 2.10's whiteboard, where Cloud leaves a notch. Awaiting the user's pick.

**Round 3, 2026-12-05: the user asked for smoother outlines.** Two smoother levels were added beside the first, switched on the page (*As before*, *Smoother*, *Smoothest*). The traced edge is averaged along its length (a Gaussian of σ px) and its points re-spaced evenly every *step* px before the curves are drawn. Where that would pull the edge off a line, t2 is lowered by 0.05 at a time until the filled shape covers 99.7% of the drawing, or t2 reaches 0.06. Settings (r1 / t1 / r2 / t2 / σ / step): Smoother: Hug 12 / 0.05 / 10 / 0.45 / 7 / 14, Cloud 24 / 0.04 / 18 / 0.30 / 12 / 20, Pebble 38 / 0.04 / 26 / 0.28 / 16 / 26. Smoothest: Hug 14 / 0.05 / 14 / 0.40 / 12 / 22, Cloud 26 / 0.04 / 24 / 0.28 / 20 / 30, Pebble 40 / 0.04 / 32 / 0.26 / 26 / 38. At Smoothest, Cloud covers 99.7% or more of every drawing and Pebble 98.4% at worst (2.10's floor line). Shapes are 1–2 KB each. **Recommended now: Cloud at Smoothest**; at that level 2.10's notch is a gentle dip and needs no setting of its own.

**The user's pick, 2026-12-05: Cloud at Smoother, in plum** (the shape stays `#E9E1F5` / `#C1B9D1` on a board's coloured ground; the column-tint variant is dropped). At Smoother, Cloud covers 99.7% or more of every drawing; on 2.10 the dip under the whiteboard is a little deeper than at Smoothest, to be looked at in the proof run. The plate (288 × 192 rectangle) is replaced: the box stays 288 × 192, the drawing 160 tall, the shape around it.

**Found while answering question 4:** the workspace list's `board_count` is hard-coded to `0` (`collabotask-backend/internal/repository/postgres/workspace_queries.go`, `getUserWorkspacesQuery`), though SRS UC-05 says it counts active boards. A bug not recorded before. It is fixed by question 4's backend item. The SRS's own `board_count` also counted private boards a plain member can't see, which question 4's answer corrects.

**The ADRs, written 2026-12-06** (the user approved six at question 6):

| ADR | Records |
|---|---|
| [ADR-052](../adr/adr-052-the-direction-and-the-new-hues.md) | The direction, its accepted risks, a map of which ADR records what, and the eight hues with five tones each (80 tokens in place of 32), stored as their Light mark |
| [ADR-053](../adr/adr-053-the-board-in-its-colour.md) | The board in its ground and column tint, the board's mark, the pale plum sidebar, titles at 600 in deep plum, column titles at 600, plain counts, 2.3's row of marks, *Add column* as a Ghost button, and the re-measure on the coloured columns |
| [ADR-054](../adr/adr-054-the-move-and-the-name-tag.md) | The −8° lift, a teammate's tilted arrival, the 3 s `color.moving` ring, the name tag and its life, reduced motion, and the announcements |
| [ADR-055](../adr/adr-055-the-state-drawings-and-their-shape.md) | The nine drawings, the 288 × 192 box, the computed shape, its two colour tokens, and the inline SVG |
| [ADR-056](../adr/adr-056-the-card-composer.md) | The composer's rules from `u1-card-composer.html`, plus the count from 450 and one composer at a time, which keeps the first's draft |
| [ADR-057](../adr/adr-057-the-other-ux-fixes.md) | Tabs, *Members*, the sidebar's loading rows, U2, U4, U7, U10, U11, U12, two faces on the phone bar, plum on the two buttons, and the token total: **241 → 300** |

**Calls I made while writing, for the user to overrule:**
- **The dashed landing place keeps stone-600**, not `color.moving` as question 2 said. **Confirmed by the user, 2026-12-06.** On the drop-target tint the moving plum measures **2.48:1** in Light, under the 3:1 a shape needs; stone-600 is 5.12 (ADR-054 §3). The plum outline would need a lighter drop-target tint.
- **The board's mark at two sizes**, 16 and 20. The directions page drew 16, 18, 20 and 22 (ADR-053 §2).
- **The drop-target tint stays grey** on the coloured columns, 1.33 to 1.34 (ADR-053 §9). The hue's ground would hide the column's outline under the card you carry.
- **In Dark `color.moving` is the focus ring's colour**; they differ only in the focus ring's gap. Checked before Dark ships (ADR-054 §3).
- **2.4's empty wordings shortened to titles**, *No boards here yet.* and *Nothing archived.*, each with a new sentence (ADR-057 §4).
- **The tabs' hover darkens the words**, since a tab has no edge for the edge ladder (ADR-057 §1).

`shapes.py` (with `shapes.html`, beside `trace.py`) reproduces the page's Cloud-at-Smoother shapes exactly. `--write` puts each shape into its drawing's SVG; it runs at step 8, after the proof run.

## The proof run (step 8)

**Drawn 2026-12-06**: 2.5 in olive, with copies in ochre and lake (handoff, *Progress* row 8). The user looked at it on 2026-12-07 and sent six notes. Point 2 was settled at once: **the sidebar stays pale plum** beside a board in another hue. The other five were drawn as options at real size on a decision page, [`step8-proof-decisions.html`](step8-proof-decisions.html), published as a private artifact, <https://claude.ai/artifact/TRhRwq5JD2awqJBYiKMStX>.

**Found while preparing it:** the Full name tag's 8px right padding was drawn on the left. A flex board with one side's padding set in Penpot's *simple* mode takes that value for the left (ADR-046's operational note). So the words ended flush with the pill's end. A drawing mistake, not a design choice.

**The user's picks, 2026-12-07.** Every recommendation was taken:

| # | Note | Answer | Recommendation taken? |
|---|---|---|---|
| 1 | Space above and below the columns | **`spacing.column-gap` above and below the columns**, 8 at Fine and 12 at Coarse, so the columns sit in a frame as wide as the gutters between them. The phone's peek of the sixth card falls from 48 to 24. Reopens ADR-023 §2.3's zero vertical padding | yes |
| 2 | The sidebar beside a board in another hue | **Stays pale plum** | — |
| 3 | The name tag should stand apart from the board, fill and edge | **A dark pill**: the person's `.ink` fills it, and the words are their `.tint` (in Dark the two swap, so the pill is pale). The face keeps its tint circle; the 2px edge in `color.board-column` stays. It stands apart on every ground and column, the person's hue matching the board's included | yes |
| 4 | A thin ring on avatars | **1px in the person's `.mark`, on every avatar**, set on the Avatar part, so a person looks the same everywhere. A pale tint on white measures about 1.1:1, so without it only the initials show | yes |
| 5a | *Add column* should stand out more | **Outline** (white, a grey edge), not filled. U3 holds: the resting board has no plum button; 2.10's stack button stays Primary | yes (the user had asked for filled) |
| 5d | The lone face on a card's top edge looked like a mistake | **No face stage**: the tag and the ring leave together after their 3 s of being seen. *At most three full tags; a fourth shows its face only* becomes *a fourth change at once gets the ring, without a tag* | yes |
| 6 | The Full tag has no room at its end | **8**, as ADR-054 says, now drawn on the right | yes |

The decisions are recorded as [ADR-058](../adr/adr-058-what-the-proof-run-changed.md).

### The rollout (step 8)

| # | Question | Decision | Recommendation taken? |
|---|---|---|---|
| R1 | ADR-057 §6 says the drawer's description *already sits inside the field's padding*, so nothing moves when the hover edge comes. In the drawing it didn't: the text sat flush with the labels, so an edge drawn outside it touched the *Description* label and ran 4 from the drawer's edge (2026-12-08, session 13) | **Inset the text at rest on every drawer**: the description sits in a `Box` padded `spacing.control-padding-x` / `-y` with `radius.control` and no edge at rest; on hover the same box takes the 1px `color.border-hover` edge. The text now starts 12 in from its label and wraps a little sooner. This makes the ADR's premise true rather than changing it, so no new ADR | yes |

## Closed (step 9)

**2026-12-10.** Step 8 ended with the binding check clean on all nine pages, all four Theme × Density combinations looked at, and the user's last two answers drawn (handoff, *Progress* row 8). `## Now` in CLAUDE.md, `docs/build-log.md` and memory are updated, and `impeccable/` is deleted; the commit above is the permanent reference. `exports/` and `references/` stay on this machine, outside git. **Still not looked at by eye:** the phone bar's truncated title, *Q3 Launch Pl…*, after its last change.
