import * as React from "react";
import { cn } from "cn";
import { focusRing } from "@/lib/styles";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        // text-base below md: iOS Safari zooms into inputs under 16px
        `border-input bg-background file:text-foreground placeholder:text-muted-foreground h-[var(--control-height)] w-full min-w-0 rounded-md border px-3 text-base file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium md:text-sm ${focusRing} aria-invalid:border-destructive`,
        className,
      )}
      {...props}
    />
  );
}

export { Input };
