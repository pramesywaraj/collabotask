import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "./sheet";

// The overlay sits under body's pointer-events: none while a modal is open, so the check is off.
const setup = () => userEvent.setup({ pointerEventsCheck: 0 });

describe("AlertDialog", () => {
  it("opens with focus on Cancel, so a stray Enter cancels (ADR-040 §7)", async () => {
    const user = setup();
    render(
      <AlertDialog>
        <AlertDialogTrigger>Open</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Delete card?</AlertDialogTitle>
          <AlertDialogDescription>This can’t be undone.</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>,
    );
    await user.click(screen.getByText("Open"));
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  // The title names what is deleted (ADR-040 §12): a long name must wrap whole, so a later `shadcn add` can't bring the clamp back.
  it("never clamps the title", async () => {
    const user = setup();
    render(
      <AlertDialog>
        <AlertDialogTrigger>Open</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Delete “{"a".repeat(255)}”?</AlertDialogTitle>
          <AlertDialogDescription>This can’t be undone.</AlertDialogDescription>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>,
    );
    await user.click(screen.getByText("Open"));
    expect(screen.getByRole("heading").className).not.toMatch(/line-clamp/);
  });

  describe("AlertDialogAction", () => {
    // A screen that waits for the server: the first press stops the close and goes Busy (ADR-040 §13).
    const Waiting = ({ onConfirm }: { onConfirm: () => void }) => {
      const [busy, setBusy] = useState(false);
      return (
        <AlertDialog defaultOpen>
          <AlertDialogContent>
            <AlertDialogTitle>Delete workspace?</AlertDialogTitle>
            <AlertDialogDescription>
              This can’t be undone.
            </AlertDialogDescription>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                busy={busy}
                onClick={(e) => {
                  e.preventDefault();
                  setBusy(true);
                  onConfirm();
                }}
              >
                {busy ? "Deleting…" : "Delete"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      );
    };

    it("goes Busy on the first press, keeps the dialog open, and ignores a second press", async () => {
      const user = setup();
      const onConfirm = vi.fn();
      render(<Waiting onConfirm={onConfirm} />);
      await user.click(screen.getByRole("button", { name: "Delete" }));
      const busy = screen.getByRole("button", { name: "Deleting…" });
      expect(busy).toHaveAttribute("aria-busy", "true");
      expect(screen.getByRole("alertdialog")).toBeInTheDocument();
      expect(busy.querySelector("svg")).not.toBeNull();
      await user.click(busy);
      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    });

    it("closes on a plain press, as Radix does", async () => {
      const user = setup();
      render(
        <AlertDialog defaultOpen>
          <AlertDialogContent>
            <AlertDialogTitle>Delete card?</AlertDialogTitle>
            <AlertDialogDescription>Gone for good.</AlertDialogDescription>
            <AlertDialogAction>Delete</AlertDialogAction>
          </AlertDialogContent>
        </AlertDialog>,
      );
      await user.click(screen.getByRole("button", { name: "Delete" }));
      expect(screen.queryByRole("alertdialog")).toBeNull();
    });
  });
});

describe("Dialog", () => {
  const open = async (
    props: React.ComponentProps<typeof DialogContent> = {},
  ) => {
    const user = setup();
    render(
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent {...props}>
          <DialogTitle>Create a board</DialogTitle>
          <DialogDescription>A form.</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    await user.click(screen.getByText("Open"));
    return user;
  };

  it("has no × by default (ADR-042 §1)", async () => {
    await open();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
  });

  it("ignores a press outside, and Escape closes it (ADR-042 §3)", async () => {
    const user = await open();
    await user.click(document.querySelector("[data-slot=dialog-overlay]")!);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("runs a caller's own outside handler, and still ignores the press", async () => {
    const onInteractOutside = vi.fn();
    const user = await open({ onInteractOutside });
    await user.click(document.querySelector("[data-slot=dialog-overlay]")!);
    expect(onInteractOutside).toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});

describe("Sheet", () => {
  const sheet = (side: "bottom" | "full", label: string) => (
    <Sheet>
      <SheetTrigger>{label}</SheetTrigger>
      <SheetContent side={side}>
        <SheetTitle>{label}</SheetTitle>
        <SheetDescription>About {label}</SheetDescription>
        <SheetBody>Body</SheetBody>
      </SheetContent>
    </Sheet>
  );

  it("closes from its labelled × and from the dimmed screen", async () => {
    const user = setup();
    render(sheet("bottom", "Menu"));
    await user.click(screen.getByText("Menu"));
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(screen.getByText("Menu"));
    await user.click(document.querySelector("[data-slot=sheet-overlay]")!);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  // cn keeps both a `border` and a `border-t`, and both `shadow-*`, so a stray class shows up here.
  it("draws only its own edge, and the full-height form sheet draws none (ADR-040 §9, ADR-042 §2)", async () => {
    const user = setup();
    render(
      <>
        {sheet("bottom", "Menu")}
        {sheet("full", "Form")}
      </>,
    );
    await user.click(screen.getByText("Menu"));
    const menu = screen.getByRole("dialog").classList;
    expect(menu).toContain("border-t");
    expect(menu).not.toContain("border");
    await user.keyboard("{Escape}");

    await user.click(screen.getByText("Form"));
    const form = screen.getByRole("dialog").classList;
    expect(form).not.toContain("shadow-overlay");
    expect(form).not.toContain("border");
  });

  it("scrolls its body, not itself, so the × and the head stay put (ADR-041 §15)", async () => {
    const user = setup();
    render(sheet("full", "Form"));
    await user.click(screen.getByText("Form"));
    expect(screen.getByRole("dialog").classList).not.toContain(
      "overflow-y-auto",
    );
    expect(screen.getByText("Body").classList).toContain("overflow-y-auto");
  });
});

describe("DropdownMenu", () => {
  it("opens from the keyboard, highlights a row, and marks a rose row", async () => {
    const user = userEvent.setup();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Rename</DropdownMenuItem>
          <DropdownMenuItem variant="destructive">Delete card</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    // Radix opens on pointerdown, so open it from the keyboard.
    screen.getByText("Menu").focus();
    await user.keyboard("{Enter}");
    const rename = await screen.findByRole("menuitem", { name: "Rename" });
    expect(rename).toHaveFocus();
    expect(rename).toHaveAttribute("data-highlighted");
    expect(rename).toHaveAttribute("data-variant", "default");
    expect(
      screen.getByRole("menuitem", { name: "Delete card" }),
    ).toHaveAttribute("data-variant", "destructive");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
  });
});

describe("Popover", () => {
  it("opens, and Escape closes it", async () => {
    const user = userEvent.setup();
    render(
      <Popover>
        <PopoverTrigger>Here now</PopoverTrigger>
        <PopoverContent>8 here now</PopoverContent>
      </Popover>,
    );
    await user.click(screen.getByText("Here now"));
    expect(screen.getByText("8 here now")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByText("8 here now")).toBeNull();
  });
});
