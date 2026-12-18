import { expect, test } from "@playwright/test";

test.describe("P04 storefront browse", () => {
  test("boutique FR loads with catalogue cards", async ({ page }) => {
    await page.goto("/fr/boutique");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("article").first()).toBeVisible();
  });

  test("boutique AR loads RTL", async ({ page }) => {
    await page.goto("/ar/boutique");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("three pack detail pages resolve", async ({ page }) => {
    for (const slug of [
      "coffret-mariee",
      "coffret-hammam-marocain",
      "coffret-rituel-cheveux",
    ]) {
      const res = await page.goto(`/fr/coffrets/${slug}`);
      expect(res?.ok()).toBeTruthy();
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    }
  });

  test("product detail and invalid slug", async ({ page }) => {
    const ok = await page.goto("/fr/produits/gommage-aker-fassi");
    expect(ok?.ok()).toBeTruthy();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const missing = await page.goto("/fr/produits/does-not-exist");
    expect(missing?.status()).toBe(404);
  });

  test("collection and coffrets index", async ({ page }) => {
    await page.goto("/fr/coffrets");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.goto("/fr/collections/hammam");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("boutique search filters results", async ({ page }) => {
    await page.goto("/fr/boutique?q=sidr");
    await expect(page.locator("article")).toHaveCount(1);
  });
});
