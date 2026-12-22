import { expect, test } from "./fixtures.ts";

// Only a real browser applies the CSS that hides the picture side below 1024 (ADR-065 §2).
test("the picture side shows at 1440 wide and not at 390", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/login");
  await expect(page.getByRole("complementary")).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("complementary")).toBeHidden();
});
