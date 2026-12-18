import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { products, packs } from "../src/fixtures/catalogue";

const prisma = new PrismaClient();

const STOCK_IDS = [
  ...products.map((p) => p.id),
  "kessa-glove",
] as const;

/** Test-mode only synthetic prices (centimes) — NOT production prices. */
const TEST_PRICES: Record<string, number> = {
  "aker-fassi-scrub": 8900,
  "hair-serum": 12900,
  mchat: 9900,
  naffa: 7900,
  "saharan-tabrima": 10900,
  sidr: 6900,
  "white-sqala": 8900,
  "hammam-pack": 34900,
  "bridal-pack": 44900,
  "hair-care-pack": 29900,
};

async function main() {
  const orderMode = (process.env.CANDY_ORDER_MODE ?? "disabled").toLowerCase();
  const isTest = orderMode === "test";

  for (const product of products) {
    await prisma.catalogueCommercial.upsert({
      where: { id: product.id },
      create: {
        id: product.id,
        kind: "product",
        priceMinor: isTest ? TEST_PRICES[product.id] ?? null : null,
        published: true,
        orderable: isTest,
      },
      update: {},
    });
  }

  for (const pack of packs) {
    await prisma.catalogueCommercial.upsert({
      where: { id: pack.id },
      create: {
        id: pack.id,
        kind: "pack",
        priceMinor: isTest ? TEST_PRICES[pack.id] ?? null : null,
        published: true,
        orderable: isTest,
      },
      update: {},
    });
  }

  for (const id of STOCK_IDS) {
    await prisma.stockUnit.upsert({
      where: { id },
      create: {
        id,
        onHand: isTest ? 20 : 0,
        reserved: 0,
        lowStock: 3,
      },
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
      feeMinor: isTest ? 2500 : 0,
      enabled: isTest,
    },
    update: isTest
      ? { feeMinor: 2500, enabled: true }
      : {},
  });

  await prisma.deliveryZone.upsert({
    where: { key: "rabat" },
    create: {
      id: "zone-rabat",
      key: "rabat",
      labelFr: "Rabat–Salé",
      labelAr: "الرباط–سلا",
      feeMinor: isTest ? 3000 : 0,
      enabled: isTest,
    },
    update: isTest ? { feeMinor: 3000, enabled: true } : {},
  });

  await prisma.appSettings.upsert({
    where: { id: 1 },
    create: {
      id: 1,
      privacyNoticeApprovedAt: isTest ? new Date() : null,
      sellerContact: isTest ? "test@candy.local" : null,
      returnPolicySummary: isTest
        ? "Politique de retour de test — à remplacer."
        : null,
    },
    update: {},
  });

  const ownerEmail = process.env.CANDY_BOOTSTRAP_OWNER_EMAIL;
  const ownerPassword = process.env.CANDY_BOOTSTRAP_OWNER_PASSWORD;
  const opsEmail = process.env.CANDY_BOOTSTRAP_OPERATOR_EMAIL;
  const opsPassword = process.env.CANDY_BOOTSTRAP_OPERATOR_PASSWORD;

  if (ownerEmail && ownerPassword) {
    const passwordHash = await hash(ownerPassword, 12);
    await prisma.adminUser.upsert({
      where: { email: ownerEmail.toLowerCase() },
      create: {
        email: ownerEmail.toLowerCase(),
        name: "Owner",
        passwordHash,
        role: "owner",
      },
      update: {},
    });
  }

  if (opsEmail && opsPassword) {
    const passwordHash = await hash(opsPassword, 12);
    await prisma.adminUser.upsert({
      where: { email: opsEmail.toLowerCase() },
      create: {
        email: opsEmail.toLowerCase(),
        name: "Operator",
        passwordHash,
        role: "operator",
      },
      update: {},
    });
  }

  console.log(
    `Seed complete. orderMode=${orderMode} testPrices=${isTest} (synthetic only).`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
