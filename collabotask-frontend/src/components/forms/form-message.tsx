import * as React from "react";
import { cn } from "cn";

// A failure of the whole form: one line of type.body in color.destructive-text, between the
// last field and the button, announced as an alert (ADR-032 §1, §10). Renders nothing
// without a message, so it takes no room until a press fails.
function FormMessage({
  className,
  children,
  ...props
}: React.ComponentProps<"p">) {
  if (!children) return null;
  return (
    <p
      role="alert"
      data-slot="form-message"
      className={cn("text-destructive-text text-sm", className)}
      {...props}
    >
      {children}
    </p>
  );
}

export { FormMessage };
