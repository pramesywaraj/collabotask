import type { Page } from "@playwright/test";

import {
  expect,
  PASSWORD,
  test,
  uniqueEmail,
  type Account,
} from "./fixtures.ts";

// Found by role and visible name only, as a person or a screen reader finds them (ADR-065 §1).
async function signIn(page: Page, { email, password }: Account) {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

async function fillRegister(page: Page, email: string) {
  await page.getByLabel("Name").fill("E2E");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByLabel("Confirm password").fill(PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
}

const expectSignedIn = (page: Page) =>
  expect(page.getByRole("heading", { name: "Workspaces" })).toBeVisible();

test("register lands you signed in on the workspace list", async ({ page }) => {
  await page.goto("/register");
  await fillRegister(page, uniqueEmail());
  await expect(page).toHaveURL("/workspaces");
  await expectSignedIn(page);
});

test("sign in lands you on the workspace list", async ({
  page,
  newAccount,
}) => {
  const account = await newAccount();
  await page.goto("/login");
  await signIn(page, account);
  await expect(page).toHaveURL("/workspaces");
  await expectSignedIn(page);
});

test("a wrong password says so and stays on Login", async ({
  page,
  newAccount,
}) => {
  const account = await newAccount();
  await page.goto("/login");
  await signIn(page, { ...account, password: "Wrong1!pass" });
  await expect(page.getByRole("alert")).toHaveText("Wrong email or password.");
  await expect(page).toHaveURL("/login");
});

test("a taken email is reported on the email field", async ({
  page,
  newAccount,
}) => {
  const { email } = await newAccount();
  await page.goto("/register");
  await fillRegister(page, email);
  const field = page.getByLabel("Email");
  await expect(field).toHaveAccessibleDescription(
    "An account with this email already exists.",
  );
  await expect(field).toBeFocused();
});

test("a signed-out link comes back after sign-in", async ({
  page,
  newAccount,
}) => {
  const account = await newAccount();
  // The query sets this apart from /workspaces, where sign-in lands even without next.
  await page.goto("/workspaces?from=link");
  await expect(page).toHaveURL("/login?next=%2Fworkspaces%3Ffrom%3Dlink");
  await signIn(page, account);
  await expect(page).toHaveURL("/workspaces?from=link");
  await expectSignedIn(page);
});

test("opening Login while signed in sends you on, and Back skips it", async ({
  page,
  newAccount,
}) => {
  const account = await newAccount();
  await page.goto("/login");
  await signIn(page, account);
  await expectSignedIn(page);

  // A page outside the app's redirects, so Back has somewhere distinct to land.
  await page.goto("/e2e-somewhere-else");
  await page.goto("/login");
  await expect(page).toHaveURL("/workspaces");
  await page.goBack();
  // Had Login stayed in the history, Back would reach it and be sent on to /workspaces again.
  await expect(page).toHaveURL("/e2e-somewhere-else");
});
