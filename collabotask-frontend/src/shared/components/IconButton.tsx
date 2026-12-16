import type { ComponentProps } from "react";
import { cn } from "cn";
import { chromeTransition, edgeLadderQuiet, focusRing } from "@/lib/styles";

type IconButtonProps = Omit<ComponentProps<"button">, "aria-label"> & {
  "aria-label": string;
};

// The icon is the child. No fill at rest (ADR-051 §8 rule 4).
export default function IconButton({ className, ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        `text-muted-foreground inline-flex size-[var(--target-min)] items-center justify-center rounded-md ${edgeLadderQuiet} ${focusRing} ${chromeTransition} [&_svg]:size-4`,
        className,
      )}
      {...props}
    />
  );
}
