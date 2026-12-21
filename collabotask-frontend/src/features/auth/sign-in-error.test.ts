import { describe, expect, it } from "vitest";

import { describeSignInError } from "./sign-in-error";

const fromStatus = (status: number) =>
  describeSignInError({ isAxiosError: true, response: { status } });

describe("describeSignInError", () => {
  it("puts a 409 on the email field", () => {
    expect(fromStatus(409)).toEqual({
      field: "email",
      message: "An account with this email already exists.",
    });
  });

  it("shows a 401 as the form message", () => {
    expect(fromStatus(401)).toEqual({
      field: null,
      message: "Wrong email or password.",
    });
  });

  it("says it can't reach the server when there is no response or a timeout", () => {
    const message =
      "Can’t reach CollaboTask. Check your connection and try again.";
    expect(describeSignInError({ isAxiosError: true })).toEqual({
      field: null,
      message,
    });
    expect(
      describeSignInError({ isAxiosError: true, code: "ECONNABORTED" }),
    ).toEqual({ field: null, message });
  });

  it.each([400, 403, 500, 503])("calls a %i our side", (status) => {
    expect(fromStatus(status)).toEqual({
      field: null,
      message: "Something went wrong on our side. Try again.",
    });
  });

  it("calls a non-axios error our side", () => {
    expect(describeSignInError(new TypeError("x")).message).toBe(
      "Something went wrong on our side. Try again.",
    );
  });
});
