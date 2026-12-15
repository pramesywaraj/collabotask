import type { AxiosAdapter, AxiosError } from "axios";
import { beforeEach, describe, expect, it } from "vitest";

import { api } from "@/lib/api.ts";
import { useUiStore } from "@/lib/uiStore.ts";

// A hand-written adapter: answers with `status`, and records the request config.
let seen: Record<string, unknown>;
function answer(status: number): AxiosAdapter {
  return (config) => {
    seen = config.headers as unknown as Record<string, unknown>;
    const response = { data: {}, status, statusText: "", headers: {}, config };
    return status < 400
      ? Promise.resolve(response)
      : Promise.reject({ isAxiosError: true, config, response });
  };
}

beforeEach(() => {
  localStorage.clear();
  useUiStore.setState({ sessionEnded: false });
});

describe("api", () => {
  it("sends the CSRF header on a POST, not on a GET", async () => {
    await api.post("/workspace", {}, { adapter: answer(200) });
    expect(seen["X-CSRF-Protection"]).toBe("1");
    await api.get("/workspace", { adapter: answer(200) });
    expect(seen["X-CSRF-Protection"]).toBeUndefined();
  });

  it("flags the session on a 401, and still rejects", async () => {
    await expect(
      api.get("/workspace", { adapter: answer(401) }),
    ).rejects.toMatchObject({ response: { status: 401 } });
    expect(useUiStore.getState().sessionEnded).toBe(true);
  });

  it("leaves a 401 on the profile call to the loader, and still rejects", async () => {
    const err = await api
      .get("/user/profile", { adapter: answer(401) })
      .catch((e: AxiosError) => e);
    expect((err as AxiosError).response?.status).toBe(401);
    expect(useUiStore.getState().sessionEnded).toBe(false);
  });

  it("leaves a 401 on a sign-in call to its screen, and still rejects", async () => {
    await expect(
      api.post("/auth/login", {}, { adapter: answer(401) }),
    ).rejects.toMatchObject({ response: { status: 401 } });
    expect(useUiStore.getState().sessionEnded).toBe(false);
  });
});
