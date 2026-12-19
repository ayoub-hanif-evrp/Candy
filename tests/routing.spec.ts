import { expect, test } from "@playwright/test";

test.describe("locale routing", () => {
  test("root redirects to /fr", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/fr\/?$/);
  });

  test("French home has lang=fr and dir=ltr", async ({ page }) => {
    await page.goto("/fr");
    await expect(page.locator("html")).toHaveAttribute("lang", "fr");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("Arabic home has lang=ar and dir=rtl", async ({ page }) => {
    await page.goto("/ar");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText("الحمام").first()).toBeVisible();
  });

  test("locale switch preserves path", async ({ page }) => {
    await page.goto("/fr");
    await page.getByRole("link", { name: "Changer de langue" }).click();
    await expect(page).toHaveURL(/\/ar\/?$/);
    await page.getByRole("link", { name: "تغيير اللغة" }).click();
    await expect(page).toHaveURL(/\/fr\/?$/);
  });
});
