import * as React from "react";
import { cn } from "cn";
import { Avatar as AvatarPrimitive } from "radix-ui";
import type { IdentityHue } from "@/shared/identity-hues";

// A person has either a hue (whole IDENTITY_HUES entry) or the neutral look (Muted, Unknown),
// never both (ADR-025, ADR-031, ADR-052).
type AvatarLook =
  { hue: IdentityHue; neutral?: never } | { neutral: true; hue?: never };

// Tailwind has no class for a runtime hex, and React can't tell if the page is Dark (a `.dark`
// class on <html>). So all six colours go in as custom properties and CSS picks the pair.
// inset-ring (the 1px mark ring, ADR-058 §3) is its own shadow layer in Tailwind v4, so it
// stacks under ring-2 ring-background; ring-1 ring-inset would replace that outer ring.
function Avatar({
  className,
  hue,
  neutral,
  style,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root> & AvatarLook) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn(
        "ring-background relative flex size-[var(--avatar)] shrink-0 items-center justify-center overflow-hidden rounded-full text-xs ring-2 select-none",
        neutral
          ? "bg-avatar-neutral text-muted-foreground"
          : "bg-[var(--tint-light)] text-[var(--ink-light)] inset-ring-1 inset-ring-[var(--mark-light)] dark:bg-[var(--tint-dark)] dark:text-[var(--ink-dark)] dark:inset-ring-[var(--mark-dark)]",
        className,
      )}
      style={
        hue
          ? ({
              "--tint-light": hue.light.tint,
              "--tint-dark": hue.dark.tint,
              "--ink-light": hue.light.ink,
              "--ink-dark": hue.dark.ink,
              "--mark-light": hue.light.mark,
              "--mark-dark": hue.dark.mark,
              ...style,
            } as React.CSSProperties)
          : style
      }
      {...props}
    />
  );
}

function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn(
        "aspect-square size-full rounded-full object-cover",
        className,
      )}
      {...props}
    />
  );
}

function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center rounded-full",
        className,
      )}
      {...props}
    />
  );
}

export { Avatar, AvatarImage, AvatarFallback };
