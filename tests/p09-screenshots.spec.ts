import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";
import { loginAsOperator } from "./admin-login";

const prisma = new PrismaClient({
  datasources: { db: { url: "file:./test.db" } },
});
const dir = path.join(process.cwd(), "artifacts", "p09");

test.describe.configure({ mode: "serial", timeout: 240_000 });

test.beforeAll(async () => {
  fs.mkdirSync(dir, { recursive: true });
});

test.afterAll(async () => {
  await prisma.$disconnect();
});

async function capture(
  page: import("@playwright/test").Page,
  name: string,
  url: string,
  size: { width: number; height: number },
) {
  await page.setViewportSize(size);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url, { waitUntil: "networkidle" });
  const file = path.join(dir, `${name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  expect(fs.existsSync(file)).toBe(true);
}

async function clearAdminOrders() {
  await prisma.order.deleteMany({ where: { publicRef: { startsWith: "P09-DEMO-" } } });
}

async function seedSyntheticOrders() {
  const now = new Date();
  await prisma.order.create({
    data: {
      publicRef: "P09-DEMO-1",
      receiptToken: "p09-demo-token-1",
      idempotencyKey: "p09-demo-1",
      fingerprint: "p09-demo-1",
      status: "PREPARING",
      locale: "fr",
      customerName: "DEMO P09 Amina",
      phoneE164: "+212600000001",
      zoneKey: "casablanca",
      zoneLabelFr: "Casablanca",
      zoneLabelAr: "الدار البيضاء",
      address: "Adresse synthétique",
      subtotalMinor: 19100,
      shippingMinor: 0,
      totalMinor: 19100,
      orderMode: "test",
      quoteFingerprint: "manual",
      source: "admin",
      businessDate: now,
      lines: {
        create: {
          itemId: "aker-fassi-scrub",
          kind: "product",
          titleFr: "Gommage à l'Aker Fassi",
          titleAr: "كوماج بالعكر الفاسي",
          quantity: 2,
          unitPriceMinor: 9550,
          lineTotalMinor: 19100,
          componentsJson: JSON.stringify({
            componentIds: ["aker-fassi-scrub"],
            giftIds: [],
            componentQuantities: { "aker-fassi-scrub": 1 },
            giftQuantities: {},
          }),
        },
      },
    },
  });
  await prisma.order.create({
    data: {
      publicRef: "P09-DEMO-2",
      receiptToken: "p09-demo-token-2",
      idempotencyKey: "p09-demo-2",
      fingerprint: "p09-demo-2",
      status: "DISPATCHED",
      locale: "fr",
      customerName: "DEMO P09 Sara",
      phoneE164: "+212600000002",
      zoneKey: "rabat",
      zoneLabelFr: "Rabat",
      zoneLabelAr: "الرباط",
      address: "Adresse synthétique",
      subtotalMinor: 38900,
      shippingMinor: 0,
      totalMinor: 38900,
      orderMode: "test",
      quoteFingerprint: "manual",
      source: "admin",
      businessDate: now,
      lines: {
        create: {
          itemId: "hammam-pack",
          kind: "pack",
          titleFr: "Coffret Hammam marocain",
          titleAr: "باك الحمام المغربي",
          quantity: 1,
          unitPriceMinor: 38900,
          lineTotalMinor: 38900,
          componentsJson: JSON.stringify({
            componentIds: [],
            giftIds: [],
          }),
        },
      },
    },
  });
  await prisma.order.create({
    data: {
      publicRef: "P09-DEMO-3",
      receiptToken: "p09-demo-token-3",
      idempotencyKey: "p09-demo-3",
      fingerprint: "p09-demo-3",
      status: "DELIVERED",
      locale: "fr",
      customerName: "DEMO P09 Lina",
      phoneE164: "+212600000003",
      zoneKey: "casablanca",
      zoneLabelFr: "Casablanca",
      zoneLabelAr: "الدار البيضاء",
      address: "Adresse synthétique",
      subtotalMinor: 9500,
      shippingMinor: 0,
      totalMinor: 9500,
      orderMode: "test",
      quoteFingerprint: "manual",
      source: "admin",
      businessDate: now,
      deliveredAt: now,
      collectedAt: now,
      codCollectedMinor: 9500,
      codStatus: "REPORTED_COLLECTED",
      lines: {
        create: {
          itemId: "aker-fassi-scrub",
          kind: "product",
          titleFr: "Gommage à l'Aker Fassi",
          titleAr: "كوماج بالعكر الفاسي",
          quantity: 1,
          unitPriceMinor: 9500,
          lineTotalMinor: 9500,
          componentsJson: JSON.stringify({
            componentIds: ["aker-fassi-scrub"],
            giftIds: [],
          }),
        },
      },
    },
  });
}

test("capture empty and populated P09 admin and cart screens", async ({ page }) => {
  await clearAdminOrders();
  await loginAsOperator(page, "fr");
  await capture(page, "admin-fr-dashboard-empty-1440", "/fr/admin", {
    width: 1440,
    height: 900,
  });
  await capture(page, "admin-fr-dashboard-empty-390", "/fr/admin", {
    width: 390,
    height: 844,
  });

  await seedSyntheticOrders();

  const pages: Array<[string, string]> = [
    ["dashboard", "/admin"],
    ["orders", "/admin/orders"],
    ["order-form", "/admin/orders/nouvelle"],
    ["deliveries", "/admin/livraisons"],
    ["products", "/admin/catalogue/produits"],
    ["packs", "/admin/catalogue/coffrets"],
    ["pack-editor", "/admin/catalogue/coffrets/hammam-pack"],
    ["categories", "/admin/catalogue/categories"],
  ];

  for (const locale of ["fr", "ar"] as const) {
    for (const [name, href] of pages) {
      await capture(page, `admin-${locale}-${name}-1440`, `/${locale}${href}`, {
        width: 1440,
        height: 900,
      });
      await capture(page, `admin-${locale}-${name}-390`, `/${locale}${href}`, {
        width: 390,
        height: 844,
      });
    }
    await capture(page, `admin-${locale}-products-320`, `/${locale}/admin/catalogue/produits`, {
      width: 320,
      height: 844,
    });
  }

  await page.goto("/fr/produits/gommage-aker-fassi");
  await page.getByRole("button", { name: "Ajouter au panier" }).click();
  await capture(page, "panier-fr-1440", "/fr/panier", { width: 1440, height: 900 });
  await capture(page, "panier-fr-390", "/fr/panier", { width: 390, height: 844 });
  await capture(page, "panier-fr-320", "/fr/panier", { width: 320, height: 844 });
  await capture(page, "home-fr-390", "/fr", { width: 390, height: 844 });
  await capture(page, "home-ar-390", "/ar", { width: 390, height: 844 });
  await capture(page, "panier-ar-390", "/ar/panier", { width: 390, height: 844 });
});
