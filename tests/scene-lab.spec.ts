import { expect, test } from "@playwright/test";

test.describe("scene lab", () => {
  test("controls open and close the box", async ({ page }) => {
    await page.goto("/fr/scene-lab");
    const open = page.getByRole("button", { name: /ouvrir la boîte/i });
    const close = page.getByRole("button", { name: /fermer la boîte/i });
    const reset = page.getByRole("button", { name: /réinitialiser/i });

    await expect(open).toBeVisible();
    await expect(page.getByText(/état\s*:\s*fermée/i)).toBeVisible();

    await open.click();
    await expect(page.getByText(/état\s*:\s*(ouverture|ouverte)/i)).toBeVisible();
    await expect(page.getByText(/état\s*:\s*ouverte/i)).toBeVisible({
      timeout: 5000,
    });

    await close.click();
    await expect(page.getByText(/état\s*:\s*fermée/i)).toBeVisible({
      timeout: 5000,
    });

    await open.click();
    await reset.click();
    await expect(page.getByText(/état\s*:\s*fermée/i)).toBeVisible();
  });

  test("forced fallback shows poster", async ({ page }) => {
    await page.goto("/fr/scene-lab?fallback=1");
    await expect(page.getByRole("img", { name: /aperçu statique|candy/i })).toBeVisible();
  });

  test("reduced motion still exposes controls", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/fr/scene-lab");
    await page.getByRole("button", { name: /ouvrir la boîte/i }).click();
    await expect(page.getByText(/état\s*:\s*ouverte/i)).toBeVisible();
  });
});
