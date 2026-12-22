import { test as base, expect } from "@playwright/test";

export { expect };

const API_URL = "http://localhost:8080/api/v1";
export const PASSWORD = "Password1!";

export type Account = { name: string; email: string; password: string };

// .test is reserved for testing, so these can never be a real person's (ADR-065 §4).
export function uniqueEmail() {
  return `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.test`;
}

// The browser logs every 4xx the app handles on purpose (the signed-out check, a wrong
// password); the page's own text is asserted instead (ADR-065 §5).
const handled4xx =
  /Failed to load resource: the server responded with a status of 4\d\d/;

export const test = base.extend<{
  consoleGuard: void;
  newAccount: () => Promise<Account>;
}>({
  // Any other console error or uncaught error fails the test: a CSP block shows only there.
  consoleGuard: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error" && !handled4xx.test(msg.text()))
          errors.push(msg.text());
      });
      page.on("pageerror", (err) => errors.push(err.message));
      await use();
      expect(errors, "console errors on the page").toEqual([]);
    },
    { auto: true },
  ],

  // An account made through the API, so a test can skip the Register form (ADR-065 §4).
  newAccount: async ({ request }, use) => {
    await use(async () => {
      const account = { name: "E2E", email: uniqueEmail(), password: PASSWORD };
      const res = await request.post(`${API_URL}/auth/register`, {
        headers: { "X-CSRF-Protection": "1" },
        data: account,
      });
      expect(res.status(), await res.text()).toBe(201);
      return account;
    });
  },
});
