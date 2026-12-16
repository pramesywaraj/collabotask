import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "./dialog";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "./sidebar";

// The overlay sits under body's pointer-events: none while a modal is open, so the check is off.
const setup = () => userEvent.setup({ pointerEventsCheck: 0 });

// Only the width query and the reduced-motion query are asked. setWide fires the change event, as a resize does.
function stubMedia({
  wide,
  reduced = false,
}: {
  wide: boolean;
  reduced?: boolean;
}) {
  let isWide = wide;
  const listeners = new Set<() => void>();
  vi.stubGlobal("matchMedia", (query: string) => ({
    get matches() {
      return query.includes("min-width") ? isWide : reduced;
    },
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  }));
  return {
    setWide(value: boolean) {
      isWide = value;
      act(() => listeners.forEach((fn) => fn()));
    },
  };
}

// `bar` adds the app bar's own trigger, the one that is on screen while the panel is closed.
function App({
  bar,
  ...props
}: React.ComponentProps<typeof SidebarProvider> & { bar?: boolean }) {
  return (
    <SidebarProvider {...props}>
      <Sidebar>
        <SidebarHeader>
          <SidebarTrigger />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton>Roadmap</SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton isActive>Q3 Launch Plan</SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        {bar && <SidebarTrigger />}
        content
      </SidebarInset>
    </SidebarProvider>
  );
}

const columnTrigger = () =>
  document.querySelector<HTMLElement>(
    '[data-slot="sidebar-container"] [data-slot="sidebar-trigger"]',
  )!;
const barTrigger = () =>
  document.querySelector<HTMLElement>(
    '[data-slot="sidebar-inset"] [data-slot="sidebar-trigger"]',
  )!;

describe("Sidebar, from 1024 up", () => {
  // jsdom has no Web Animations API; each call returns a handle with a cancel, as the real one does.
  const animate = vi.fn<(...args: unknown[]) => { cancel: () => void }>(() => ({
    cancel: vi.fn(),
  }));
  let originalAnimate: unknown;
  beforeEach(() => {
    stubMedia({ wide: true });
    originalAnimate = HTMLElement.prototype.animate;
    HTMLElement.prototype.animate =
      animate as unknown as HTMLElement["animate"];
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    animate.mockClear();
    HTMLElement.prototype.animate = originalAnimate as HTMLElement["animate"];
  });

  it("toggles on Ctrl+\\ and on ⌘+\\, and the trigger follows", async () => {
    const user = setup();
    render(<App />);
    const trigger = screen.getByRole("button", { name: "Hide sidebar" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveAttribute("aria-keyshortcuts", "Control+\\ Meta+\\");

    await user.keyboard("{Control>}\\{/Control}");
    expect(
      screen.getByRole("button", { name: "Show sidebar", hidden: true }),
    ).toHaveAttribute("aria-expanded", "false");

    await user.keyboard("{Meta>}\\{/Meta}");
    expect(
      screen.getByRole("button", { name: "Hide sidebar" }),
    ).toHaveAttribute("aria-expanded", "true");
  });

  it("marks the column inert when collapsed", async () => {
    const user = setup();
    render(<App />);
    const nav = screen.getByRole("navigation", { name: "Sidebar" });
    expect(nav).not.toHaveAttribute("inert");
    await user.keyboard("{Control>}\\{/Control}");
    expect(nav).toHaveAttribute("inert");
  });

  it("aria-controls names the column, and the current row has aria-current", () => {
    render(<App />);
    const id = screen
      .getByRole("button", { name: "Hide sidebar" })
      .getAttribute("aria-controls");
    expect(document.getElementById(id!)).toBe(
      screen.getByRole("navigation", { name: "Sidebar" }),
    );
    expect(
      screen.getByRole("button", { name: "Q3 Launch Plan" }),
    ).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Roadmap" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("when controlled, the shortcut asks the owner instead of changing itself", async () => {
    const user = setup();
    const onOpenChange = vi.fn();
    render(<App open onOpenChange={onOpenChange} />);
    await user.keyboard("{Control>}\\{/Control}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(
      screen.getByRole("navigation", { name: "Sidebar" }),
    ).not.toHaveAttribute("inert");
  });

  it("ignores a held key", () => {
    render(<App />);
    fireEvent.keyDown(window, { key: "\\", ctrlKey: true, repeat: true });
    expect(screen.getByRole("button", { name: "Hide sidebar" })).toBeVisible();
    fireEvent.keyDown(window, { key: "\\", ctrlKey: true });
    expect(
      screen.getByRole("button", { name: "Show sidebar", hidden: true }),
    ).toBeInTheDocument();
  });

  it("glides the content from where it was, restarts from where it is, and skips reduced motion", async () => {
    // jsdom can't read the :root variables, so the three the glide asks for are given here.
    const vars: Record<string, string> = {
      "--sidebar-width": "240px",
      "--ease-arrive": " ease-arrive-stub ",
      "--ease-leave": " ease-leave-stub ",
    };
    const real = window.getComputedStyle;
    vi.spyOn(window, "getComputedStyle").mockImplementation((el, pseudo) =>
      el === document.documentElement
        ? ({
            getPropertyValue: (name: string) => vars[name] ?? "",
          } as CSSStyleDeclaration)
        : real(el, pseudo),
    );
    const user = setup();
    render(<App />);
    expect(animate).not.toHaveBeenCalled();

    // Hiding: the content is already in its final place, 240px left of where it was.
    await user.keyboard("{Control>}\\{/Control}");
    expect(animate).toHaveBeenCalledTimes(1);
    const [hideFrames, hideTiming] = animate.mock.calls[0] as [
      Keyframe[],
      KeyframeAnimationOptions,
    ];
    expect(hideFrames).toEqual([
      { transform: "translateX(240px)" },
      { transform: "none" },
    ]);
    expect(hideTiming).toMatchObject({
      duration: 260,
      easing: "ease-leave-stub",
    });

    // Showing: the other way, on the other ease, and the unfinished glide is cancelled.
    await user.keyboard("{Control>}\\{/Control}");
    const [showFrames, showTiming] = animate.mock.calls[1] as [
      Keyframe[],
      KeyframeAnimationOptions,
    ];
    expect(showFrames[0]).toEqual({ transform: "translateX(-240px)" });
    expect(showTiming.easing).toBe("ease-arrive-stub");
    expect(animate.mock.results[0].value.cancel).toHaveBeenCalledTimes(1);

    vi.unstubAllGlobals();
    stubMedia({ wide: true, reduced: true });
    await user.keyboard("{Control>}\\{/Control}");
    expect(animate).toHaveBeenCalledTimes(2);
  });

  it("hiding from the column's button hands focus to the bar's", async () => {
    const user = setup();
    render(<App bar />);
    act(() => columnTrigger().focus());
    await user.keyboard("{Enter}");
    expect(barTrigger()).toHaveFocus();
  });

  it("showing from the bar's button hands focus to the column's", async () => {
    const user = setup();
    render(<App bar defaultOpen={false} />);
    act(() => barTrigger().focus());
    await user.keyboard("{Enter}");
    expect(columnTrigger()).toHaveFocus();
  });

  it("Ctrl+\\ from a row hands focus to the bar's button", async () => {
    const user = setup();
    render(<App bar />);
    act(() => screen.getByRole("button", { name: "Roadmap" }).focus());
    await user.keyboard("{Control>}\\{/Control}");
    expect(barTrigger()).toHaveFocus();
  });
});

describe("Sidebar, below 1024", () => {
  beforeEach(() => stubMedia({ wide: false }));
  afterEach(() => vi.unstubAllGlobals());

  it("opens a dialog named Sidebar, focuses the current row, and Escape returns focus to the bar's button", async () => {
    const user = setup();
    render(<App bar />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    const trigger = screen.getByRole("button", { name: "Show sidebar" });
    await user.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Sidebar" });
    expect(dialog).toBeInTheDocument();
    // The panel is where aria-controls points while it is open.
    expect(
      document.getElementById(trigger.getAttribute("aria-controls")!),
    ).toBe(dialog);
    expect(
      screen.getByRole("button", { name: "Q3 Launch Plan" }),
    ).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(barTrigger()).toHaveFocus();
  });

  it("returns focus to the bar's button after the shortcut opened the panel", async () => {
    const user = setup();
    render(<App bar />);
    await user.keyboard("{Control>}\\{/Control}");
    expect(screen.getByRole("dialog", { name: "Sidebar" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(barTrigger()).toHaveFocus();
  });

  it("closes from inside its own panel on Ctrl+\\", async () => {
    const user = setup();
    render(<App bar />);
    await user.keyboard("{Control>}\\{/Control}");
    expect(screen.getByRole("dialog", { name: "Sidebar" })).toBeInTheDocument();
    await user.keyboard("{Control>}\\{/Control}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("never opens from inside another layer", async () => {
    const user = setup();
    render(
      <>
        <App bar />
        <Dialog open>
          <DialogContent>
            <DialogTitle>Other</DialogTitle>
            <DialogDescription>Another layer</DialogDescription>
            <button>Inside</button>
          </DialogContent>
        </Dialog>
      </>,
    );
    act(() => screen.getByRole("button", { name: "Inside" }).focus());
    await user.keyboard("{Control>}\\{/Control}");
    expect(screen.getByRole("dialog", { name: "Other" })).toBeInTheDocument();
    expect(
      screen.queryByRole("dialog", { name: "Sidebar" }),
    ).not.toBeInTheDocument();
  });

  it("starts closed again each time the width crosses 1024", async () => {
    const media = stubMedia({ wide: false });
    const user = setup();
    render(<App bar />);
    await user.click(screen.getByRole("button", { name: "Show sidebar" }));
    expect(screen.getByRole("dialog", { name: "Sidebar" })).toBeInTheDocument();

    media.setWide(true);
    media.setWide(false);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
