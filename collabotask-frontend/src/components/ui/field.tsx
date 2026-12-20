import * as React from "react";
import { cn } from "cn";

import { Label } from "@/components/ui/label";

// shadcn's Field, cut to what the forms use and restyled to ADR-024 and ADR-032 §10.
// react-hook-form needs no wrapper: a form calls register() on the Input and passes
// aria-invalid and aria-describedby (the FieldError's id) itself.

// The fields stack: --field-gap between fields, 16 at Fine and 20 at Coarse (ADR-022).
function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cn("flex w-full flex-col gap-(--field-gap)", className)}
      {...props}
    />
  );
}

// Label, box and message, spacing.field-inner-gap (8) apart (ADR-024 §2.4).
function Field({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="group"
      data-slot="field"
      className={cn("flex w-full flex-col gap-2", className)}
      {...props}
    />
  );
}

function FieldLabel({
  className,
  ...props
}: React.ComponentProps<typeof Label>) {
  return <Label data-slot="field-label" className={className} {...props} />;
}

// type.meta in color.destructive-text (ADR-024 §5). Not role="alert": a failed press moves
// focus to the field, and the input's aria-describedby makes it read this (ADR-032 §8 rule 3).
// Renders nothing without a message, so no space is reserved under a field (ADR-024 §5).
function FieldError({
  className,
  children,
  ...props
}: React.ComponentProps<"p">) {
  if (!children) return null;
  return (
    <p
      data-slot="field-error"
      className={cn("text-destructive-text text-xs", className)}
      {...props}
    >
      {children}
    </p>
  );
}

export { Field, FieldError, FieldGroup, FieldLabel };
