import * as React from "react";
import { cn } from "cn";
import { Dialog as SheetPrimitive } from "radix-ui";
import { IconButton } from "@/components/common/icon-button";
import { XIcon } from "@/components/common/icons";
import { containerMotion, scrimOverlay } from "@/lib/styles";

function Sheet({ ...props }: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />;
}

function SheetTrigger({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
}

function SheetClose({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />;
}

function SheetOverlay({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      className={cn(scrimOverlay, className)}
      {...props}
    />
  );
}

// Not overlaySurface: its all-round border and shadow can't be undone by a later class. Left and right: the caller sets the width.
// None scrolls itself, so the × and the head stay put (ADR-041 §15, ADR-042 §2). Slides are motion-safe only (ADR-018 §8).
const edge = "border-border shadow-overlay";
const sides = {
  // The phone menus (ADR-040 §9): docked to the bottom, top corners rounded, a top edge.
  bottom: `inset-x-0 bottom-0 max-h-dvh rounded-t-lg border-t ${edge} motion-safe:data-open:slide-in-from-bottom-full motion-safe:data-closed:slide-out-to-bottom-full`,
  left: `inset-y-0 left-0 h-full border-r ${edge} motion-safe:data-open:slide-in-from-left-full motion-safe:data-closed:slide-out-to-left-full`,
  right: `inset-y-0 right-0 h-full border-l ${edge} motion-safe:data-open:slide-in-from-right-full motion-safe:data-closed:slide-out-to-right-full`,
  // The phone's forms (ADR-042 §2): the whole screen, no edge, no shadow, rising from the bottom.
  full: "inset-0 h-dvh motion-safe:data-open:slide-in-from-bottom-full motion-safe:data-closed:slide-out-to-bottom-full",
};

// The × sits at the head's first line, 16 in; SheetHeader keeps its title clear of it.
function SheetContent({
  className,
  children,
  side = "bottom",
  showCloseButton = true,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & {
  side?: keyof typeof sides;
  showCloseButton?: boolean;
}) {
  return (
    <SheetPrimitive.Portal>
      <SheetOverlay />
      <SheetPrimitive.Content
        data-slot="sheet-content"
        className={cn(
          `bg-popover text-popover-foreground motion-reduce:data-open:fade-in-0 motion-reduce:data-closed:fade-out-0 fixed z-50 flex flex-col text-sm outline-hidden ${containerMotion}`,
          sides[side],
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close data-slot="sheet-close" asChild>
            <IconButton
              aria-label="Close"
              className="text-foreground absolute top-4 right-4"
            >
              <XIcon />
            </IconButton>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  );
}

// 16 in (spacing.screen-x), and tall enough for the × beside it, with the title centred on it.
function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn(
        "box-content flex min-h-[var(--target-min)] flex-col justify-center gap-2 p-4 pr-[calc(16px+var(--target-min)+8px)]",
        className,
      )}
      {...props}
    />
  );
}

// Scrolls between the head and the foot. px-4 is a form's 16 (ADR-042 §2); a menu sheet passes px-1 so its rows' words sit 16 in (ADR-040 §2).
function SheetBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-body"
      className={cn("min-h-0 flex-1 overflow-y-auto px-4", className)}
      {...props}
    />
  );
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  );
}

// Muted body text is the menu head's name (ADR-040 §9); a form's title (ADR-042 §2) passes its own className.
function SheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  );
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  );
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetBody,
  SheetFooter,
  SheetTitle,
  SheetDescription,
};
