import { expect, test } from "@playwright/test";

test.describe("home preview", () => {
  test("primary CTA is visible and usable", async ({ page }) => {
    await page.goto("/fr");
    const cta = page.getByRole("link", { name: /découvrir les coffrets/i });
    await expect(cta).toBeVisible();
    const href = await cta.getAttribute("href");
    await cta.click();
    if (!href || href.includes("#coffrets")) {
      await expect(page.locator("#coffrets")).toBeInViewport();
    } else {
      await expect(page).toHaveURL(/\/fr\/boutique/);
    }
  });

  test("mobile menu opens and closes with Escape", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/fr");
    const open = page.getByLabel(/ouvrir le menu/i);
    await open.click();
    await expect(page.getByLabel(/fermer le menu/i)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByLabel(/ouvrir le menu/i)).toBeVisible();
  });

  test("no horizontal overflow at key widths", async ({ page }) => {
    for (const width of [1440, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/fr");
      const overflow = await page.evaluate(() => {
        const doc = document.documentElement;
        return doc.scrollWidth > doc.clientWidth + 1;
      });
      expect(overflow, `overflow at ${width}px`).toBe(false);
    }
  });

  test("no uncaught page errors on home", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.goto("/fr");
    await page.waitForLoadState("domcontentloaded");
    expect(errors).toEqual([]);
  });
});
