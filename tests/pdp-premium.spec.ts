import { expect, test } from "@playwright/test";

async function overflow(page: import("@playwright/test").Page) {
  return page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
}

test.describe("premium product experience", () => {
  test("desktop gallery stays left and info right in FR and AR", async ({
    page,
  }) => {
    for (const path of [
      "/fr/produits/gommage-aker-fassi",
      "/ar/produits/gommage-aker-fassi",
      "/fr/coffrets/coffret-hammam-marocain",
      "/ar/coffrets/coffret-mariee",
    ]) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(path);
      const gallery = page.getByTestId("gallery-image");
      const info = page.getByTestId("product-info");
      const galleryBox = await gallery.boundingBox();
      const infoBox = await info.boundingBox();
      expect(galleryBox && infoBox).toBeTruthy();
      expect(galleryBox!.x + galleryBox!.width).toBeLessThanOrEqual(infoBox!.x + 2);
    }
  });

  test("mobile gallery sits above information and purchase button is on first screen", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/fr/produits/gommage-aker-fassi");
    const gallery = page.getByTestId("gallery-image");
    const info = page.getByTestId("product-info");
    const add = page.getByTestId("add-to-bag");
    const galleryBox = await gallery.boundingBox();
    const infoBox = await info.boundingBox();
    const addBox = await add.boundingBox();
    expect(galleryBox && infoBox && addBox).toBeTruthy();
    expect(galleryBox!.y + galleryBox!.height).toBeLessThanOrEqual(infoBox!.y + 2);
    expect(galleryBox!.width).toBeGreaterThanOrEqual(260);
    expect(galleryBox!.width).toBeLessThanOrEqual(340);
    expect(addBox!.height).toBeGreaterThanOrEqual(48);
    expect(addBox!.y + addBox!.height).toBeLessThanOrEqual(844);
    expect(await overflow(page)).toBeLessThanOrEqual(1);
  });

  test("zoom control sits inside the photograph", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/fr/produits/gommage-aker-fassi");
    const image = await page.getByTestId("gallery-image").boundingBox();
    const zoom = await page.getByTestId("gallery-zoom").boundingBox();
    expect(image && zoom).toBeTruthy();
    expect(zoom!.x).toBeGreaterThanOrEqual(image!.x - 0.5);
    expect(zoom!.y).toBeGreaterThanOrEqual(image!.y - 0.5);
    expect(zoom!.x + zoom!.width).toBeLessThanOrEqual(image!.x + image!.width + 0.5);
    expect(zoom!.y + zoom!.height).toBeLessThanOrEqual(
      image!.y + image!.height + 0.5,
    );
    expect(zoom!.width).toBeGreaterThanOrEqual(44);
    expect(zoom!.height).toBeGreaterThanOrEqual(44);
  });

  test("quantity and cart updates stay consistent", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/fr/produits/gommage-aker-fassi");
    await page.evaluate(() => localStorage.removeItem("candy.cart.v1"));
    await page.reload();
    await page.getByRole("button", { name: "Augmenter la quantité" }).click();
    await expect(page.getByTestId("qty-stepper")).toContainText("2");
    await page.getByTestId("add-to-bag").click();
    await expect(page.getByRole("link", { name: "Voir le panier" })).toBeVisible();
    await page.getByRole("link", { name: "Voir le panier" }).click();
    await expect(page.getByText("2").first()).toBeVisible();
  });

  test("Arabic text is not clipped and page has no horizontal overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/ar/produits/gommage-aker-fassi");
    expect(await overflow(page)).toBeLessThanOrEqual(1);
    const heading = page.getByRole("heading", { level: 1 });
    const clipped = await heading.evaluate((node) => {
      const el = node as HTMLElement;
      return el.scrollWidth > el.clientWidth + 1;
    });
    expect(clipped).toBe(false);
  });

  test("missing product slug remains 404", async ({ page }) => {
    const missing = await page.goto("/fr/produits/does-not-exist");
    expect(missing?.status()).toBe(404);
  });
});
