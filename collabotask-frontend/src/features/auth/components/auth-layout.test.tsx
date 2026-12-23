import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { AuthLayout } from "./auth-layout";

function setup(drawing: "login" | "register" = "login") {
  const view = render(
    <AuthLayout
      heading="Sign in"
      headline="Plan your team’s work on one board."
      line="Everyone sees each change the moment it happens."
      drawing={drawing}
    >
      <p>the form</p>
    </AuthLayout>,
  );
  return {
    ...view,
    aside: screen.getByRole("complementary", { hidden: true }),
  };
}

describe("AuthLayout", () => {
  it("puts the form before the picture side, so the keyboard reaches it first", () => {
    const { aside } = setup();
    const form = screen.getByRole("main");
    expect(
      form.compareDocumentPosition(aside) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("hides the picture side below 1024", () => {
    const { aside } = setup();
    expect(aside).toHaveClass("hidden", "lg:block");
  });

  it("leads with the form's heading as the page's only heading", () => {
    setup();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Sign in",
    );
    expect(screen.getAllByRole("heading", { hidden: true })).toHaveLength(1);
  });

  it("draws the picture as a decorative image of the chosen screen", () => {
    const { aside } = setup("register");
    const img = aside.querySelector("img")!;
    expect(img).toHaveAttribute("alt", "");
    expect(img).toHaveAttribute("src", "/illustrations/register.svg");
    expect(img).toHaveAttribute("loading", "lazy");
  });
});
