import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { Calendar } from "./calendar";
import { Command, CommandItem, CommandList } from "./command";
import { Select, SelectContent, SelectItem, SelectTrigger } from "./select";

describe("Calendar", () => {
  const today = new Date();
  const selected = new Date(today.getFullYear(), today.getMonth(), 1);

  it("marks the selected day with aria-selected and no fill", () => {
    render(<Calendar mode="single" selected={selected} month={selected} />);
    const cell = screen.getByRole("gridcell", { selected: true });
    expect(cell).toHaveAttribute("aria-selected", "true");
    expect(cell.querySelector("button")?.className).not.toMatch(/(^|\s)bg-/);
  });

  it("marks today with aria-current=date", () => {
    render(<Calendar mode="single" month={today} />);
    const current = document.querySelectorAll('[aria-current="date"]');
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveTextContent(String(today.getDate()));
  });

  it("leaves a past day pickable", () => {
    // Last month's last day is always in the past.
    const past = new Date(today.getFullYear(), today.getMonth(), 0);
    render(<Calendar mode="single" month={past} />);
    const day = screen.getByRole("button", {
      name: new RegExp(`${past.getDate()}(st|nd|rd|th),`),
    });
    expect(day).not.toBeDisabled();
    expect(day).not.toHaveAttribute("aria-disabled");
  });
});

// jsdom has no layout: Radix Select and cmdk scroll the chosen or highlighted row into view.
beforeAll(() => {
  Element.prototype.scrollIntoView = () => {};
});
afterAll(() => {
  delete (Element.prototype as Partial<Element>).scrollIntoView;
});

// A parent that keeps the month, as the due-date picker will when a teammate's change re-renders it.
function MonthHost() {
  const [month, setMonth] = useState(new Date(2026, 11, 1));
  return <Calendar mode="single" month={month} onMonthChange={setMonth} />;
}

describe("Calendar re-renders", () => {
  it("keeps the same buttons, and focus, when the parent re-renders", async () => {
    render(<MonthHost />);
    const next = screen.getByRole("button", { name: "Next month" });
    next.focus();
    await userEvent.setup().click(next);
    expect(screen.getByText("January 2027")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next month" })).toBe(next);
    expect(document.activeElement).toBe(next);
  });
});

describe("Command", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("gives the highlighted current row the ring outside its plum edge (ADR-051 §9)", () => {
    // cmdk measures its list with ResizeObserver, which jsdom lacks.
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    // cmdk highlights the first row on open.
    render(
      <Command>
        <CommandList>
          <CommandItem current>Ayu</CommandItem>
          <CommandItem>Joko</CommandItem>
        </CommandList>
      </Command>,
    );
    const row = screen.getByRole("option", { name: "Ayu" });
    expect(row).toHaveAttribute("data-selected", "true");
    expect(row).toHaveAttribute("data-current");
    expect(row.className).toContain("data-[selected=true]:data-current:ring-2");
  });
});

describe("Select", () => {
  it("draws the chosen item with no tick", () => {
    render(
      <Select defaultValue="b" defaultOpen>
        <SelectTrigger />
        <SelectContent>
          <SelectItem value="a">Alpha</SelectItem>
          <SelectItem value="b">Beta</SelectItem>
        </SelectContent>
      </Select>,
    );
    const chosen = screen.getByRole("option", { name: "Beta" });
    // Radix sets aria-selected only while the item is also focused, so the chosen one is found by its state.
    expect(chosen).toHaveAttribute("data-state", "checked");
    expect(chosen.querySelector("svg")).toBeNull();
  });
});
