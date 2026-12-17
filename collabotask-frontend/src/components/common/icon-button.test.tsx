import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { IconButton } from "./icon-button";

describe("IconButton", () => {
  it("is type=button, so inside a form it does not submit", async () => {
    const onSubmit = vi.fn((e: React.SubmitEvent) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <IconButton aria-label="Add" />
      </form>,
    );
    const button = screen.getByRole("button", { name: "Add" });
    expect(button).toHaveAttribute("type", "button");
    await userEvent.click(button);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("needs an aria-label", () => {
    // @ts-expect-error: aria-label is required (ADR-051 §8 rule 4)
    render(<IconButton />);
  });
});
