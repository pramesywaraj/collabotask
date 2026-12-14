import * as React from "react";
import { cn } from "cn";
import { Tabs as TabsPrimitive } from "radix-ui";
import { chromeTransition, focusRing } from "@/lib/styles";

// An underline, not a track (ADR-057 §1); horizontal only. The ?view=archived wiring comes with 2.4.

function Tabs({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex flex-col", className)}
      {...props}
    />
  );
}

// The 1px rule under the row. Not items-center: the tabs overlap it by 1px (see TabsTrigger), and centring would split that.
function TabsList({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn("border-border flex gap-6 border-b", className)}
      {...props}
    />
  );
}

// A tab has no edge (ADR-057 §1): hover and pressed turn the words foreground. The current tab keeps foreground words
// and a 2px plum `border-b-2` (ADR-036). `-mb-px` lets that border sit over the row's rule instead of 1px above it.
function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        `text-muted-foreground hover:text-foreground active:text-foreground data-active:text-foreground data-active:border-primary -mb-px inline-flex h-[var(--control-height)] items-center border-b-2 border-transparent text-sm font-medium whitespace-nowrap ${focusRing} ${chromeTransition}`,
        className,
      )}
      {...props}
    />
  );
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn(`flex-1 ${focusRing}`, className)}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
