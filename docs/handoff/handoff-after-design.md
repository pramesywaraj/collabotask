# Handoff — after the design file: what comes next

**Date:** 2026-12-10
**Repo:** `collabotask`
**Branch:** `docs/frontend-design` · HEAD `6b3fb96 docs(design): close the second design review (step 9)`, which is
61 commits ahead of `main`, 9 of them not pushed.

## What just happened

The Penpot design file `Collabotask App` is finished: the second design review closed on 2026-12-10
(ADR-052 to ADR-060). It has 301 tokens, the binding check is clean on all nine pages, and the file is
left in Light + Fine. **No frontend code exists yet.** The backend is complete apart from the seven items
in step 5.

This file collects the next steps and the cleanup agreed on 2026-12-10, so a new session can start here.
**Order (the user's call, 2026-12-10): clean up first, then merge, then export the tokens, then
scaffold.** Do steps 1 → 2 → 3 → 4 in that order. Step 5 runs on its own branch, in one pass, before
the frontend reaches the screens that need it. Step 6 is optional.

---

## 1. Cleanup (agreed 2026-12-10)

Do it on `docs/frontend-design`, so the committed half rides into step 2's merge. Two kinds of change:

- **Local only** (git never sees them): the deletions and the memory index.
- **Committed on this branch**: `.gitignore`, `docs/build-log.md` and `CLAUDE.md`. `CLAUDE.md` is
  listed in `.gitignore` but git already tracks it, so its changes are committed. Leave them staged for the user
  to review. Never commit without being asked (memory: *no auto-commit*).

Work through it in the order below.

**Status 2026-12-10: step 1 is done.** a, b and c are finished, and the repo changes are staged.

- c: no stray files. `Collabotask App` is the only file in Drafts, and the three
  `THROWAWAY — Coarse check A/B/C` copies are already in the Trash, which empties itself; the API can't
  delete them for good. All nine pages have only boards at the top level, with no duplicate names.
  **One leftover:** the Board page still holds step 8's proof row, *Doc / Row label / Proof run — 2.5 in
  other hues* and two boards, *2.5 Board — at rest, lake (proof)* and *ochre (proof)*. No doc listed them as
  part of the file. **The user looked at them and had them deleted** (2026-12-10). The Board page went from
  17 top-level boards to 14, and the real *2.5 Board — at rest* (olive) is untouched. ADR-058 mentions the
  copies only as history.

- a: the four items deleted (about 55 MB).
- b: the `.gitignore` line removed. The build log had the ADRs only as ranges (*ADR-021 to ADR-039*,
  *ADR-052 to ADR-060*), so an ADR-by-ADR list was added to both entries. `## Now` was cut from 57 KB to
  5.5 KB (the old text is in git history; the seven backend items are kept word for word). The memory
  index went from 11 KB to 5.7 KB.

**a. Delete (local only, not in git; ask first):**

| What | Size | Why it can go |
|---|---|---|
| `docs/architecture/design-review-ux-and-look/references/` | 44 MB | Screenshots of other apps for the closed review. `reference-study.md` keeps the findings. |
| `docs/architecture/design-review-ux-and-look/exports/` | 11 MB | Penpot exports, some from before the final changes (`step8-proof-*`). They can be exported again. |
| `collabotask-backend/cov.out` | 8 KB | A coverage output file. |
| `collabotask-backend/temp_unit-test-checklist.md` | 32 KB | A temporary checklist from finished backend work. |

**b. Tidy:**
- `.gitignore`: remove the line `docs/architecture/design-review-ux-and-look/impeccable/`. The folder
  was deleted at the review's close.
- **Shrink `CLAUDE.md`'s `## Now`.** It is 57 KB of the file's 61 KB and loads into every session.
  The project's rule is that it is *a pointer, not a log*. Do it in this order:
  1. Add the missing entries to `docs/build-log.md`. These ADRs have **no mention there**: 022, 023,
     024, 025, 026, 027, 028, 030, 031, 032, 033, 035, 038, 053, 054, 055, 056. Fold them into the
     existing *Design file, Stages 1 to 4* and *Second design review* entries rather than adding a
     section each.
  2. Cut `## Now` to a few lines: the design is finished, then the current step, the seven backend
     items (or a pointer to this file), the `gofmt` item and the Penpot operational notes worth keeping.
- Shorten the Penpot line in the memory index (`MEMORY.md`), which runs to several KB. The detail
  belongs in `frontend-design-tool-penpot.md`, not the index.

**Keep: they look unused but aren’t:**
- The four decision pages in `design-review-ux-and-look/` (`directions.html`, `plate-example.html`,
  `step8-proof-decisions.html`, `u1-card-composer.html`): ADR-052, -055, -056 and -058 link to them.
- `brand/illustrations/source/states/` `shapes.py`, `trace.py` and `shapes.html`: they rebuild the state
  drawings, and `frontend-architecture.md` refers to `shapes.py`.
- The user's nine original drawings (`brand/illustrations/source/states/*.png`, 10 MB, git-ignored):
  kept on the user's machine on purpose, since `trace.py` needs them.

**c. Check the Penpot file for throwaway copies.** This was never checked: look for leftover duplicate
pages or boards, for example from the Coarse checks (memory: *Coarse check on a throwaway copy*), and
compare against inventory §7.2's list of pages. Do it with the plugin connected and the Penpot window
beside VS Code. **Read only; ask before deleting anything** in the file.

**Done when:** the four local items are gone, `.gitignore`, the build log and `CLAUDE.md` are staged, `## Now` is
a few lines, the memory index is short, and the Penpot check is reported. Then go to step 2.

## 2. Merge the design branch

**Only once step 1 is complete** (the user's call). `main` has none of the design ADRs (017 to 060),
`brand/` or `frontend-architecture.md`'s later edits, so the token export and the scaffold branch
must start after this merge.

- Commit step 1's staged changes when the user asks, together with this handoff file, which is also
  not committed yet.
- Push the unpushed commits on `docs/frontend-design` (9 on 2026-12-10, more after step 1).
- Open a pull request to `main` and merge it. **Ask before pushing or opening the PR.**
- Commit messages carry no `Co-Authored-By` line (memory: *commit without co-author trailer*).

## 3. Export the design tokens into the repo

The scaffold needs every token value as a CSS variable. Today the values exist only in Penpot. They
are explained across the ADRs, but there is no one file holding them. Exporting them once means the
scaffold session doesn't need the Penpot connection.

**Where:** `docs/architecture/tokens/` (new folder). Commit it. Don't reuse the name
`design-tokens.md`: that was the old file ADR-017 superseded.

**How (the user does this in Penpot, preferred):**
1. Open `Collabotask App` and the Tokens panel.
2. Use the panel's menu → **Export**. Penpot gives one JSON file, or a folder or zip with one file
   per set. Keep whatever it produces, as it is.
3. Put the result in `docs/architecture/tokens/`.

**How (fallback, through the Penpot plugin):** if the UI export is missing or unclear, read every set
and both theme groups through `mcp__penpot__execute_code` and return them as JSON. **Return the data
from the call** and write the file on this machine: the plugin's `fetch` can't reach this machine
(ADR-050). Keep the Penpot window beside VS Code, not behind it, or the tab sleeps.

**Check the export before committing it:**
- **301 tokens** in all, matching the Foundations page's catalogue.
- Both theme groups are present: `Theme` (Light / Dark) and `Density` (Fine / Coarse), with their sets.
- References are kept as references (for example `{color.border}`), not flattened to values.
- `color.scrim` is stored as `rgba()` (ADR-034).
- Spot-check a few values against their ADRs, such as `size.drawer-width` 560 (ADR-038),
  `size.auth-column` 560 (ADR-050) and the eight new hues (ADR-052).

**What the scaffold does with it:** it turns the tokens into CSS variables following **ADR-051 §8**.
Only a value that changes with theme or density becomes a CSS variable, and the rest come from
Tailwind's steps. Each ADR's *Code consequence* names the variables it adds. A small script that
generates the CSS from the JSON is optional. Decide that in step 4's plan.

## 4. Scaffold the app zone (the main next step)

The Vite + React SPA comes first; the Astro landing page comes later. The architecture is in
`docs/architecture/frontend-architecture.md` (ADR-011/012/013). **Plan first and wait for the user's
approval before writing code.**

The checklist is **ADR-018 §*Downstream edits* item 6**, plus these from later ADRs:
- Override shadcn's `disabled:opacity-50` (ADR-018).
- Remove `animate-pulse` from shadcn's Skeleton (ADR-029 §6).
- Point Sonner's `--normal-*` variables at `--toast` / `--toast-foreground` (ADR-030 §8). Its
  settings: bottom right, offsets of `--screen-x`, `gap={8}`, `visibleToasts={3}`, `expand`,
  `duration={Infinity}` (ADR-044).
- Restyle shadcn's Input and Button focus rings: a 2px ring with a 2px gap, not `ring-[3px]`, and no
  `bg-transparent` on inputs (ADR-024).
- The five rules in **ADR-051 §8**: map `--accent` / `--secondary` / `--popover-foreground`; build
  variables from Tailwind's steps; only theme- or density-dependent values become CSS variables; one
  `IconButton`; the destructive fill is `#E11D48`.
- axios `timeout: 10000`.
- Confirm Phosphor's import path and default weight, the Tailwind major version, and that the
  self-hosted Poppins carries `tnum` (ADR-026 §6).
- Copy the favicons, the manifest icons and the illustrations from `brand/` into `public/`
  (ADR-049, ADR-050; `frontend-architecture.md` lists them).
- Decide about `.impeccable/` (local Impeccable plugin settings, git-ignored): keep it if its checker
  will run on the real code, otherwise delete it.

**Gather every *Code consequence*:** ADR-017 to ADR-060 each end with what the code must do. Read them
in order before planning. `frontend-architecture.md` already holds the routing, state and component
parts of them.

## 5. The seven backend items: one pass, its own branch

None of them blocks the scaffold. Each must land **before the screen that needs it is built**, not
before it is drawn. The full wording, with file names, is in `CLAUDE.md` › `## Now` › *Seven backend
items are open*. Edit the SRS first where an item says so.

| # | Item | Needed before building |
|---|---|---|
| 1 | `archived` query parameter on `GET /workspace/:id/board` | The Archived list |
| 2 | The four password rules on the server, and a 400 instead of a 500 above bcrypt's 72 bytes | 2.2 Register |
| 3 | A live message when a workspace is deleted (decide the SRS wording first) | 2.5 The board page |
| 4 | Stop an admin from removing the workspace owner (`ErrCannotRemoveOwner`) | The members list |
| 5 | Leaving a board sends `MEMBER_REMOVED` | The members list |
| 6 | `actor_id` on every mutation frame | The teammate name tag |
| 7 | The workspace list carries its boards, and the `board_count` bug is fixed | 2.3 Workspaces |

After item 3, add 2.12's third wording, *This board's workspace was deleted.*, to the design file.

## 6. Optional, no rush

Five backend files fail `gofmt`. Use their own branch; nothing enforces formatting. See
`handoff-integrity-pass-findings.md` › #3.
