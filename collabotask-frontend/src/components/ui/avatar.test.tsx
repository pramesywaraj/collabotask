import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { IDENTITY_HUES } from "@/shared/identity-hues";
import { Avatar } from "./avatar";

describe("Avatar", () => {
  it("carries each half of the hue entry in its own custom property", () => {
    const hue = IDENTITY_HUES.brick;
    render(<Avatar hue={hue} data-testid="a" />);
    const { style } = screen.getByTestId("a");
    expect(style.getPropertyValue("--tint-light")).toBe(hue.light.tint);
    expect(style.getPropertyValue("--tint-dark")).toBe(hue.dark.tint);
    expect(style.getPropertyValue("--ink-light")).toBe(hue.light.ink);
    expect(style.getPropertyValue("--ink-dark")).toBe(hue.dark.ink);
    expect(style.getPropertyValue("--mark-light")).toBe(hue.light.mark);
    expect(style.getPropertyValue("--mark-dark")).toBe(hue.dark.mark);
  });
});
