# ADR-059: The Height of 2.3's Loading Blocks

- **Status:** Accepted (2026-12-07). Drawn on *2.3 Workspaces — cold load* and in the Foundations catalogue.
- **Date:** 2026-12-07
- **Scope:** how tall 2.3's cold-load blocks are, now that a workspace tile has a row of its boards' marks. It **narrows** these, and nothing else in them:
  - [ADR-033](adr-033-workspace-screens.md) §7's cold load (19): *a block is a tile with no action*, `size.tile-skeleton-height`. That still holds on 2.4, not on 2.3
  - [ADR-053](adr-053-the-board-in-its-colour.md) §6's tile height with the marks row: **108 at Fine, not 104**. The tile's rows are `spacing.tile-row-gap` 8 apart, not `spacing.list-gap` 4, so the row adds 8 + 16. 4 is the gap between the marks, inside the row
- **Upstream edits:** none. The PRD, the stories and the SRS give no loading block a size.

## Context

Step 8 of the second design review rolled out the `Workspaces` page (session 11). A workspace tile on 2.3 gained a row of its boards' marks under its counts (ADR-053 §6), so it grew from 84 to 108 at Fine. The cold-load blocks stayed at `size.tile-skeleton-height`, 84, the height of a tile with no action. So the grid would grow 24 the moment the workspaces arrived, which is the jump a loading block exists to prevent ([ADR-029](adr-029-skeleton-block.md)). The session left it open, and the user asked for the token.

## Decision

### 1. `size.workspace-tile-skeleton-height`, by rule

- **One token in `base`**, stored as `{size.tile-skeleton-height} + {spacing.tile-row-gap} + {size.icon}`: a tile with no action, plus the gap to the marks row, plus a mark.
- **It resolves to 108 at Fine and 112 at Coarse**, read from Penpot after switching Density to Coarse and back.
- **It is a rule, not two numbers**, as `size.dialog-width` is. If the tile's height or the mark's size changes, the block follows.
- **2.3's blocks bind it.** 2.4's keep `size.tile-skeleton-height`, since a board tile has no marks row.
- **A workspace with no boards** shows no marks row (ADR-053 §6), so its tile is 84. A block can't know that before the list arrives, and most workspaces have boards, so the block takes the taller height.

The catalogue is **301**, and the file holds 340 until the 39 retiring tokens go.

### 2. The code

- **`--workspace-tile-skeleton-height: calc(var(--tile-skeleton-height) + var(--tile-row-gap) + 16px)`** joins ADR-017 §9 beside `--tile-skeleton-height`. It follows density through `--tile-skeleton-height`, so it needs no second value (ADR-051 §8 rule 3).
- 2.3's cold load renders its blocks at it; 2.4's at `--tile-skeleton-height`.

## Options considered

- **Leave 84.** The grid jumps 24 on load, on the screen that opens the app.
- **Raise `size.tile-skeleton-height`** for both screens. 2.4's blocks would then be 24 taller than its tiles.
- **Two typed numbers in the density sets**, 108 and 112. They would have to be changed by hand when the tile does.

## Downstream edits this ADR requires

1. **design-file-inventory.md** §7.2: the token count and the `Workspaces` row. Done.
2. **Penpot:** the token, the five blocks on *2.3 Workspaces — cold load*, and a row in the Foundations `base` table (*base · 61*, *301 tokens*). Done.
3. **ADR-033 and ADR-053**: annotate their Status lines.
