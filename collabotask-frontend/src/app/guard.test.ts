import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { profileQuery } from "@/lib/session";
import { api } from "@/lib/api";
import { queryClient } from "@/lib/query-client";
import { answer } from "@/test/adapter";

import { loader as guardLoader } from "./guard";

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
