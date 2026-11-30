# Design review of `Collabotask App`, 2026-11-30

A read-only review of the whole Penpot file before frontend implementation, as a senior product designer and design-system reviewer. It covered each screen against seven criteria: generic AI patterns, hierarchy and composition, type, colour, spacing and alignment, repetition and decoration, and identity. It then covered the design system: token architecture, semantic colour, type, spacing and sizing scales, parts and variants, and accessibility.

- **The full report**, with screenshots, a card per screen and the contrast table: a private artifact, <https://claude.ai/artifact/85PqwxeKd2rL3TR8xH54MF>.
- **Method:** the inventory and the ADRs first, then the file's structure, then penpot-ai-kit's *anti-slop* check (tree probes, describe-then-judge, the 0–100 score) on the screens. The token and accessibility audits (WCAG 2.2 AA) ran on the foundations and parts. Contrast was computed from the token values in both themes, and the inventory's §7.5 binding check was run on every page.
- **Nothing was changed during the review.** The user answered six questions and approved all 23 recommendations. They were drawn the same day, and [ADR-051](adr/adr-051-design-review-outcome.md) records the decisions.

## Verdict

**Ready to build from, after three fixes and five decisions.** The fixes are done, and all six decisions are taken (Q1–Q6, below).

The design is disciplined and doesn't read as AI-generated. The resting board is near-monochrome, so colour means something every time it appears. Late dates are said in words, and nothing is disabled by fading it out. The token work is production level: 13,625 of 13,625 fills on the app pages are bound, and every text pair passes 4.5:1 in both themes. The risks were in the handoff, not the craft: phone boards drawn at desktop density, two visible faults in parts every screen copies, and keyboard focus written down but not drawn. Identity was weakest on the first screens a new person sees.

## Anti-slop scores

0 is decided by a person, 100 is an AI default. The pass line is 35 and the target 15. No probe found a counted tell. Every hit was something the user chose, something inherited from the tokens, or a rule written for marketing pages misreading app UI. So each score comes from the template judgement (0–4) less 6 points per authenticity signal.

| Screen group | Score | Template | Why |
|---|---|---|---|
| 2.1 Login, 2.2 Register | 13 | 3 | The most common SaaS sign-in layout, chosen in ADR-050 |
| 2.3 Workspaces | 7 | 3 | A heading, a button at top right, a grid of cards |
| 2.13 Session expired | 7 | 2 | A familiar stack |
| 2.8, 2.10–2.12 state stacks | 1 | 3 | The stock empty state; centring is right for a focused moment |
| 2.4, the board, its overlays, 2.6, 2.15 | 0 | 2 | Genre conventions, made its own by density, the rail, the plum outline and the wording |

The band flatters app screens, because the checklist is written for marketing pages. That is why the report also rated each screen's distinctiveness 1–5 and said where the stock look shows.

## Findings and what happened to them

| ID | Finding | Outcome |
|---|---|---|
| **H1** | The 19 phone boards draw at Fine, with nothing saying to switch | **Fixed.** Every row label holding 390 boards, and the Foundations catalogue, says to inspect with Density → Coarse. The file stays in Light + Fine |
| **H2** | Register's button read *Create accou* | **Fixed.** Re-measured, with four stale field-label boxes |
| **H3** | The presence cluster's overlap hid every second initial | **Fixed** by Q2: no overlap, and `spacing.avatar-overlap` is deleted. Leaves an open question on the phone (below) |
| M1 | Inline links relied on colour alone (1.17:1) | **Fixed.** Underlined, as `type.link` |
| M2 | Sign in looked disabled at rest but could be pressed | **Fixed** by Q1: plum at rest |
| M3 | No Card focus look; no *current and focused* look | **Fixed.** `Card` FocusVisible; `CurrentFocusVisible` on `Sidebar row`, `Segment` and `Choice row` |
| M4 | No icon button; the card's ⋯ was a typed character | **Fixed in the file** (the `Glyph` part's DotsThree, all 729 copies). The IconButton is specified for code (ADR-051 §8.4) |
| M5 | Lists cut at 8 rows with no sign of more | **Fixed.** 7½ rows, `size.list-max-height` |
| M6 | shadcn's spare colour variables were undecided | **Decided** for the scaffold (ADR-051 §8.1) |
| L1 | The auth forms sat at different heights | **Fixed.** Both sides start at `spacing.auth-top` 136 |
| L2 | Login had two equal 28px headlines | **Fixed.** The scene's headline is `type.title` 20 |
| L3 | The state screens had no heading | **Fixed** by Q3: the first sentence is the title |
| L4 | The empty board's action was ~600px from its message | **Fixed.** An Outline *Add column* in the stack |
| L5 | Plum marks four things in one dialog | **Kept** by Q5; L5's real risk is M3, fixed |
| L6 | The demo board's periwinkle read as brand plum | **Fixed.** Q3 Launch Plan is olive |
| L7, L8 | No primitive tier; two naming styles | **Decided** for the scaffold (ADR-051 §8.2). Penpot unchanged |
| L9 | Over 20 one-component sizes are global tokens | **Decided** for the scaffold (ADR-051 §8.3) |
| L10 | The Foundations specimen said *Log in* | **Fixed** |
| L11 | ADR-017's destructive value differs from the token | **Recorded** (ADR-051 §8.5) |
| L12, L13 | The sidebar's empty line left a word alone; *Owner* sat off the baseline | **Fixed** |
| L14 | Variant axis names | **Fixed.** `Avatar` has `Hue` and `Look`; `Form` and `List` use `Of` |
| L15 | Stale text boxes on 2.1 and 2.2 | **Fixed** with H2 |
| L16 | Field labels and values shared 14/400 | **Fixed.** `type.label`, 14/500 |

**Found while fixing:**
- The second password rule on Register lost *(a–z)*, because the `Password rule` part fixed its text at one line. The part now lets it wrap.
- A Foundations column label (*live*) overflowed its box by 4px. Re-measured.

## Decisions

| | Question | Answer |
|---|---|---|
| Q1 | Sign in / Create account at rest | **A.** Plum at rest; *Not satisfied* only where the gate is the point |
| Q2 | Presence legibility | **A.** No overlap, the ring as the gap |
| Q3 | State screens | **A.** A one-line title above the sentence, the drawing kept |
| Q4 | Typeface | **A.** Poppins for Phase 1 |
| Q5 | Plum on chosen options | **A.** Kept, with current-and-focused drawn |
| Q6 | Where the outcome is written | **A.** This doc, and one new ADR (ADR-051) |

All 23 recommendations were approved. R1–R11 and R18–R23 are drawn. R12–R15 and R17 are rules for the scaffold in ADR-051 §8, and R16 is the heading map below.

## Open

1. **The phone bar at Coarse.** With no overlap, the title is left 150px and *Q3 Launch Plan* needs 155. Recommended: two faces and the seat below 640.
2. **Two other grey buttons**, on *Invite people at 390* and *2.4 + create board, a short title*. Recommended: plum, as Q1's rule would say.

## Heading map (R16)

Layer names say `Title`, `Name` or `Label`, not a level. This is the outline each screen should produce. A dialog, sheet or drawer has its title as `h2` and `aria-labelledby` pointing at it. The page's `h1` stays behind it.

| Screen | `h1` | `h2` | Not a heading |
|---|---|---|---|
| 2.1 Sign in | *Sign in* | — | The scene's headline and line are `p`; the drawing is decorative (`alt=""`) |
| 2.2 Register | *Create an account* | — | As 2.1 |
| 2.3 Workspaces | *Workspaces* | — | The tiles are a list of links |
| 2.4 Workspace detail | The workspace's name (*Product Team*) | The sidebar's *Your boards*, inside the `nav` | The app bar's *All boards* echoes the current row, so it is a `p`; *Active* / *Archived* are tabs; the tiles are a list of links |
| 2.5, 2.7, 2.9, 2.14, 2.15 board | The board's name, in the app bar | Each column's title, which labels its column | Card titles are the cards' own text, not headings |
| 2.6 Card drawer | (the board's name, behind) | The card's title | The field names are labels |
| 2.8, 2.10–2.12 state screens | The board's name, in the app bar | The state's title (*This board is private.*) | — |
| 2.12 Gone — not found | The state's title (*This board can’t be opened.*), since the bar has no board name | — | — |
| 2.13 Session expired | (the page's, behind) | *Your session has ended.*, in an `alertdialog` | — |
| Forms, lists, confirmations | (the page's) | The frame's title (*Create a board*, *Members*) | — |
| Menus, the presence popover, toasts | — | — | A menu is labelled by its ⋯ button; the popover has an `aria-label`; a toast is `role="status"` |

## What the review and the fixes did not look at

- **Dark and Coarse by eye.** A switch changes the file's saved state. Dark contrast was computed from the token values, and fit at Coarse was worked out from them.
- **Exports:** 21 of 73 screens were exported during the review, and 17 screens and part sheets while fixing. Everything else was checked by data (bindings, fit, sizes).
- **2.11's and 2.12 not found's copy** was read from data, not by eye, because the Penpot tab went to sleep at the end of the review. Both were read from data again while fixing, and neither was exported.
