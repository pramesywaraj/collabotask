import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./button";

describe("Button", () => {
  it("busy sets aria-busy and ignores clicks", async () => {
    const onClick = vi.fn();
    render(
      <Button busy onClick={onClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  // The file's Outline · Busy has a fill and no stroke; Ghost shows no edge on hover either.
  it("a busy Outline button has no edge", () => {
    render(
      <Button variant="outline" busy>
        Save
      </Button>,
    );
    const { className } = screen.getByRole("button", { name: "Save" });
    expect(className).toContain("border-transparent");
    expect(className).not.toMatch(/(^|\s)border-border(\s|$)/);
  });

  it("a busy submit button does not submit its form", async () => {
    const onSubmit = vi.fn((e: React.SubmitEvent) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit" busy>
          Save
        </Button>
      </form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("a not-satisfied button still calls onClick", async () => {
    const onClick = vi.fn();
    render(
      <Button notSatisfied onClick={onClick}>
        Delete
      </Button>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("is never disabled, busy or not", () => {
    render(
      <>
        <Button>Idle</Button>
        <Button busy>Busy</Button>
      </>,
    );
    for (const b of screen.getAllByRole("button")) {
      expect(b).not.toHaveAttribute("disabled");
    }
  });

  it("slots onto its one child with asChild, busy or not", () => {
    render(
      <>
        <Button asChild>
          <a href="/idle">Idle</a>
        </Button>
        <Button asChild busy>
          <a href="/busy">Busy</a>
        </Button>
      </>,
    );
    expect(screen.getByRole("link", { name: "Idle" })).not.toHaveAttribute(
      "aria-busy",
    );
    expect(screen.getByRole("link", { name: "Busy" })).toHaveAttribute(
      "aria-busy",
      "true",
    );
  });
});
