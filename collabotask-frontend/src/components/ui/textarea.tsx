import * as React from "react";
import { cn } from "cn";
import { focusRing } from "@/lib/styles";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      rows={1}
      data-slot="textarea"
      className={cn(
        // text-base below md: iOS Safari zooms into inputs under 16px
        `border-input bg-background placeholder:text-muted-foreground flex field-sizing-content min-h-[var(--control-height)] w-full resize-none rounded-md border px-3 py-[calc(var(--control-padding-y)-1px)] text-base leading-5 md:text-sm ${focusRing} aria-invalid:border-destructive`,
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
