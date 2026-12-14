import * as React from "react";
import { cn } from "cn";
import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui";
import {
  chromeTransition,
  focusRing,
  overlaySurface,
  popFade,
} from "@/lib/styles";

// Only what ADR-040 uses: no separators (A12), checkbox, radio, shortcut or submenu items; `shadcn add` brings them back.

function DropdownMenu({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />;
}

function DropdownMenuTrigger({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  return (
    <DropdownMenuPrimitive.Trigger
      data-slot="dropdown-menu-trigger"
      {...props}
    />
  );
}

// ADR-040 §2, §15: 224 wide plus its 1px edge outside it (226), 4 inside, rows 4 apart, 4 below the trigger.
function DropdownMenuContent({
  className,
  align = "end",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        align={align}
        className={cn(
          `z-50 flex max-h-(--radix-dropdown-menu-content-available-height) w-[226px] flex-col gap-1 overflow-y-auto rounded-lg p-1 outline-hidden ${overlaySurface} ${popFade}`,
          className,
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
}

function DropdownMenuGroup({
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Group>) {
  return (
    <DropdownMenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
  );
}

// The edge ladder on Radix's highlight, not :hover (it highlights on pointer move, and a resting pointer would
// otherwise show a second edge); pressed stacks on it, or the highlight rule would win. `destructive` is rose (ADR-040 §3).
function DropdownMenuItem({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  variant?: "default" | "destructive";
}) {
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-variant={variant}
      className={cn(
        `active:border-border-pressed data-highlighted:border-border-hover data-highlighted:active:border-border-pressed data-[variant=destructive]:text-destructive-text relative flex h-[var(--control-height)] cursor-default items-center gap-2 rounded-md border border-transparent px-3 text-sm select-none ${focusRing} ${chromeTransition} [&_svg]:text-muted-foreground data-[variant=destructive]:[&_svg]:text-destructive-text [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`,
        className,
      )}
      {...props}
    />
  );
}

function DropdownMenuLabel({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Label>) {
  return (
    <DropdownMenuPrimitive.Label
      data-slot="dropdown-menu-label"
      className={cn("text-muted-foreground px-3 py-1.5 text-xs", className)}
      {...props}
    />
  );
}

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
};
