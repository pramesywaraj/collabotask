import { describe, expect, it, vi } from "vitest";

import { clearFormMessageOnChange } from "@/lib/clear-form-message";

describe("clearFormMessageOnChange", () => {
  it("clears a form message that shows", () => {
    const reset = vi.fn();
    clearFormMessageOnChange({ isError: true, reset }).onChange();
    expect(reset).toHaveBeenCalledOnce();
  });

  it("leaves a request alone while no message shows, so Busy is kept mid-request", () => {
    const reset = vi.fn();
    clearFormMessageOnChange({ isError: false, reset }).onChange();
    expect(reset).not.toHaveBeenCalled();
  });
});
