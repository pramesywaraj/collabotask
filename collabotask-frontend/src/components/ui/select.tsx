import * as React from "react";
import { cn } from "cn";
import { Select as SelectPrimitive } from "radix-ui";
import { CaretUpDownIcon } from "@/components/common/icons";
import {
  chromeTransition,
  focusRing,
  menuRow,
  overlaySurface,
  popFade,
} from "@/lib/styles";

// Only what ADR-041 uses: no groups, labels or separators (ADR-040 A12), no scroll buttons (no ADR draws them; the list still scrolls), no sizes.

function Select({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root data-slot="select" {...props} />;
}

function SelectValue({
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />;
}

// Input's look (ADR-024 §4) with the caret every field that opens something carries (ADR-041 §8).
function SelectTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger>) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={cn(
        `border-input bg-background data-placeholder:text-muted-foreground aria-invalid:border-destructive flex h-[var(--control-height)] w-full items-center justify-between gap-2 rounded-md border px-3 text-sm whitespace-nowrap ${focusRing} *:data-[slot=select-value]:line-clamp-1 [&_svg]:pointer-events-none [&_svg]:shrink-0`,
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <CaretUpDownIcon className="text-muted-foreground size-4" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

// The menu's surface, 4 below the trigger like the menus (ADR-040 §2), as wide as the trigger at least.
function SelectContent({
  className,
  children,
  position = "popper",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        position={position}
        sideOffset={sideOffset}
        className={cn(
          `relative z-50 max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) overflow-x-hidden overflow-y-auto rounded-lg ${overlaySurface} ${popFade}`,
          className,
        )}
        {...props}
      >
        {/* The 4px padding is on the viewport, which clips: on the content the focus ring was cut at the sides. */}
        <SelectPrimitive.Viewport className="flex flex-col gap-1 p-1">
          {children}
        </SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

// The menu's row (see DropdownMenuItem). The chosen item is plum text and a plum edge, with no tick (ADR-041 §7).
// Radix highlights the chosen item when the list opens, so its plum edge is `!`: it must beat the highlight's edge.
function SelectItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        `active:border-border-pressed data-highlighted:border-border-hover data-highlighted:active:border-border-pressed data-[state=checked]:border-primary! data-[state=checked]:text-primary ${menuRow} w-full ${focusRing} ${chromeTransition} [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`,
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  );
}

export { Select, SelectContent, SelectItem, SelectTrigger, SelectValue };
