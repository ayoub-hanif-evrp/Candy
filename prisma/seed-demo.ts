import { PrismaClient } from "@prisma/client";
import { products, packs } from "../src/fixtures/catalogue";
import { assertDemoDatabase } from "../src/lib/db/demo-guard";

assertDemoDatabase();

const prisma = new PrismaClient();

const STOCK_IDS = [...products.map((product) => product.id), "kessa-glove"];

/** Placeholder MAD prices for isolated test databases only. */
const PLACEHOLDER_PRICES: Record<string, number> = {
  "aker-fassi-scrub": 9500,
  "hair-serum": 14900,
  mchat: 11500,
  naffa: 8900,
  "saharan-tabrima": 12500,
  sidr: 7900,
  "white-sqala": 9900,
  "hammam-pack": 38900,
  "bridal-pack": 52900,
  "hair-care-pack": 32900,
};

async function main() {
  for (const product of products) {
    const priceMinor = PLACEHOLDER_PRICES[product.id] ?? null;
    await prisma.catalogueCommercial.upsert({
      where: { id: product.id },
      create: {
        id: product.id,
        kind: "product",
        priceMinor,
        published: true,
        orderable: priceMinor != null,
      },
      update: {},
    });
  }

  for (const pack of packs) {
    const priceMinor = PLACEHOLDER_PRICES[pack.id] ?? null;
    await prisma.catalogueCommercial.upsert({
      where: { id: pack.id },
      create: {
        id: pack.id,
        kind: "pack",
        priceMinor,
        published: true,
        orderable: priceMinor != null,
      },
      update: {},
    });
  }

  for (const id of STOCK_IDS) {
    await prisma.stockUnit.upsert({
      where: { id },
      create: { id, onHand: 25, reserved: 0, lowStock: 3 },
      update: {},
    });
  }

  await prisma.deliveryZone.upsert({
    where: { key: "casablanca" },
    create: {
      id: "zone-casablanca",
      key: "casablanca",
      labelFr: "Casablanca",
      labelAr: "الدار البيضاء",
      feeMinor: 2500,
      enabled: true,
    },
    update: {},
  });

  await prisma.deliveryZone.upsert({
    where: { key: "rabat" },
    create: {
      id: "zone-rabat",
      key: "rabat",
      labelFr: "Rabat–Salé",
      labelAr: "الرباط–سلا",
      feeMinor: 3000,
      enabled: true,
    },
    update: {},
  });

  console.log("Demo seed complete on isolated database. Existing rows were not overwritten.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
