import { describe, expect, it } from "vitest";

import cases from "@docs/spesifications/001-password-rule-cases.json";
import {
  MAX_PASSWORD_BYTES,
  checkPasswordRules,
  passwordBytes,
} from "./password-rules";

// The same file the Go test reads: a case that fails here but passes there is drift (ADR-065 §8).
describe("checkPasswordRules", () => {
  it.each(cases.rules)("$password", ({ password, ...expected }) => {
    expect(checkPasswordRules(password)).toEqual(expected);
  });
});

describe("passwordBytes", () => {
  it.each(cases.limit)("$times × $unit", ({ unit, times, tooLong }) => {
    expect(passwordBytes(unit.repeat(times)) > MAX_PASSWORD_BYTES).toBe(
      tooLong,
    );
  });
});
