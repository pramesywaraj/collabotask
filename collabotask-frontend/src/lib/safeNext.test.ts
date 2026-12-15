import { describe, expect, it } from "vitest";

import { safeNext } from "@/lib/safeNext.ts";

describe("safeNext", () => {
  it("passes a same-site path unchanged", () => {
    expect(safeNext("/workspaces/1?view=archived")).toBe(
      "/workspaces/1?view=archived",
    );
  });

  it.each([
    "//evil.com",
    "//[",
    "/\\evil.com",
    "/\t/evil.com",
    "https://evil.com",
    "",
    null,
  ])("sends %j to /", (value) => {
    expect(safeNext(value)).toBe("/");
  });
});
