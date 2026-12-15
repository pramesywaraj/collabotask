import { describe, expect, it } from "vitest";

import { queryClient } from "@/lib/queryClient.ts";

const retry = queryClient.getDefaultOptions().queries?.retry as (
  count: number,
  err: unknown,
) => boolean;

// Plain objects, as in src/test/adapter.ts.
const failure = (status?: number) => ({
  isAxiosError: true,
  ...(status && { response: { status } }),
});

describe("query retry rule", () => {
  it("retries a 500 on the first failure", () => {
    expect(retry(0, failure(500))).toBe(true);
  });

  it("stops retrying a 500 after one retry", () => {
    expect(retry(1, failure(500))).toBe(false);
  });

  it("never retries a 401, so the sign-in redirect is immediate", () => {
    expect(retry(0, failure(401))).toBe(false);
  });

  it("retries a network failure with no response on the first failure", () => {
    expect(retry(0, failure())).toBe(true);
  });
});
