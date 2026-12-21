import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { profileQuery } from "@/lib/session";
import { api } from "@/lib/api";
import { queryClient } from "@/lib/query-client";
import { answer } from "@/test/adapter";

import { loader } from "./guard";

// The loader only reads request.url.
const guardLoader = (path = "/workspaces") =>
  loader({
    request: new Request(`http://localhost${path}`),
  } as Parameters<typeof loader>[0]);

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
  async function redirectedTo(path: string) {
    api.defaults.adapter = answer(401);
    const res = await guardLoader(path).catch((e: unknown) => e);
    expect(res).toBeInstanceOf(Response);
    expect((res as Response).status).toBe(302);
    return (res as Response).headers.get("Location");
  }

  it("redirects to /login with the address on a 401", async () => {
    expect(await redirectedTo("/workspaces")).toBe("/login?next=%2Fworkspaces");
  });

  it("keeps the query string in next", async () => {
    expect(await redirectedTo("/workspaces/abc?view=archived")).toBe(
      "/login?next=%2Fworkspaces%2Fabc%3Fview%3Darchived",
    );
  });

  it("sends / to plain /login", async () => {
    expect(await redirectedTo("/")).toBe("/login");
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
