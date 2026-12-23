import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";

import { api } from "@/lib/api";
import { profileQuery } from "@/lib/session";
import { queryClient } from "@/lib/query-client";
import { useUiStore } from "@/lib/ui-store";
import { answer } from "@/test/adapter";
import { wrapperAt } from "@/test/wrapper";

import { useLogin } from "./use-login";

const navigate = vi.hoisted(() => vi.fn());
vi.mock("react-router", async (orig) => ({
  ...(await orig<typeof import("react-router")>()),
  useNavigate: () => navigate,
}));

const original = api.defaults.adapter;
const creds = { email: "a@b.c", password: "x" };

beforeEach(() => {
  queryClient.clear();
  navigate.mockReset();
  useUiStore.getState().setSessionEnded(true);
});
afterEach(() => {
  api.defaults.adapter = original;
});

describe("useLogin", () => {
  it("clears the flag and the cache, then goes to next", async () => {
    queryClient.setQueryData(profileQuery.queryKey, { id: "old" });
    api.defaults.adapter = answer(200);
    // The order matters: the old session must be gone by the time the page changes.
    navigate.mockImplementation(() => {
      expect(useUiStore.getState().sessionEnded).toBe(false);
      expect(queryClient.getQueryData(profileQuery.queryKey)).toBeUndefined();
    });
    const { result } = renderHook(() => useLogin(), {
      wrapper: wrapperAt("/login?next=%2Fworkspaces%2Fabc"),
    });
    await act(() => result.current.mutateAsync(creds));
    expect(useUiStore.getState().sessionEnded).toBe(false);
    expect(queryClient.getQueryData(profileQuery.queryKey)).toBeUndefined();
    expect(navigate).toHaveBeenCalledWith("/workspaces/abc");
  });

  it("goes to / with no next, and refuses a next that leaves the site", async () => {
    api.defaults.adapter = answer(200);
    const { result } = renderHook(() => useLogin(), {
      wrapper: wrapperAt("/login?next=https%3A%2F%2Fevil.example"),
    });
    await act(() => result.current.mutateAsync(creds));
    expect(navigate).toHaveBeenCalledWith("/");
  });

  it("a 401 stays put and does not end the session", async () => {
    useUiStore.getState().setSessionEnded(false);
    api.defaults.adapter = answer(401);
    const { result } = renderHook(() => useLogin(), {
      wrapper: wrapperAt("/login"),
    });
    act(() => result.current.mutate(creds));
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(navigate).not.toHaveBeenCalled();
    expect(useUiStore.getState().sessionEnded).toBe(false);
  });
});
