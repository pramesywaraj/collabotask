import { beforeEach, describe, expect, it, vi } from "vitest";

type Listener = (e: { matches: boolean }) => void;

let matches = false;
let listeners: Listener[] = [];

function mockPointer(coarse: boolean) {
  matches = coarse;
  listeners = [];
  window.matchMedia = vi.fn().mockImplementation(() => ({
    get matches() {
      return matches;
    },
    addEventListener: (_: string, l: Listener) => listeners.push(l),
  })) as unknown as typeof window.matchMedia;
}

function pointerChanges(coarse: boolean) {
  matches = coarse;
  listeners.forEach((l) => l({ matches: coarse }));
}

const density = () => document.documentElement.dataset.density;

describe("density", () => {
  let mod: typeof import("./density");

  beforeEach(async () => {
    // Fresh module each time: it remembers its listener and override.
    vi.resetModules();
    delete document.documentElement.dataset.density;
    mod = await import("./density");
  });

  it("sets coarse on a coarse pointer", () => {
    mockPointer(true);
    mod.applyDensity();
    expect(density()).toBe("coarse");
  });

  it("removes the attribute on a fine pointer", () => {
    document.documentElement.dataset.density = "coarse";
    mockPointer(false);
    mod.applyDensity();
    expect(density()).toBeUndefined();
  });

  it("re-applies when the pointer changes", () => {
    mockPointer(false);
    mod.applyDensity();
    pointerChanges(true);
    expect(density()).toBe("coarse");
    pointerChanges(false);
    expect(density()).toBeUndefined();
  });

  it("lets an override win until it is cleared", () => {
    mockPointer(false);
    mod.applyDensity();
    mod.setDensityOverride("coarse");
    expect(density()).toBe("coarse");
    pointerChanges(false);
    expect(density()).toBe("coarse");
    mod.setDensityOverride("fine");
    expect(density()).toBeUndefined();
    pointerChanges(true); // the forced Fine ignores it
    expect(density()).toBeUndefined();
    mod.setDensityOverride(null); // the pointer's answer, at once
    expect(density()).toBe("coarse");
    pointerChanges(false); // and the listener is back
    expect(density()).toBeUndefined();
  });
});
