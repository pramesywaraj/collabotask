import { Toaster as Sonner, type ToasterProps } from "sonner";
import { chromeTransition, edgeLadderQuiet, focusRing } from "@/lib/styles";
import { XIcon } from "@/components/common/icons";

// Only call plain toast("…"), never toast.error(…) and the like: those bring Sonner's own
// icon back, and a toast has no icon and no hue (ADR-030 §3).
const Toaster = ({ ...props }: ToasterProps) => (
  <Sonner
    position="bottom-right"
    offset={16}
    mobileOffset={16}
    gap={8}
    visibleToasts={3}
    expand
    duration={Infinity}
    closeButton
    icons={{ close: <XIcon className="size-4" /> }}
    style={
      {
        "--normal-bg": "var(--toast)",
        "--normal-text": "var(--toast-foreground)",
        "--normal-border": "var(--toast)",
      } as React.CSSProperties
    }
    toastOptions={{
      unstyled: true,
      classNames: {
        toast:
          "flex w-[min(358px,calc(100vw-32px))] items-center gap-2 rounded-lg bg-[var(--normal-bg)] p-3 text-sm text-[var(--normal-text)] shadow-overlay",
        content: "flex-1",
        closeButton: `order-last flex size-[var(--target-min)] shrink-0 cursor-pointer items-center justify-center rounded-md ${edgeLadderQuiet} ${focusRing} ${chromeTransition}`,
      },
    }}
    {...props}
  />
);

export { Toaster };
