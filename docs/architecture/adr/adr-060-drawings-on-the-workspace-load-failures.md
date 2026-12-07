# ADR-060: A Drawing on 2.3's and 2.4's Load Failures

- **Status:** Accepted (2026-12-08). Drawn on *2.3 Workspaces — load failed* and *2.4 Workspace detail — load failed*.
- **Date:** 2026-12-08
- **Scope:** what 2.3 and 2.4 show when their list doesn't load. It **supersedes** or **narrows** these, and nothing else in them:
  - [ADR-033](adr-033-workspace-screens.md) §10's *Load failed (22)*: one sentence and *Try again* in one row, with no drawing. The wordings stand
  - [ADR-038](adr-038-board-states-group-d.md) §11's *2.4's own load failure is unchanged*
  - [ADR-055](adr-055-the-state-drawings-and-their-shape.md) §1's table: `didnt-load.svg` is also on 2.3's and 2.4's load failures, not only on 2.11
- **Upstream edits:** none. The PRD, the stories and the SRS give no failure screen a look.

## Context

After the `Workspaces` page was rolled out (step 8 of the second design review), the user asked why *2.4 Workspace detail — load failed* had no drawing. It never had one. ADR-033 §10 made the workspace screens' failures a single row in the grid's place. ADR-038 §11 gave 2.11 a drawing and kept 2.4's row as it was. The reason was that on 2.4 only the list fails, so a large drawing could read as the whole page failing. On 2.3 nearly the whole page is the list.

I recommended keeping 2.4's row and adding the drawing to 2.3 only if it should match 2.11. **The user chose the drawing on both.**

## Decision

### 1. Both use 2.11's stack

- **The `DidntLoad` drawing** (`didnt-load.svg`, ADR-055), the same one as 2.11, at 288 × 192.
- **The sentence becomes the title**: `type.title` in `color.title`, as on 2.11. It reads *Your workspaces didn’t load.* on 2.3 and *This workspace’s boards didn’t load.* on 2.4 (ADR-033 §10's wordings).
- **Then the Outline *Try again***, `spacing.section-gap` below.
- **No second sentence.** 2.11 has none either: *Try again* is all there is to say.

### 2. Where it sits

- **In the list's place, centred across it**, under the heading on 2.3 and under the tabs on 2.4, with `spacing.section-gap` above and below. That is where the empty stacks sit (ADR-057 §4), so an empty list and a failed one sit in the same place.
- **The heading, its buttons, the sidebar and the tabs stay.** Only the list failed, and they still work.
- **On 2.4 the sidebar's own failure** (ADR-035, *Your boards didn’t load.* in rose) can show at the same time. They are two requests and two failures, each with its own *Try again*.

### 3. The code

- 2.3's and 2.4's list areas render the same state stack as 2.11, with the `DidntLoad` drawing, the title and *Try again*. No CSS variable is added.

## Options considered

- **Keep both rows** (ADR-033 §10). Quiet, and true to a partial failure, but it left the failure on the app's first screen as the plainest thing on it.
- **A drawing on 2.3 only**, my recommendation. On 2.3 the list is nearly the whole page; on 2.4 the heading and the tabs still work.
- **A drawing on both.** **Chosen**, the user's call: every failure that takes a screen's content looks the same.

## Downstream edits this ADR requires

1. **Annotate the Status lines** of ADR-033, ADR-038 and ADR-055. Done.
2. **design-file-inventory.md** §7.2, the `Workspaces` row. Done.
3. **Penpot:** both boards. Done.
