import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { api } from "@/lib/api";
import { queryClient } from "@/lib/query-client";
import { answer } from "@/test/adapter";

import { loader as indexLoader } from "./index-redirect";

const user = { id: "u1", email: "a@b.c", name: "A", system_role: "user" };
const original = api.defaults.adapter;

beforeEach(() => {
  queryClient.clear();
  localStorage.clear();
});
afterEach(() => {
  api.defaults.adapter = original;
  vi.restoreAllMocks();
});

describe("index-redirect loader", () => {
  const where = async () => {
    api.defaults.adapter = answer(200, { data: user });
    const res = (await indexLoader()) as Response;
    return res.headers.get("Location");
  };

  it("goes to the remembered workspace", async () => {
    localStorage.setItem("collabotask:last-workspace:u1", "w9");
    expect(await where()).toBe("/workspaces/w9");
  });

  it("goes to /workspaces when none is remembered", async () => {
    expect(await where()).toBe("/workspaces");
  });

  it("ignores a workspace saved under another user", async () => {
    localStorage.setItem("collabotask:last-workspace:u2", "w9");
    expect(await where()).toBe("/workspaces");
  });

  it("goes to /workspaces when localStorage throws", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(await where()).toBe("/workspaces");
  });
});
