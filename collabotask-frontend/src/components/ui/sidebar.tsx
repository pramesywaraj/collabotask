import * as React from "react";
import { cn } from "cn";
import { Slot } from "radix-ui";

import { IconButton } from "@/components/common/icon-button";
import { useMediaQuery } from "@/hooks/use-media-query";
import { SidebarSimpleIcon } from "@/components/common/icons";
import {
  chromeTransition,
  edgeLadderQuiet,
  focusRing,
  menuRow,
} from "@/lib/styles";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

// Ctrl or ⌘ + \ at every width (ADR-034 §9). It needs a modifier, so it can't fire while you type.
// Not built yet: ignore it during a drag (ADR-034 §9, added 2026-11-21), when the drag-and-drop step has a drag state to ask.
const SIDEBAR_KEYBOARD_SHORTCUT = "\\";
// ADR-034 §4: beside the content from 1024 up, a panel over it below.
// Tailwind's lg exactly, in rem, so the code and every `lg:` class agree at any default text size.
const SIDEBAR_BREAKPOINT = "(min-width: 64rem)";
// The button stays in one spot on screen but is two elements (ADR-034 §5): the column's top row and the app bar's.
const BAR_TRIGGER = '[data-slot="sidebar-inset"] [data-slot="sidebar-trigger"]';
const COLUMN_TRIGGER =
  '[data-slot="sidebar-container"] [data-slot="sidebar-trigger"]';

type SidebarContextProps = {
  state: "expanded" | "collapsed";
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
  // The id the trigger's aria-controls names: the desktop column or the panel, never both at once.
  panelId: string;
};

const SidebarContext = React.createContext<SidebarContextProps | null>(null);

function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.");
  }

  return context;
}

// `open` and `onOpenChange` let the caller own the remembered state (uiStore, step 11); without them it keeps its own.
function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const isMobile = !useMediaQuery(SIDEBAR_BREAKPOINT);
  const panelId = React.useId();
  // It always starts closed below 1024 (ADR-034 §4), and again each time the width crosses 1024.
  const [openMobile, setOpenMobile] = React.useState(false);
  const [wasMobile, setWasMobile] = React.useState(isMobile);
  if (wasMobile !== isMobile) {
    setWasMobile(isMobile);
    setOpenMobile(false);
  }

  const [_open, _setOpen] = React.useState(defaultOpen);
  const open = openProp ?? _open;
  const setOpen = React.useCallback(
    (value: boolean) => {
      if (setOpenProp) {
        setOpenProp(value);
      } else {
        _setOpen(value);
      }
    },
    [setOpenProp],
  );

  // Focus follows the button: hiding makes the column inert, which would drop focus on <body>.
  const handOff = React.useRef<string | null>(null);
  const toggleSidebar = React.useCallback(() => {
    if (isMobile) return setOpenMobile((open) => !open);
    const active = document.activeElement;
    if (open && active?.closest('[data-slot="sidebar-container"]')) {
      handOff.current = BAR_TRIGGER;
    } else if (!open && active?.closest(BAR_TRIGGER)) {
      handOff.current = COLUMN_TRIGGER;
    }
    setOpen(!open);
  }, [isMobile, open, setOpen]);

  React.useEffect(() => {
    const target = handOff.current;
    handOff.current = null;
    if (target) document.querySelector<HTMLElement>(target)?.focus();
  }, [open]);

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.defaultPrevented) return;
      if (
        event.key === SIDEBAR_KEYBOARD_SHORTCUT &&
        (event.metaKey || event.ctrlKey)
      ) {
        // Never from inside another layer (ADR-034 §4); inside its own panel it still closes it.
        const layer = (event.target as Element | null)?.closest?.(
          '[role="dialog"], [role="alertdialog"]',
        );
        if (layer && layer.id !== panelId) return;
        event.preventDefault();
        toggleSidebar();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleSidebar, panelId]);

  const state = open ? "expanded" : "collapsed";

  const contextValue = React.useMemo<SidebarContextProps>(
    () => ({
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar,
      panelId,
    }),
    [
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar,
      panelId,
    ],
  );

  return (
    <SidebarContext.Provider value={contextValue}>
      {/* clip, not hidden: while the sidebar hides, the content is 240px wider and moved right, past the window's edge, and hidden would make this a scroll box. */}
      <div
        data-slot="sidebar-wrapper"
        className={cn("flex min-h-svh w-full overflow-x-clip", className)}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  );
}

// Only these two: below 1024 any other prop would vanish, so none is accepted until one is needed.
function Sidebar({
  className,
  children,
}: Pick<React.ComponentProps<"nav">, "className" | "children">) {
  const { isMobile, state, openMobile, setOpenMobile, panelId } = useSidebar();

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent
          id={panelId}
          side="left"
          showCloseButton={false}
          data-slot="sidebar"
          data-mobile="true"
          aria-describedby={undefined}
          className={cn(
            "bg-sidebar text-sidebar-foreground w-(--sidebar-width) p-0",
            className,
          )}
          // Focus opens on the row you are on (ADR-044 §2); with none current, Radix's default stands.
          onOpenAutoFocus={(event) => {
            const current = (
              event.currentTarget as HTMLElement
            ).querySelector<HTMLElement>('[aria-current="page"]');
            if (current) {
              event.preventDefault();
              current.focus();
            }
          }}
          // No Dialog.Trigger here, so Radix would drop focus on the body. ADR-034 §9 names the button: the one inside SidebarInset.
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            document.querySelector<HTMLElement>(BAR_TRIGGER)?.focus();
          }}
        >
          <SheetTitle className="sr-only">Sidebar</SheetTitle>
          {children}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <div
      className="group text-sidebar-foreground"
      data-state={state}
      data-slot="sidebar"
    >
      {/* Takes its new width in one step; only the column below slides, and SidebarInset glides to match. */}
      <div
        data-slot="sidebar-gap"
        className="relative w-(--sidebar-width) group-data-[state=collapsed]:w-0"
      />
      {/* inert: sliding off screen alone would leave its links in the Tab order (ADR-034 §3). Each ease belongs to the state it moves into. */}
      <nav
        id={panelId}
        aria-label="Sidebar"
        inert={state === "collapsed"}
        data-slot="sidebar-container"
        className={cn(
          "bg-sidebar border-sidebar-border fixed inset-y-0 left-0 z-10 flex h-svh w-(--sidebar-width) flex-col border-r",
          "motion-safe:ease-arrive motion-safe:group-data-[state=collapsed]:ease-leave motion-safe:transition-transform motion-safe:duration-260 motion-safe:group-data-[state=collapsed]:-translate-x-full",
          "motion-reduce:transition-opacity motion-reduce:duration-110 motion-reduce:ease-linear motion-reduce:group-data-[state=collapsed]:opacity-0",
          className,
        )}
      >
        {children}
      </nav>
    </div>
  );
}

function SidebarTrigger({
  className,
  onClick,
  ...props
}: Omit<React.ComponentProps<typeof IconButton>, "aria-label">) {
  const { toggleSidebar, isMobile, open, openMobile, panelId } = useSidebar();
  const shown = isMobile ? openMobile : open;

  return (
    <IconButton
      data-slot="sidebar-trigger"
      aria-label={shown ? "Hide sidebar" : "Show sidebar"}
      aria-expanded={shown}
      aria-controls={panelId}
      aria-keyshortcuts="Control+\ Meta+\"
      className={cn("text-foreground", className)}
      onClick={(event) => {
        onClick?.(event);
        toggleSidebar();
      }}
      {...props}
    >
      <SidebarSimpleIcon />
    </IconButton>
  );
}

// The content glides with the sidebar from 1024 up (ADR-034 §10.10, settled 2026-11-21): it is given its final place at once,
// then slid from where it was with a transform, so no width animates. A layout effect runs before paint, so the jump is never seen.
// Not a CSS keyframe: that would play on every mount, not only on a toggle.
function SidebarInset({ className, ...props }: React.ComponentProps<"main">) {
  const { open, isMobile } = useSidebar();
  const ref = React.useRef<HTMLElement>(null);
  const wasOpen = React.useRef(open);
  const glide = React.useRef<Animation | undefined>(undefined);

  React.useLayoutEffect(() => {
    if (wasOpen.current === open) return;
    wasOpen.current = open;
    if (
      isMobile ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    // The Web Animations API can't read var(), so the width and the ease come from the computed values.
    const root = getComputedStyle(document.documentElement);
    const w = parseFloat(root.getPropertyValue("--sidebar-width"));
    const el = ref.current;
    if (!el) return;
    // A second press mid-glide: start from where the content is now, as the column's own transition does.
    // Read it before cancelling. jsdom has no DOMMatrix and an empty transform, so the guard keeps tests on 0.
    const t = getComputedStyle(el).transform;
    const now = t && t !== "none" ? new DOMMatrix(t).m41 : 0;
    glide.current?.cancel();
    glide.current = el.animate(
      [
        { transform: `translateX(${(open ? -w : w) + now}px)` },
        { transform: "none" },
      ],
      {
        duration: 260,
        easing: root
          .getPropertyValue(open ? "--ease-arrive" : "--ease-leave")
          .trim(),
      },
    );
  }, [open, isMobile]);

  return (
    <main
      ref={ref}
      data-slot="sidebar-inset"
      className={cn(
        "bg-background relative flex min-w-0 flex-1 flex-col",
        className,
      )}
      {...props}
    />
  );
}

// The top row: 56 at both densities, so a literal (ADR-034 §10.1). The caller puts the trigger and the logo in it.
function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      className={cn(
        "border-sidebar-border flex h-14 shrink-0 items-center gap-2 border-b px-4",
        className,
      )}
      {...props}
    />
  );
}

function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      className={cn("border-sidebar-border border-t p-2", className)}
      {...props}
    />
  );
}

function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      className={cn("flex min-h-0 flex-1 flex-col overflow-auto", className)}
      {...props}
    />
  );
}

// p-2 is spacing.sidebar-padding, inside the scroll box so a focus ring has room (ADR-034 §10.9).
function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group"
      className={cn("relative flex w-full min-w-0 flex-col p-2", className)}
      {...props}
    />
  );
}

// px-3 lines it up with the rows' names.
function SidebarGroupLabel({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-label"
      className={cn("text-muted-foreground px-3 text-xs", className)}
      {...props}
    />
  );
}

function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu"
      className={cn("flex flex-col gap-1", className)}
      {...props}
    />
  );
}

function SidebarMenuItem(props: React.ComponentProps<"li">) {
  return <li data-slot="sidebar-menu-item" {...props} />;
}

// The current row: plum text, a plum edge and its own fill (ADR-034 §10.3, ADR-053 §3). Hover and pressed step the edge.
function SidebarMenuButton({
  asChild = false,
  isActive = false,
  className,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean;
  isActive?: boolean;
}) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="sidebar-menu-button"
      data-active={isActive}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        `${menuRow} ${edgeLadderQuiet} w-full overflow-hidden text-left ${focusRing} ${chromeTransition} [&_svg]:text-muted-foreground [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&>span:last-child]:truncate`,
        "data-active:bg-sidebar-current data-active:text-primary data-active:border-primary! data-active:[&_svg]:text-current",
        className,
      )}
      {...props}
    />
  );
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
};
