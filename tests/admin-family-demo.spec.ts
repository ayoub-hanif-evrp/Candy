import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { loginAsOperator } from "./admin-login";

const stamp = Date.now().toString(36);
const categoryFr = `Soin démo ${stamp}`;
const categoryAr = `عناية تجريبية ${stamp}`;
const productFr = `Huile démo ${stamp}`;
const productAr = `زيت تجريبي ${stamp}`;

async function makePhotos(dir: string) {
  await mkdir(dir, { recursive: true });
  const files: string[] = [];
  for (let index = 1; index <= 5; index += 1) {
    const file = path.join(dir, `demo-${index}.jpg`);
    await sharp({
      create: {
        width: 640,
        height: 640,
        channels: 3,
        background: { r: 90 + index * 20, g: 40, b: 60 },
      },
    })
      .jpeg()
      .toFile(file);
    files.push(file);
  }
  return files;
}

test.describe.configure({ mode: "serial", timeout: 120_000 });

test("operator publishes a bilingual product without a rebuild", async ({
  page,
  request,
}, testInfo) => {
  const photos = await makePhotos(testInfo.outputPath("photos"));

  await loginAsOperator(page);

  await page.goto("/fr/admin/catalogue/categories");
  await page.getByRole("button", { name: "+ Nouvelle catégorie" }).click();
  await page.getByLabel("Nom français").fill(categoryFr);
  await page.getByLabel("Nom arabe").fill(categoryAr);
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByText(categoryFr)).toBeVisible({ timeout: 20_000 });

  await page.goto("/fr/admin/catalogue/produits");
  await Promise.all([
    page.waitForURL(/\/fr\/admin\/catalogue\/produits\/product-/, { timeout: 20_000 }),
    page.getByRole("button", { name: "+ Nouveau produit" }).click(),
  ]);
  await expect(page.getByLabel("Nom français")).toBeVisible({ timeout: 20_000 });
  const editorUrl = page.url();

  await page.getByLabel("Nom français").fill(productFr);
  await page.getByLabel("Nom arabe").fill(productAr);
  await page.getByLabel("Catégorie principale").selectOption({ label: categoryFr });
  await page.getByLabel("Prix (DH)").fill("95,50");
  await page.getByLabel("Disponible à la commande").check();
  await page.locator('input[type="file"]').first().setInputFiles(photos);
  await expect(page.getByRole("button", { name: "Couverture" })).toHaveCount(5, {
    timeout: 30_000,
  });
  await page.getByRole("button", { name: "Descendre" }).first().click();
  await page.getByRole("button", { name: "Couverture" }).nth(1).click();
  await page.getByRole("button", { name: "Enregistrer le brouillon" }).click();
  await expect(page.getByText("Brouillon enregistré.")).toBeVisible({ timeout: 20_000 });

  const slug = await page.locator('input[name="slug"]').inputValue();

  await page.getByRole("link", { name: "Aperçu" }).click();
  await expect(page.getByRole("heading", { name: productFr })).toBeVisible({
    timeout: 20_000,
  });

  await page.goto(`/ar/admin/catalogue/produits`);
  await page.getByRole("link", { name: productAr }).click();
  await page.getByRole("link", { name: "معاينة" }).click();
  await expect(page.getByRole("heading", { name: productAr })).toBeVisible({
    timeout: 20_000,
  });

  await page.goto(editorUrl);
  await page.getByRole("button", { name: "Publier" }).click();
  await expect(page.getByText("Publié", { exact: true })).toBeVisible({
    timeout: 20_000,
  });

  const frSearch = await request.get(`/fr/boutique?q=${encodeURIComponent(productFr)}`);
  expect(frSearch.ok()).toBeTruthy();
  expect(await frSearch.text()).toContain(productFr);

  const arSearch = await request.get(`/ar/boutique?q=${encodeURIComponent(productAr)}`);
  expect(arSearch.ok()).toBeTruthy();
  expect(await arSearch.text()).toContain(productAr);

  const frPdp = await request.get(`/fr/produits/${slug}`);
  expect(frPdp.status()).toBe(200);
  expect(await frPdp.text()).toContain("95,50");

  const arPdp = await request.get(`/ar/produits/${slug}`);
  expect(arPdp.status()).toBe(200);

  await page.goto(`/fr/produits/${slug}`);
  await page.getByRole("button", { name: "Ajouter au panier" }).click();
  await page.goto("/fr/panier");
  await expect(page.getByText(productFr)).toBeVisible();
  await page.reload();
  await expect(page.getByText(productFr)).toBeVisible();

  await page.goto(editorUrl);
  await page.getByRole("button", { name: "Retirer de la boutique" }).click();
  await expect(page.getByText("Brouillon", { exact: true })).toBeVisible({
    timeout: 20_000,
  });

  const gone = await request.get(`/fr/produits/${slug}`);
  expect(gone.status()).toBe(404);
  const goneAr = await request.get(`/ar/produits/${slug}`);
  expect(goneAr.status()).toBe(404);

  await page.goto(editorUrl);
  await page.getByRole("button", { name: "Archiver" }).click();
});
