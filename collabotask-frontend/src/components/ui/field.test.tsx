import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FieldError } from "./field";

describe("FieldError", () => {
  it("is a quiet line a field can point at, not an alert", () => {
    render(<FieldError id="e">Enter your name.</FieldError>);
    expect(screen.getByText("Enter your name.")).toHaveAttribute("id", "e");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("renders nothing without a message", () => {
    const { container } = render(<FieldError>{undefined}</FieldError>);
    expect(container).toBeEmptyDOMElement();
  });
});
