import { cn } from "cn";

// Static on purpose: no pulse, no shimmer (ADR-018 §7, ADR-029).
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        "bg-skeleton h-[var(--skeleton-height)] w-full rounded-lg",
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton };
