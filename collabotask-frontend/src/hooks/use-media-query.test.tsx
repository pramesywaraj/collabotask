import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useMediaQuery } from "./use-media-query";

function Probe() {
  return <p>{String(useMediaQuery("(min-width: 1024px)"))}</p>;
}

describe("useMediaQuery", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("answers on the first render, then follows change events", () => {
    let matches = true;
    const listeners = new Set<() => void>();
    vi.stubGlobal("matchMedia", () => ({
      get matches() {
        return matches;
      },
      addEventListener: (_: string, fn: () => void) => listeners.add(fn),
      removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
    }));

    // No effect has run yet when the first render reads it, so a phone is never drawn as a desktop.
    const first: string[] = [];
    function Spy() {
      first.push(String(useMediaQuery("(min-width: 1024px)")));
      return null;
    }
    render(<Spy />);
    expect(first[0]).toBe("true");

    render(<Probe />);
    expect(screen.getByText("true")).toBeInTheDocument();
    matches = false;
    act(() => listeners.forEach((fn) => fn()));
    expect(screen.getByText("false")).toBeInTheDocument();
  });
});
