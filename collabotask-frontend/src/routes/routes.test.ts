import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { profileQuery } from "@/features/auth/api.ts";
import { api } from "@/lib/api.ts";
import { queryClient } from "@/lib/queryClient.ts";
import { answer } from "@/test/adapter.ts";

import { loader as indexLoader } from "./_index.tsx";
import { loader as guardLoader } from "./_authenticated.tsx";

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

describe("guard loader", () => {
  it("redirects to /login on a 401", async () => {
    api.defaults.adapter = answer(401);
    const res = await guardLoader().catch((e: unknown) => e);
    expect(res).toBeInstanceOf(Response);
    expect((res as Response).status).toBe(302);
    expect((res as Response).headers.get("Location")).toBe("/login");
  });

  it("resolves on a 200 and caches the user", async () => {
    api.defaults.adapter = answer(200, { data: user });
    await expect(guardLoader()).resolves.toBeNull();
    expect(queryClient.getQueryData(profileQuery.queryKey)).toEqual(user);
  });

  it("rethrows any other error, not a redirect", async () => {
    api.defaults.adapter = answer(403);
    await expect(guardLoader()).rejects.toMatchObject({
      response: { status: 403 },
    });
  });
});

describe("_index loader", () => {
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
