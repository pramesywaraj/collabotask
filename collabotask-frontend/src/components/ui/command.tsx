import * as React from "react";
import { Command as CommandPrimitive } from "cmdk";
import { cn } from "cn";
import { MagnifyingGlassIcon } from "@/components/common/icons";
import { chromeTransition, focusRing, menuRow } from "@/lib/styles";

// Only what ADR-041 §11 uses, the assignee list's filter: no dialog (the pickers are in the flow, not popovers, §17), groups, separators or shortcuts.
// The picker brings the surface (the menu's, laid in the flow, §6), so the Command has none of its own.

function Command({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn("flex w-full flex-col gap-1", className)}
      {...props}
    />
  );
}

// Input's look (ADR-024 §4), with the magnifier before the text. Same text-base below md as Input (iOS zoom).
function CommandInput({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div data-slot="command-input-wrapper" className="relative">
      <MagnifyingGlassIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(
          `border-input bg-background placeholder:text-muted-foreground h-[var(--control-height)] w-full min-w-0 rounded-md border pr-3 pl-9 text-base md:text-sm ${focusRing}`,
          className,
        )}
        {...props}
      />
    </div>
  );
}

// -m-1 p-1: room inside the scroll box for the current row's ring (ADR-051 §9), which it would clip; the rows don't move.
// Rows 4 apart, as the menu's. cmdk puts them in a sizer div inside the list.
function CommandList({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn(
        "-m-1 overflow-x-hidden overflow-y-auto p-1 outline-hidden [&_[cmdk-list-sizer]]:flex [&_[cmdk-list-sizer]]:flex-col [&_[cmdk-list-sizer]]:gap-1",
        className,
      )}
      {...props}
    />
  );
}

function CommandEmpty({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn(
        "text-muted-foreground flex h-[var(--control-height)] items-center px-3 text-sm",
        className,
      )}
      {...props}
    />
  );
}

// cmdk's `data-selected` / aria-selected means the keyboard's highlight, not the chosen row: it takes the ladder's hover step.
// The chosen row (the current assignee) is `current`, plum text and edge, and beats the highlight's edge (`!`).
// Focus stays in the input, so a row has no focus-visible ring. The highlighted current row wears the ring outside its
// plum edge anyway (ADR-051 §9), under the highlight instead of focus-visible.
function CommandItem({
  className,
  current,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Item> & { current?: boolean }) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      data-current={current || undefined}
      className={cn(
        `active:border-border-pressed data-[selected=true]:border-border-hover data-[selected=true]:active:border-border-pressed data-current:border-primary! data-current:text-primary data-[selected=true]:data-current:ring-ring data-[selected=true]:data-current:ring-offset-background data-[selected=true]:data-current:ring-2 data-[selected=true]:data-current:ring-offset-2 ${menuRow} ${chromeTransition} [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`,
        className,
      )}
      {...props}
    />
  );
}

export { Command, CommandInput, CommandList, CommandEmpty, CommandItem };
