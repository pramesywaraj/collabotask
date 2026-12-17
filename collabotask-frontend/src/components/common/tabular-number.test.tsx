import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TabularNumber } from "./tabular-number";

const boxes = (c: HTMLElement) => [
  ...c.querySelectorAll("[aria-hidden='true'] > span"),
];

describe("TabularNumber", () => {
  it("gives 1 and 8 boxes of the same width", () => {
    const one = boxes(render(<TabularNumber value={1} />).container);
    const eight = boxes(render(<TabularNumber value={8} />).container);
    expect(one).toHaveLength(1);
    expect(eight).toHaveLength(1);
    expect(one[0].className).toBe(eight[0].className);
    expect(one[0]).toHaveClass("w-2", "inline-block", "text-center");
  });

  it("renders one box per digit", () => {
    const b = boxes(render(<TabularNumber value={1234} />).container);
    expect(b.map((s) => s.textContent)).toEqual(["1", "2", "3", "4"]);
  });

  it("is announced as the whole number, once", () => {
    render(<TabularNumber value={1234} />);
    expect(screen.getByText("1234")).toBeInTheDocument();
  });

  it("renders 0", () => {
    const b = boxes(render(<TabularNumber value={0} />).container);
    expect(b.map((s) => s.textContent)).toEqual(["0"]);
  });
});
