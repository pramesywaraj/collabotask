import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useUiStore } from "@/lib/uiStore.ts";

beforeEach(() => {
  localStorage.clear();
  useUiStore.setState({ sessionEnded: false, sidebarOpen: true });
});
afterEach(() => vi.restoreAllMocks());

const saved = () => JSON.parse(localStorage.getItem("collabotask-ui")!).state;

describe("uiStore", () => {
  it("saves sidebarOpen, and a store that rehydrates reads it back", async () => {
    useUiStore.getState().setSidebarOpen(false);
    expect(saved().sidebarOpen).toBe(false);

    // setState is saved too, so put the page back to true without touching storage.
    const stored = localStorage.getItem("collabotask-ui")!;
    useUiStore.setState({ sidebarOpen: true });
    localStorage.setItem("collabotask-ui", stored);
    await useUiStore.persist.rehydrate();
    expect(useUiStore.getState().sidebarOpen).toBe(false);
  });

  it("never saves sessionEnded", () => {
    useUiStore.getState().setSessionEnded(true);
    useUiStore.getState().setSidebarOpen(false);
    expect(saved()).toEqual({ sidebarOpen: false });
  });

  it("survives a localStorage that throws", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("denied");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("denied");
    });
    await useUiStore.persist.rehydrate();
    expect(useUiStore.getState().sidebarOpen).toBe(true);
    expect(() => useUiStore.getState().setSessionEnded(true)).not.toThrow();
  });
});
