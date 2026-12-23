import { isAxiosError } from "axios";

// What a failed sign-in call shows, by ADR-032 §7. A field is named only when the message
// belongs under it; otherwise it is the form message above the button.
export type SignInError = { field: "email" | null; message: string };

export function describeSignInError(err: unknown): SignInError {
  if (isAxiosError(err)) {
    if (!err.response) {
      // No answer at all, or axios's 10 s timeout (ADR-018).
      return {
        field: null,
        message:
          "Can’t reach CollaboTask. Check your connection and try again.",
      };
    }
    if (err.response.status === 409) {
      return {
        field: "email",
        message: "An account with this email already exists.",
      };
    }
    if (err.response.status === 401) {
      return { field: null, message: "Wrong email or password." };
    }
  }
  return {
    field: null,
    message: "Something went wrong on our side. Try again.",
  };
}
