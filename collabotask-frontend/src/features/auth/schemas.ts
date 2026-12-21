import { z } from "zod";

import {
  MAX_PASSWORD_BYTES,
  checkPasswordRules,
  passwordBytes,
} from "./password-rules";

// The wordings are ADR-032 §7's, and ADR-064 §3's for the limit.
// Name and email are trimmed before they are checked (ADR-042 §15). A password never is:
// a space is a legal character, and the server hashes what it is given.
// The server's own emailRegex (auth_usecase.go): zod's default lets through some it refuses
// with a 500, such as o'brien@example.com.
const SERVER_EMAIL = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const email = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .pipe(
    z.email({ pattern: SERVER_EMAIL, message: "Enter a valid email address." }),
  );

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
});

// A password that misses a rule fails with this message, which is never shown: the checklist's
// rows are the message (ADR-032 §4). The form hides a password error that equals it.
export const HIDDEN_WEAK_PASSWORD = "Password does not meet the rules.";
export const PASSWORD_TOO_LONG =
  "This password is too long, maximum 72 characters."; // says characters, counts bytes (ADR-064 §3)

// The limit is checked first and is then the only error: an 80-letter password also misses the
// rules, and react-hook-form shows a field's first error, so the hidden one would hide this one.
const newPassword = z.string().superRefine((password, ctx) => {
  if (passwordBytes(password) > MAX_PASSWORD_BYTES) {
    ctx.addIssue({ code: "custom", message: PASSWORD_TOO_LONG });
  } else if (!Object.values(checkPasswordRules(password)).every(Boolean)) {
    ctx.addIssue({ code: "custom", message: HIDDEN_WEAK_PASSWORD });
  }
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Enter your name."),
    email,
    password: newPassword,
    confirm: z.string().min(1, "Confirm your password."),
  })
  .refine((v) => v.password === v.confirm, {
    path: ["confirm"],
    message: "Passwords don’t match.",
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
