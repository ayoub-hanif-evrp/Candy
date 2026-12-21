import { expect, test } from "@playwright/test";
import { loginAsOperator } from "./admin-login";

test.describe("admin catalogue", () => {
  test("operator can open the six admin destinations after login", async ({ page }) => {
    await loginAsOperator(page);
    await expect(page.getByRole("navigation").getByRole("link")).toHaveCount(6);
    await page.goto("/fr/admin/catalogue/produits");
    await expect(page.getByRole("heading", { name: /Produits/ })).toBeVisible();
    await expect(page.getByPlaceholder("Nom français")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Filtrer" })).toHaveCount(0);
    await page.goto("/fr/admin/catalogue/categories");
    await expect(page.getByRole("heading", { name: "Catégories" })).toBeVisible();
    await page.goto("/fr/admin/catalogue/coffrets");
    await expect(page.getByRole("heading", { name: "Coffrets" })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Produits inclus" })).toBeVisible();
    await page.goto("/fr/admin/catalogue/collections");
    await expect(page.getByRole("heading", { name: "Collections" })).toBeVisible();
    await page.goto("/fr/admin/catalogue/media");
    await expect(page).toHaveURL(/\/fr\/admin\/catalogue\/produits/);
    await page.goto("/fr/admin/stock");
    await expect(page).toHaveURL(/\/fr\/admin\/catalogue\/produits/);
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
