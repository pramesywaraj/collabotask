import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Slot } from "radix-ui";
import { CircleNotchIcon } from "@/components/common/icons";
import {
  chromeTransition,
  edgeLadder,
  edgeLadderQuiet,
  focusRing,
} from "@/lib/styles";

const buttonVariants = cva(
  `inline-flex h-[var(--control-height)] shrink-0 items-center justify-center gap-2 rounded-md border border-transparent px-3 text-sm whitespace-nowrap select-none ${focusRing} ${chromeTransition} [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`,
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-hover",
        outline: `bg-background ${edgeLadder}`,
        ghost: edgeLadderQuiet,
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive-hover active:bg-destructive-hover",
      },
      // busy and notSatisfied come after variant so cn lets them win the fill
      busy: { true: "" },
      notSatisfied: {
        true: "border-border bg-muted text-muted-foreground hover:bg-muted active:bg-muted",
      },
    },
    compoundVariants: [
      {
        variant: ["default", "outline", "ghost"],
        busy: true,
        class:
          "border-transparent bg-primary-subtle text-primary-subtle-foreground hover:border-transparent hover:bg-primary-subtle active:border-transparent active:bg-primary-subtle",
      },
      {
        variant: "destructive",
        busy: true,
        class:
          "bg-destructive-subtle text-destructive-subtle-foreground hover:bg-destructive-subtle active:bg-destructive-subtle",
      },
    ],
    defaultVariants: { variant: "default" },
  },
);

type ButtonProps = React.ComponentProps<"button"> &
  Pick<VariantProps<typeof buttonVariants>, "variant"> & {
    asChild?: boolean;
    busy?: boolean;
    notSatisfied?: boolean;
  };

// Never `disabled` (ADR-018 §5): busy ignores presses itself, so a busy submit can't submit.
function Button({
  className,
  variant = "default",
  asChild = false,
  busy = false,
  notSatisfied = false,
  onClick,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      aria-busy={busy || undefined}
      className={cn(buttonVariants({ variant, busy, notSatisfied, className }))}
      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
        if (busy) {
          e.preventDefault();
          return;
        }
        onClick?.(e);
      }}
      {...props}
    >
      {/* Slot takes exactly one child, so asChild gets no spinner and no sibling. */}
      {asChild ? (
        children
      ) : (
        <>
          {busy && (
            <CircleNotchIcon
              aria-hidden="true"
              className="animate-spin motion-reduce:hidden"
            />
          )}
          {children}
        </>
      )}
    </Comp>
  );
}

export { Button, buttonVariants };
