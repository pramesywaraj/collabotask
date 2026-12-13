# ADR-062: `size.list-max-height` Becomes a Variable

- **Status:** Accepted (2026-12-13). Built in step 4 of the scaffold (`collabotask-frontend/src/styles/tokens.css`).
- **Date:** 2026-12-13
- **Scope:** whether the dialog list's height is a CSS variable. It **narrows** these, and nothing else in them:
  - [ADR-051](adr-051-design-review-outcome.md) §8 rule 3's list of tokens that become no variable: `size.list-max-height` leaves it. `spacing.auth-top` and `spacing.baseline-shift` stay on it
  - [ADR-051](adr-051-design-review-outcome.md) §9's code note, which wrote the `calc()` into the dialog list itself: the list reads the variable instead
- **Upstream edits:** none. The PRD, the stories and the SRS give no list a height.

## Context

ADR-051 §5 made a dialog list stop at seven and a half rows, `size.list-max-height` =
`{size.control-height} * 7.5 + {spacing.list-gap} * 7`. Its §8 rule 3 then named the token among the
fixed sizes that become no CSS variable, and §9 wrote the formula for the dialog list's own class:
`max-height: calc(var(--control-height) * 7.5 + 7 * 4px)`.

Step 4.1 of the scaffold plan ([`handoff-app-zone-scaffold.md`](../../handoff/handoff-app-zone-scaffold.md))
made it a variable instead, beside `--workspace-tile-skeleton-height`, as a `base` token whose value
refers to a density token. Writing step 4 turned up the conflict. The user chose the plan's way on
2026-12-13, so the code now differs from an accepted ADR, and this one records why.

## Decision

### 1. `--list-max-height` is a variable

- **`--list-max-height: calc(var(--control-height) * 7.5 + 4px * 7)`**, in `tokens.css`'s block of
  values worked out from others, once. It follows density through `--control-height`, so it needs no
  second value: 298 at Fine, 358 at Coarse.
- **A dialog list reads `max-h-[var(--list-max-height)]`** in place of the formula.
- **`spacing.list-gap` stays no variable.** It is 4 at both densities, so it is written as `4px` inside
  the `calc()`.

### 2. Why

- **It passes rule 3's own test.** Rule 3 is *only values that change with the theme or the density
  become variables*, and this one changes with density, 298 to 358. ADR-051 listed it with the fixed
  sizes, but it isn't fixed.
- **Its twin is already a variable.** [ADR-059](adr-059-workspace-tile-skeleton-height.md) made
  `--workspace-tile-skeleton-height` one for the same reason, citing rule 3: it *follows density through
  `--tile-skeleton-height`*. Treating the two differently would be inconsistent.
- **It gets checked.** As a variable, `pnpm check:tokens` (step 5) compares it with the export's
  arithmetic. Written inside a component's `className`, nothing would.
- **The formula lives in one place.** Every dialog list uses the same name instead of repeating it.

## Options considered

- **ADR-051's way: the `calc()` in the component.** No variable for one component's size, as rule 3
  intends. But the value isn't fixed, it escapes the token check, and the formula would be repeated in
  every list that needs it.

## Downstream edits this ADR requires

1. **ADR-051:** a note on its Status line. Done.
2. **The ADR index:** a line for this ADR. Done.
3. **`handoff-app-zone-scaffold.md`** step 4.1: the table row names this ADR. Done.
4. **`frontend-architecture.md` and ADR-017 §9:** checked; neither mentions `list-max-height`, so
   nothing changes.
