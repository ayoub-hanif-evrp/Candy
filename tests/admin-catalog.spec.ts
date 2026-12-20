import { expect, test } from "@playwright/test";
import { loginAsOperator } from "./admin-login";

test.describe("admin catalogue", () => {
  test("operator can open catalogue screens after login", async ({ page }) => {
    await loginAsOperator(page);
    await page.goto("/fr/admin/catalogue/produits");
    await expect(page.getByRole("heading", { name: "Produits" })).toBeVisible();
    await page.goto("/fr/admin/catalogue/categories");
    await expect(page.getByRole("heading", { name: "Catégories" })).toBeVisible();
    await page.goto("/fr/admin/catalogue/collections");
    await expect(page.getByRole("heading", { name: "Collections" })).toBeVisible();
    await page.goto("/fr/admin/catalogue/media");
    await expect(page.getByRole("heading", { name: "Médiathèque" })).toBeVisible();
  });

  test("rejects a non-image upload", async ({ page, request }) => {
    await loginAsOperator(page);
    const cookies = await page.context().cookies();
    const cookie = cookies.map((item) => `${item.name}=${item.value}`).join("; ");
    const response = await request.post("/api/admin/media", {
      headers: { cookie },
      multipart: {
        file: {
          name: "notes.txt",
          mimeType: "text/plain",
          buffer: Buffer.from("not an image"),
        },
      },
    });
    expect(response.status()).toBe(400);
  });
});

test("missing product slug is a real 404", async ({ request }) => {
  const response = await request.get("/fr/produits/slug-inexistant");
  expect(response.status()).toBe(404);
});
