import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";

import { api } from "@/lib/api";
import { profileQuery } from "@/lib/session";
import { queryClient } from "@/lib/query-client";
import { useUiStore } from "@/lib/ui-store";
import { answer } from "@/test/adapter";
import { wrapperAt } from "@/test/wrapper";

import { useRedirectIfSignedIn } from "./use-redirect-if-signed-in";

const navigate = vi.hoisted(() => vi.fn());
vi.mock("react-router", async (orig) => ({
  ...(await orig<typeof import("react-router")>()),
  useNavigate: () => navigate,
}));

const user = { id: "u1", email: "a@b.c", name: "A", system_role: "user" };
const original = api.defaults.adapter;

beforeEach(() => {
  queryClient.clear();
  navigate.mockClear();
  useUiStore.getState().setSessionEnded(false);
});
afterEach(() => {
  api.defaults.adapter = original;
});

describe("useRedirectIfSignedIn", () => {
  it("sends a signed-in person on, with replace so Back skips the form", async () => {
    api.defaults.adapter = answer(200, { data: user });
    renderHook(() => useRedirectIfSignedIn(), {
      wrapper: wrapperAt("/login?next=%2Fworkspaces"),
    });
    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith("/workspaces", { replace: true }),
    );
  });

  it("2.13 loop: a cached profile plus a 401 leaves the form showing and drops the cache", async () => {
    queryClient.setQueryData(profileQuery.queryKey, user);
    api.defaults.adapter = answer(401);
    renderHook(() => useRedirectIfSignedIn(), { wrapper: wrapperAt("/login") });
    await waitFor(() =>
      expect(queryClient.getQueryData(profileQuery.queryKey)).toBeUndefined(),
    );
    expect(navigate).not.toHaveBeenCalled();
    expect(useUiStore.getState().sessionEnded).toBe(false);
  });

  it("leaves the form showing, and the cache alone, on any other failure", async () => {
    queryClient.setQueryData(profileQuery.queryKey, user);
    api.defaults.adapter = answer(500);
    renderHook(() => useRedirectIfSignedIn(), { wrapper: wrapperAt("/login") });
    await waitFor(() => expect(queryClient.isFetching()).toBe(0));
    expect(navigate).not.toHaveBeenCalled();
    expect(queryClient.getQueryData(profileQuery.queryKey)).toEqual(user);
  });

  it.each([
    ["a 200", () => answer(200, { data: user })],
    ["a 401", () => answer(401)],
  ])("ignores %s once the page has gone", async (_, adapter) => {
    queryClient.setQueryData(profileQuery.queryKey, user);
    api.defaults.adapter = adapter();
    const { unmount } = renderHook(() => useRedirectIfSignedIn(), {
      wrapper: wrapperAt("/login"),
    });
    unmount();
    await waitFor(() => expect(queryClient.isFetching()).toBe(0));
    expect(navigate).not.toHaveBeenCalled();
    expect(queryClient.getQueryData(profileQuery.queryKey)).toEqual(user);
  });
});
