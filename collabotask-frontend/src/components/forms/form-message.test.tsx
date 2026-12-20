import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FormMessage } from "./form-message";

describe("FormMessage", () => {
  it("is an alert in destructive text", () => {
    render(<FormMessage>Wrong email or password.</FormMessage>);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Wrong email or password.",
    );
    expect(screen.getByRole("alert")).toHaveClass("text-destructive-text");
  });

  it("renders nothing without a message", () => {
    const { container } = render(<FormMessage>{undefined}</FormMessage>);
    expect(container).toBeEmptyDOMElement();
  });
});
