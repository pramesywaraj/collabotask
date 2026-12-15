// outline-hidden, not outline-none: the ring is a box-shadow, which forced-colours mode drops; the outline stays there.
export const focusRing =
  "outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
export const edgeLadder =
  "border border-border hover:border-border-hover active:border-border-pressed";
// Ghost and IconButton have no edge at rest (ADR-053, ADR-051 §8 rule 4); the ladder starts on hover.
export const edgeLadderQuiet =
  "border border-transparent hover:border-border-hover active:border-border-pressed";
// ADR-018 §8 containers: 260ms on --ease-arrive in and --ease-leave out; reduced motion is a 110ms linear fade, so slides go under motion-safe:.
export const containerMotion =
  "data-open:animate-in data-closed:animate-out motion-safe:duration-260 motion-safe:data-open:ease-arrive motion-safe:data-closed:ease-leave motion-reduce:duration-110 motion-reduce:ease-linear";
export const containerFade = `data-open:fade-in-0 data-closed:fade-out-0 ${containerMotion}`;
// Menus and popovers aren't containers in ADR-018 §8, so they take the chrome row's 120ms linear, fade only.
export const popFade =
  "duration-120 ease-linear data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0";
// The menu's row: DropdownMenuItem, SelectItem, CommandItem and SidebarMenuButton (ADR-040 §15, ADR-041 §17, ADR-034 §10.9). Each adds its own state classes.
export const menuRow =
  "relative flex h-[var(--control-height)] shrink-0 cursor-default items-center gap-2 rounded-md border border-transparent px-3 text-sm select-none";
// Menus, popovers and dialogs (ADR-040 §2, §7); sheets build their own edge.
export const overlaySurface =
  "border border-border bg-popover text-popover-foreground shadow-overlay";
// Behind a dialog, alert dialog or sheet: --scrim, never a blur (ADR-034 §10.8, ADR-040 §15).
export const scrimOverlay = `bg-scrim fixed inset-0 z-50 ${containerFade}`;
// The form dialog and the confirmation are one shape (ADR-042 §1). 448 plus its 1px edge (450), so a 400 form fits (ADR-040 §7); 15px each side on a phone (16, less the 1px edge).
export const dialogSurface = `fixed top-1/2 left-1/2 z-50 grid w-[min(450px,calc(100vw-30px))] -translate-x-1/2 -translate-y-1/2 gap-6 rounded-lg p-6 text-sm outline-hidden ${overlaySurface} ${containerFade}`;
// ADR-018 §8 chrome row: hover, pressed, edge and fill take 120ms linear, also under motion-reduce. No box-shadow: the focus ring appears at once.
export const chromeTransition =
  "transition-[color,background-color,border-color] duration-120 ease-linear";
