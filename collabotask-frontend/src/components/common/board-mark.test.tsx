import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { IDENTITY_HUES } from "@/lib/identity-hues";
import { BoardMark } from "./board-mark";

const mark = () =>
  render(
    <BoardMark hue={IDENTITY_HUES.teal} size={16} />,
  ).container.querySelector("svg")!;

describe("BoardMark", () => {
  it("draws three rects, hidden from screen readers", () => {
    const svg = mark();
    expect(svg.querySelectorAll("rect")).toHaveLength(3);
    expect(svg).toHaveAttribute("aria-hidden", "true");
  });

  it("carries the hue's Light and Dark mark values", () => {
    const svg = mark();
    expect(svg.style.getPropertyValue("--mark-light")).toBe(
      IDENTITY_HUES.teal.light.mark,
    );
    expect(svg.style.getPropertyValue("--mark-dark")).toBe(
      IDENTITY_HUES.teal.dark.mark,
    );
  });
});
