import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { loginAsOperator } from "./admin-login";

const prisma = new PrismaClient({
  datasources: { db: { url: "file:./test.db" } },
});

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  await prisma.catalogueCommercial.update({
    where: { id: "aker-fassi-scrub" },
    data: { priceMinor: 9550 },
  });
});

test.afterAll(async () => {
  await prisma.catalogueCommercial.update({
    where: { id: "aker-fassi-scrub" },
    data: { priceMinor: 9500 },
  });
  await prisma.$disconnect();
});

async function addScrubAndPack(page: import("@playwright/test").Page, locale: "fr" | "ar") {
  const add = locale === "ar" ? "أضيفوا إلى السلة" : "Ajouter au panier";
  const increase = locale === "ar" ? "زيادة الكمية" : "Augmenter la quantité";
  await page.goto(`/${locale}/produits/gommage-aker-fassi`);
  await page.getByRole("button", { name: add }).click();
  await page.goto(`/${locale}/panier`);
  await page.getByRole("button", { name: increase }).click();
  await page.goto(`/${locale}/coffrets/coffret-hammam-marocain`);
  await page.getByRole("button", { name: add }).click();
  await page.goto(`/${locale}/panier`);
}

test("WhatsApp handoff stays local and never creates an order", async ({
  page,
  request,
  context,
}) => {
  const before = await prisma.order.count();
  const dashboardBefore = await prisma.order.count({ where: { source: "admin" } });
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await context.route("https://wa.me/**", async (route) => {
    await route.fulfill({ status: 200, body: "intercepted" });
  });

  await addScrubAndPack(page, "fr");
  const checkout = page.getByRole("link", { name: "Passer la commande" });
  await expect(checkout).toBeVisible({ timeout: 20_000 });
  const href = await checkout.getAttribute("href");
  expect(href).toMatch(/^https:\/\/wa\.me\/212000000001\?text=/);
  const decoded = decodeURIComponent(href!.split("text=")[1] ?? "");
  const quote = await request.post("/api/quote", {
    data: {
      locale: "fr",
      lines: [
        { id: "aker-fassi-scrub", kind: "product", quantity: 2 },
        { id: "hammam-pack", kind: "pack", quantity: 1 },
      ],
    },
  });
  const quoteJson = await quote.json();
  expect(quoteJson.ok).toBeTruthy();
  expect(quoteJson.money.subtotalMinor).toBe(58000);
  expect(decoded).toContain("Gommage");
  expect(decoded).toContain("Hammam");
  expect(decoded).toContain("*Panier*");
  expect(decoded).toContain("Quantité : 2");
  expect(decoded).toContain("(coffret)");
  expect(decoded).toContain("*Récapitulatif*");
  expect(decoded).toMatch(/95,50/);
  expect(decoded).toMatch(/389/);
  expect(decoded).toMatch(/580/);
  expect(decoded).not.toMatch(/212603471007/);
  expect(decoded).not.toMatch(/0612/);

  await checkout.click();
  await page.goto("/fr/panier");
  await expect(page.getByText(/Gommage/)).toBeVisible();
  await page.reload();
  await expect(page.getByRole("link", { name: "Passer la commande" })).toBeVisible();
  await page.getByRole("button", { name: "Copier le message" }).click();
  await expect(
    page.getByText(/Message copié\.|Copie impossible/),
  ).toBeVisible();

  const retired = await request.post("/api/orders", {
    data: { hello: "nope" },
  });
  expect(retired.status()).toBe(410);

  const commande = await request.get("/fr/commande", { maxRedirects: 0 });
  expect([307, 308, 302]).toContain(commande.status());
  const commandeAr = await request.get("/ar/commande", { maxRedirects: 0 });
  expect([307, 308, 302]).toContain(commandeAr.status());

  await page.goto("/ar/panier");
  await expect(page.getByRole("link", { name: "إتمام الطلب" })).toBeVisible();
  const arHref = await page.getByRole("link", { name: "إتمام الطلب" }).getAttribute("href");
  const arText = decodeURIComponent(arHref!.split("text=")[1] ?? "");
  expect(arText).toContain("السلام عليكم كاندي");
  expect(arText).toContain("*السلة*");
  expect(arText).toContain("الكمية:");
  expect(arText).toContain("*الخلاصة*");
  expect(arText).toMatch(/580|٥٨٠/);

  const after = await prisma.order.count();
  expect(after).toBe(before);
  expect(await prisma.order.count({ where: { source: "admin" } })).toBe(dashboardBefore);
});

test("copy fallback is available on the cart", async ({ page }) => {
  await page.goto("/fr/produits/gommage-aker-fassi");
  await page.getByRole("button", { name: "Ajouter au panier" }).click();
  await page.goto("/fr/panier");
  await expect(page.getByRole("button", { name: "Copier le message" })).toBeVisible({
    timeout: 20_000,
  });
});

test("empty cart has no WhatsApp checkout", async ({ page }) => {
  await page.goto("/fr/panier");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByRole("link", { name: "Passer la commande" })).toHaveCount(0);
});

test("admin records one negotiated sale without changing catalogue prices", async ({
  page,
}) => {
  await loginAsOperator(page);
  const beforePrice = await prisma.catalogueCommercial.findUnique({
    where: { id: "aker-fassi-scrub" },
  });
  const beforeOrders = await prisma.order.count({
    where: { customerName: "Amina Test" },
  });
  await page.goto("/fr/admin/orders/nouvelle");
  await page.getByLabel("Client").fill("Amina Test");
  await page.getByLabel("Téléphone").fill("0612345678");
  await page.getByLabel("Ville").fill("Casablanca");
  const option = page.locator("select option").filter({ hasText: "Gommage" }).first();
  const value = await option.getAttribute("value");
  await page.locator("select").selectOption(value ?? "");
  await page.getByRole("button", { name: "Ajouter" }).click();
  await page.getByLabel("Quantité").fill("2");
  await page.getByLabel("Prix (DH)").fill("110");
  await page.getByRole("button", { name: "Enregistrer" }).dblclick();
  await expect(page).toHaveURL(/\/fr\/admin\/orders\/(?!nouvelle)/, { timeout: 20_000 });
  await expect(page.getByText("Amina Test")).toBeVisible();
  const created = await prisma.order.findMany({
    where: { customerName: "Amina Test" },
    include: { lines: true },
  });
  expect(created.length).toBe(beforeOrders + 1);
  expect(created.at(-1)?.source).toBe("admin");
  expect(created.at(-1)?.status).toBe("PREPARING");
  expect(created.at(-1)?.lines[0]?.unitPriceMinor).toBe(11000);
  expect(created.at(-1)?.codCollectedMinor).toBeNull();
  const afterPrice = await prisma.catalogueCommercial.findUnique({
    where: { id: "aker-fassi-scrub" },
  });
  expect(afterPrice?.priceMinor).toBe(beforePrice?.priceMinor);
});
