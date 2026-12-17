import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Logo } from "./logo";

describe("Logo", () => {
  it.each([32, 28] as const)(
    "at %i shows the name and a hidden mark",
    (size) => {
      const { container } = render(<Logo size={size} />);
      expect(screen.getByText("CollaboTask")).toBeInTheDocument();
      expect(container.querySelector("svg")).toHaveAttribute(
        "aria-hidden",
        "true",
      );
    },
  );

  it("at 28 sets the name at 17.5px", () => {
    render(<Logo size={28} />);
    expect(screen.getByText("CollaboTask")).toHaveClass("text-[17.5px]/7");
  });

  it("at 20 is the straight mark, without a name", () => {
    const { container } = render(<Logo size={20} />);
    expect(screen.queryByText("CollaboTask")).toBeNull();
    const rects = container.querySelectorAll("rect");
    expect(rects).toHaveLength(3);
    rects.forEach((r) => expect(r).not.toHaveAttribute("transform"));
  });
});
