import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";

import { api } from "@/lib/api";
import { profileQuery } from "@/lib/session";
import { queryClient } from "@/lib/query-client";
import { useUiStore } from "@/lib/ui-store";
import { answer } from "@/test/adapter";
import { wrapperAt } from "@/test/wrapper";

import { useRegister } from "./use-register";

const navigate = vi.hoisted(() => vi.fn());
vi.mock("react-router", async (orig) => ({
  ...(await orig<typeof import("react-router")>()),
  useNavigate: () => navigate,
}));

const original = api.defaults.adapter;
const body = { name: "A", email: "a@b.c", password: "Password1!" };

beforeEach(() => {
  queryClient.clear();
  navigate.mockReset();
  useUiStore.getState().setSessionEnded(true);
});
afterEach(() => {
  api.defaults.adapter = original;
});

describe("useRegister", () => {
  it("does what login does: clears the flag and the cache, then goes to next", async () => {
    queryClient.setQueryData(profileQuery.queryKey, { id: "old" });
    api.defaults.adapter = answer(201);
    // The order matters: the old session must be gone by the time the page changes.
    navigate.mockImplementation(() => {
      expect(useUiStore.getState().sessionEnded).toBe(false);
      expect(queryClient.getQueryData(profileQuery.queryKey)).toBeUndefined();
    });
    const { result } = renderHook(() => useRegister(), {
      wrapper: wrapperAt("/register?next=%2Fworkspaces"),
    });
    await act(() => result.current.mutateAsync(body));
    expect(useUiStore.getState().sessionEnded).toBe(false);
    expect(queryClient.getQueryData(profileQuery.queryKey)).toBeUndefined();
    expect(navigate).toHaveBeenCalledWith("/workspaces");
  });

  it("lands on / without a next", async () => {
    api.defaults.adapter = answer(201);
    const { result } = renderHook(() => useRegister(), {
      wrapper: wrapperAt("/register"),
    });
    await act(() => result.current.mutateAsync(body));
    expect(navigate).toHaveBeenCalledWith("/");
  });
});
