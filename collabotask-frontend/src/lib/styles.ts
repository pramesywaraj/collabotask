// outline-hidden, not outline-none: the ring is a box-shadow, which forced-colours mode drops; the outline stays there.
export const focusRing =
  "outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
export const edgeLadder =
  "border border-border hover:border-border-hover active:border-border-pressed";
// Ghost and IconButton have no edge at rest (ADR-053, ADR-051 §8 rule 4); the ladder starts on hover.
export const edgeLadderQuiet =
  "border border-transparent hover:border-border-hover active:border-border-pressed";
