// SRS UC-01's five password checks, the one function behind both the schema and the checklist
// (ADR-064 §2). Go's checks are the reference; the cases in docs/spesifications/001-password-rule-cases.json
// run against both. Do not "simplify" the symbol class to \s: JavaScript's \s is not Go's unicode.IsSpace.
export const MAX_PASSWORD_BYTES = 72; // bcrypt's own limit (ADR-064 §3)

export interface PasswordRules {
  length: boolean;
  upper: boolean;
  lower: boolean;
  number: boolean;
  symbol: boolean;
}

export function checkPasswordRules(password: string): PasswordRules {
  return {
    length: [...password].length >= 8, // code points; .length counts UTF-16 units
    upper: /\p{Lu}/u.test(password),
    lower: /\p{Ll}/u.test(password),
    number: /\p{Nd}/u.test(password),
    symbol: /[^\p{L}\p{Nd}\p{White_Space}]/u.test(password),
  };
}

export function passwordBytes(password: string): number {
  return new TextEncoder().encode(password).length;
}
