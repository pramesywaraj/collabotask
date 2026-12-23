import { defineConfig, devices } from "@playwright/test";

// ADR-065: Playwright starts the API and the app (Postgres is yours locally, a service in CI),
// reuses ones already running locally, and serves the production build in CI so the CSP is tested.
const CI = !!process.env.CI;
const API_URL = "http://localhost:8080/api/v1";

export default defineConfig({
  testDir: "e2e",
  forbidOnly: CI, // a leftover test.only would skip the other journeys and still pass
  retries: CI ? 1 : 0,
  reporter: CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: [
    {
      command: "go run ./cmd/api",
      cwd: "../collabotask-backend",
      stdout: "pipe", // the API logs its fatal errors there; Playwright hides it by default
      // Plain http needs the plain cookie (SRS §3.5); cost 4 makes each registration cheap.
      env: {
        COOKIE_SECURE: "false",
        COOKIE_NAME: "token",
        AUTH_BCRYPT_COST: "4",
      },
      // Answers 401 without a session, which Playwright counts as up.
      url: `${API_URL}/user/profile`,
      timeout: 180_000, // the first `go run` compiles the API
      reuseExistingServer: !CI,
    },
    {
      command: CI ? "pnpm build && pnpm preview" : "pnpm dev",
      env: { VITE_API_URL: API_URL, VITE_WS_URL: "ws://localhost:8080/ws" },
      url: "http://localhost:3000",
      timeout: 120_000,
      reuseExistingServer: !CI,
    },
  ],
});
