# ADR-052: The Direction, and a New Set of Eight Hues

- **Status:** Accepted (2026-12-06). **§3's tone table narrowed by [ADR-058](adr-058-what-the-proof-run-changed.md)** (2026-12-07): a name tag is filled with the person's **ink** and its words are their **tint**, and the **mark** also rings every avatar at 1px. **Not drawn yet**: the Penpot file was read-only through steps 1 to 7 of the second design review, and step 8 draws this.
- **Date:** 2026-12-06
- **Scope:** the look the second design review chose, and the eight hues every direction shared. Five more ADRs record the rest, and §2 says which records what. This one **supersedes** these, and nothing else in them:
  - [ADR-017](adr-017-ui-foundations.md) §3.3's table of eight hues, the deep/pale role swap and its contrast figures. `hash(id) % 8` stands
  - [ADR-025](adr-025-identity-hues-as-tokens.md) §1 and §2: the 32 `.subtle` / `.strong` tokens become 80 tokens, five jobs per hue in each theme
  - [ADR-042](adr-042-the-forms.md) §9's stored values. Which colour comes first stands, and so does reading by exact match
- **Upstream edits, made first:** SRS §4.3, the stored values and what the colour now does (2026-12-05). The PRD and the user stories give no colour.

## Context

The user found the design generic and asked for a brand identity of its own, found by comparing the design taste of other task apps (Notion, Monday, Trello, ClickUp, Linear). A second design review ran in seven steps ([handoff](../../handoff/handoff-design-review-ux-and-look.md)):
- a reference study;
- a critique ([review.md](../design-review-ux-and-look/review.md)), which found the design *anonymous rather than generic*: what is CollaboTask's own is drawn smallest;
- the triage;
- three directions on a rendered page ([directions.html](../design-review-ux-and-look/directions.html));
- the user's decision (2026-12-04);
- and this record.

Two findings bear on colour:
- **L2:** the board's colour doesn't register, and the eight hues are hard to tell apart. Today they are a 1200 × 4 line, a 12px square and a 4px tile edge. The closest pair is ΔE 19.1 apart, 3.9 for deuteranopia (ochre and olive) and 7.8 for protanopia.
- **L3:** in Dark the board colours all turn near-white. `.strong` is each hue's pale value, 3.6 to 4.7 ΔE from each other and 0.9 for deuteranopia. On the Dark exports all four sidebar squares look white.

All three directions shared one answer to both: a new set of eight hues, spread in lightness and with a tone for each job.

## Decision

### 1. The direction: A, *Picked up*, with B's name tag and C's colours on the board

The user's words: *A with B's name tag, and C's colours on the board itself*.

| | Taken from | What | Recorded in |
|---|---|---|---|
| The signature move | A | Your card tilts −8° when it lifts, the logo's angle. A teammate's card arrives tilted, straightens, and keeps a moving-plum ring for 3 s | [ADR-054](adr-054-the-move-and-the-name-tag.md) |
| The name tag | B | A teammate's arriving card names who moved it, with their face, in their hue | ADR-054 |
| The board's colour | **C on the board**, A around it | The canvas in the hue's ground, the columns in its column tint, the cards white. The bar stays white and the sidebar pale plum, each with the board's mark | [ADR-053](adr-053-the-board-in-its-colour.md) |
| The tile's rail (L5) | A | Goes. The board's mark leads the name | ADR-053 |
| A workspace on 2.3 (L7) | A | A row of its boards' marks | ADR-053 |
| *Add column* in the bar (U3) | A | A quiet button with a plus | ADR-053 |
| Type | A | Titles in the wordmark's voice: 600, deep plum, −0.01em. Column titles at 600 (L4) | ADR-053 |
| The state drawings (L6) | A | The user's nine scenes, on a soft plum shape that follows each drawing | [ADR-055](adr-055-the-state-drawings-and-their-shape.md) |
| The card composer (U1) | every direction | — | [ADR-056](adr-056-the-card-composer.md) |
| The other fixes | every direction | Tabs, *Members*, sidebar loading rows, ADR-051 §10's two answers, U2, U4, U7, U10, U11, U12 | [ADR-057](adr-057-the-other-ux-fixes.md) |
| The hue set | every direction | §3 to §7 below | this ADR |

**Why A.** It grows from the one thing that passes the specificity test, the tilted card in the logo; no other app ties its drag to its mark. It keeps ADR-018's rule that motion means *a teammate did this*, and makes it visible for 3 seconds. And it closes the gap the user named between the sign-in screens and the app.

### 2. The risks that came with the choice

Recorded so that nobody rediscovers them as defects.

- **At thumbnail size a board in its own colour reads as Trello's genre.** The mark, the tilt and the sidebar are what keep it CollaboTask's.
- **The ground never changes, so on the board ADR-017 §3's *colour is an event, not a texture* is set aside.** Everywhere else it holds. ADR-053 §1 says where.
- **For some colour-blind pairs two grounds look alike.** Pale areas can't separate eight hues for colour-blind people: the grounds are as little as 0.3 apart for deuteranopia. So the board's mark, at full strength, is always beside the area, and the name says the rest.
- **In Dark the grounds turn near-black and most of the effect goes.** Dark doesn't ship in Phase 1 (ADR-017 §7).
- **A pale violet shell is close to a common AI default.** If the proof run reads generic, the sidebar's tint goes first (ADR-053 §3).
- **Two things to look at in the proof run (2.5, step 8):** the pale plum sidebar beside a ground in another hue, such as ochre or olive; and a name tag in a person's hue on a column in the board's hue, worst when the two are the same hue.

### 3. Eight hues, five tones each

Brick, ochre, olive, moss, teal, lake, indigo, mulberry, in that order. Plum's angle (298°) is left out, so no board looks like the brand.

They were built in OKLCH, with lightness spread so that colours that look alike for red-green colour blindness still differ in lightness, and with the hues that are dark in Light light in Dark. Each hue has a tone for each job, in each theme, so **nothing swaps roles by mode** any more:

| Tone | Its job | Sits on |
|---|---|---|
| **mark** | the board's mark (ADR-053 §2), and the colour button's square in Create a board ([ADR-042](adr-042-the-forms.md) §8) | white, the pale plum sidebar, a card |
| **tint** | an avatar's fill | a card, a column, the bar |
| **ink** | an avatar's initials, and a name tag's words (ADR-054) | the tint |
| **ground** | the board's canvas | — |
| **column** | the board's column panels | the ground |

**Light:**

| Hue | mark | tint | ink | ground | column |
|---|---|---|---|---|---|
| brick | `#7D3D38` | `#FFEBE8` | `#6E332F` | `#EDBDB8` | `#FCEFEE` |
| ochre | `#A57543` | `#FBEEE1` | `#663D07` | `#E4C4A5` | `#F9F1E9` |
| olive | `#554F01` | `#F2F1E1` | `#4F4901` | `#D0CDA4` | `#F4F3E9` |
| moss | `#629565` | `#E7F4E8` | `#25542A` | `#B4D5B6` | `#EDF5ED` |
| teal | `#1F857C` | `#E1F5F2` | `#00544D` | `#A2D7D0` | `#E9F6F4` |
| lake | `#237293` | `#E2F3FC` | `#024F6A` | `#A6D2E8` | `#E9F4FA` |
| indigo | `#2C4678` | `#E9F1FF` | `#2E4775` | `#B7CBEF` | `#EDF3FC` |
| mulberry | `#6F3757` | `#FCEBF3` | `#683351` | `#E6BDD2` | `#FAEFF4` |

**Dark:**

| Hue | mark | tint | ink | ground | column |
|---|---|---|---|---|---|
| brick | `#FFABA2` | `#4C2B28` | `#F8D9D5` | `#1F0B09` | `#211A19` |
| ochre | `#BC854C` | `#473018` | `#F2DDC9` | `#1C0E02` | `#201B16` |
| olive | `#CFC879` | `#3A3716` | `#E5E3C9` | `#141201` | `#1D1C16` |
| moss | `#6FA973` | `#243C26` | `#D3E8D4` | `#071608` | `#181D18` |
| teal | `#88E5DA` | `#0F3E39` | `#C8E9E5` | `#001614` | `#161E1D` |
| lake | `#95DCFF` | `#163A4A` | `#CBE6F4` | `#00141E` | `#161D20` |
| indigo | `#7698D6` | `#27354F` | `#D5E2F9` | `#091121` | `#191C21` |
| mulberry | `#C892AF` | `#482B3B` | `#F4D8E6` | `#1C0B15` | `#201A1D` |

The directions page also built a *wash* and a *band* per hue: A's canvas and B's bar. Neither was chosen, so neither becomes a token.

### 4. What they measure

**Telling them apart** (ΔE76, the critique's measure, closest pair of marks):

| | Normal vision | Deuteranopia | Protanopia |
|---|---|---|---|
| Light, new | **24.2** | **15.5** | **12.0** |
| Light, the old set | 19.1 | 3.9 | 7.8 |
| Dark, new | **26.6** | **15.8** | **13.6** |
| Dark, the old set | 3.6 | 0.9 | 1.8 |

In Dark the new marks are 32 to 58 ΔE from white, where the old ones were 6.6 to 9.8.

**Contrast**, on what each tone sits on:

| | Light | Dark |
|---|---|---|
| mark on white (the bar, a tile) | 3.50 – 9.32 | 6.21 – 13.42 on `#0C0A09` |
| mark on the sidebar (ADR-053 §3) | 3.11 – 8.29 | 5.67 – 12.25 |
| mark on a card | 3.50 – 9.32 | 4.77 – 10.31 |
| ink on tint (initials, a tag's words) | 7.77 – 8.40 | 9.18 – 9.43 |
| a card against the column | 1.11 – 1.12 | 1.12 – 1.13 |
| the column against the ground | 1.44 – 1.49 | **1.09 – 1.11** |

Every mark clears 3:1, the minimum for a shape you need in order to understand the screen. The weakest are moss on the sidebar (3.11) and moss on white (3.50). The column against the ground in Dark is L9 (§8).

### 5. The tokens: `color.identity.<hue>.<tone>`

- **Five per hue in each theme set: 80 entries in place of 32.** The catalogue goes from 241 to **289**. ADR-053 to ADR-057 add more; ADR-057 gives the total.
- **The names say the job, not the surface.** ADR-025 §2 named `.subtle` and `.strong` for how each sat against the card, because one value did two jobs and the two swapped with the theme. Now every job has its own value in each theme, so the job is the name.
- **The Avatar** takes `.tint` for its fill and `.ink` for its initials, in place of `.subtle` and `.strong`. ADR-031's neutral circle for Muted and Unknown stands.
- **The Foundations board's typed pairings** ([ADR-025](adr-025-identity-hues-as-tokens.md) §6) are redrawn as eight rows of five, and the binding check expects them, as it did the old ones.

### 6. What is stored: each hue's Light mark

`background_color` stores the hue's **Light mark**, a 7-character hex string: brick `#7D3D38`, ochre `#A57543`, olive `#554F01`, moss `#629565`, teal `#1F857C`, lake `#237293`, indigo `#2C4678`, mulberry `#6F3757`.

- **It names the hue; it is not drawn as is**, because every tone differs by theme.
- **It is read back by exact match, ignoring case.** Anything else maps from the board id, as SRS §4.3 says, and that includes the legacy `#0079BF` and the eight values ADR-042 stored.
- **No table of old values.** The app isn't live, so no real board holds one. That was the user's point and the user's call (review.md › *Record*, question 5). The recommendation had been to read the old eight as their new hues.
- **Create a board** still preselects the first hue no active board in the workspace uses, in §3's order (ADR-042 §9), and sends its mark.
- No backend change. The API checks only the length (`min=4,max=8`).

**In the design file the old hues map by place in the order**: terracotta → brick, ochre → ochre, olive → olive, sage → moss, teal → teal, steel → lake, periwinkle → indigo, mauve → mulberry. That keeps every drawn board's colour in the same slot, so ADR-051's *Q3 Launch Plan is olive, so Create a board preselects steel* becomes *preselects lake*. This is how step 8 redraws the file, not a rule for stored data.

### 7. The same eight for people

People keep `hash(user id) % 8`, in §3's order. Their avatar takes the hue's tint and ink, and their name tag (ADR-054) does too. A person's hue and a board's hue are chosen independently, so a tag can sit on a column of its own hue. That is §2's proof-run check.

### 8. What this closes, and what stays open

- **L2** is answered here and in ADR-053: more area, and a set that differs for colour-blind people.
- **L3** is answered on paper: the Dark marks are 26.6 ΔE apart and far from white. **Nobody has looked at it in Dark**, so it is checked by eye before Dark ships.
- **L9 stays open before Dark ships.** In Dark a column barely separates from its ground (1.09 – 1.11), as it barely separated from the grey canvas before.
- **U6, U8 and U9 were closed at triage** (review.md › *Triage*): U6 was already covered by ADR-051, U8 is outside Phase 1, and U9 was already deferred.

### 9. The code

- **ADR-017 §9's TypeScript constant** becomes eight hues × five tones × two themes, keyed by hue name, in §3's order. It is still not a set of CSS variables in `:root`, because a hue is picked per board and per person. ADR-053 §10 says how a board's two tones reach its CSS.
- **`hueFromBoard`** matches the eight Light marks (§6). **`firstFreeHue`** walks §3's order.
- **`hueFromUser`** is `hash(id) % 8`, unchanged.

## Options considered

- **Keep the old eight and give them more area.** That would answer L2's *too thin* but not *too close*: ochre and olive stay 3.9 ΔE apart for deuteranopia, and Dark stays near-white (L3).
- **Seven tones per hue**, with A's wash and B's band. Neither was chosen, so they would be tokens nothing uses.
- **Nine hues, or seven.** Eight keeps `hash % 8`, ADR-042's eight buttons, and every drawn board's slot.
- **Read the old stored values as their new hues.** I recommended it. The user pointed out that the app isn't live, so it would be code with no data to read.

## Out of scope (deferred, recorded)

- **Dark, by eye.** ADR-017 §7: Dark doesn't ship in Phase 1. L3's check and L9 come before it does.
- **A workspace's own colour.** Workspaces still have none; 2.3 shows their boards' marks instead (ADR-053 §6).

## Downstream edits this ADR requires

1. **SRS §4.3** — done (2026-12-05).
2. **ADR-017, ADR-025 and ADR-042**: annotate their Status lines.
3. **frontend-architecture.md** › *A board's colour*: the new stored values, no old values, and the five tones.
4. **design-file-inventory.md**: the token count and the Foundations rows.
5. **Penpot, step 8**: replace the 32 identity tokens with the 80, re-bind every Avatar, swatch and mark, and regenerate the Foundations catalogue tables, which are static text.
