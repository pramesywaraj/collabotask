import { describe, expect, it } from "vitest";

import {
  HIDDEN_WEAK_PASSWORD,
  PASSWORD_TOO_LONG,
  loginSchema,
  registerSchema,
} from "./schemas";

// The messages per field, in the order react-hook-form would show them (the first one).
function errors(schema: typeof registerSchema | typeof loginSchema, v: object) {
  const r = schema.safeParse(v);
  if (r.success) return {};
  const out: Record<string, string[]> = {};
  for (const i of r.error.issues)
    (out[String(i.path[0])] ??= []).push(i.message);
  return out;
}

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  password: "Password1!",
  confirm: "Password1!",
};

describe("loginSchema", () => {
  it("accepts an email and any non-empty password", () => {
    expect(
      loginSchema.safeParse({ email: "a@b.co", password: "x" }).success,
    ).toBe(true);
  });

  it("words an empty form", () => {
    expect(errors(loginSchema, { email: "", password: "" })).toEqual({
      email: ["Enter your email address."],
      password: ["Enter your password."],
    });
  });

  it("words a bad email, and treats spaces as empty", () => {
    expect(errors(loginSchema, { email: "ada@", password: "x" }).email).toEqual(
      ["Enter a valid email address."],
    );
    expect(errors(loginSchema, { email: "   ", password: "x" }).email).toEqual([
      "Enter your email address.",
    ]);
  });

  it("trims the email it passes on", () => {
    const r = loginSchema.parse({ email: "  a@b.co ", password: "x" });
    expect(r.email).toBe("a@b.co");
  });

  it("never checks composition: a weak password is fine at sign-in", () => {
    expect(
      loginSchema.safeParse({ email: "a@b.co", password: "a" }).success,
    ).toBe(true);
  });
});

describe("registerSchema", () => {
  it("accepts a valid form", () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it("refuses what the server's pattern refuses, so the server never answers 500", () => {
    expect(
      errors(registerSchema, { ...valid, email: "o'brien@example.com" }).email,
    ).toEqual(["Enter a valid email address."]);
  });

  it("words an empty form", () => {
    expect(
      errors(registerSchema, {
        name: "",
        email: "",
        password: "",
        confirm: "",
      }),
    ).toMatchObject({
      name: ["Enter your name."],
      email: ["Enter your email address."],
      confirm: ["Confirm your password."],
    });
  });

  it("treats a whitespace-only name as empty and trims a good one", () => {
    expect(errors(registerSchema, { ...valid, name: "   " }).name).toEqual([
      "Enter your name.",
    ]);
    expect(registerSchema.parse({ ...valid, name: " Ada " }).name).toBe("Ada");
  });

  it("does not trim the password", () => {
    const p = " Password1! ";
    expect(
      registerSchema.parse({ ...valid, password: p, confirm: p }).password,
    ).toBe(p);
  });

  it("fails a short weak password with the hidden message, never a visible one", () => {
    const e = errors(registerSchema, { ...valid, password: "abc" });
    expect(e.password).toEqual([HIDDEN_WEAK_PASSWORD]);
    expect(e.password[0]).not.toMatch(/too long/);
  });

  it("fails each missed rule", () => {
    for (const password of [
      "password1!",
      "PASSWORD1!",
      "Password!!",
      "Password12",
      "Aa1!aaa",
    ]) {
      expect(errors(registerSchema, { ...valid, password }).password).toEqual([
        HIDDEN_WEAK_PASSWORD,
      ]);
    }
  });

  it("gives the limit's own wording, and only that, for 80 lowercase letters", () => {
    const password = "a".repeat(80); // also misses upper, number and symbol
    expect(errors(registerSchema, { ...valid, password }).password).toEqual([
      PASSWORD_TOO_LONG,
    ]);
    expect(PASSWORD_TOO_LONG).toBe(
      "This password is too long, maximum 72 characters.",
    );
  });

  it("counts bytes: 18 emoji is too long, 17 is not", () => {
    const strong = (n: number) => "Aa1!" + "😀".repeat(n);
    // 4 + 17 × 4 = 72 bytes, and 4 + 18 × 4 = 76
    expect(
      errors(registerSchema, { ...valid, password: strong(17) }).password,
    ).toBeUndefined();
    expect(
      errors(registerSchema, { ...valid, password: strong(18) }).password,
    ).toEqual([PASSWORD_TOO_LONG]);
  });

  it("says passwords don't match, and empty wins over mismatch", () => {
    expect(
      errors(registerSchema, { ...valid, confirm: "Password1?" }).confirm,
    ).toEqual(["Passwords don’t match."]);
    expect(errors(registerSchema, { ...valid, confirm: "" }).confirm[0]).toBe(
      "Confirm your password.",
    );
  });
});
