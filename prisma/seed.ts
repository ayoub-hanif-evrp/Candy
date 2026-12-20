import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { products, packs } from "../src/fixtures/catalogue";

const prisma = new PrismaClient();

const STOCK_IDS = [
  ...products.map((p) => p.id),
  "kessa-glove",
] as const;

/** Test-only placeholder MAD prices (centimes). Never treated as live commercial prices. */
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
  const orderMode = (process.env.CANDY_ORDER_MODE ?? "disabled").toLowerCase();
  const enableCommerce = orderMode === "test" || orderMode === "live";
  const seedTestPrices = orderMode === "test";

  for (const product of products) {
    const priceMinor = seedTestPrices
      ? (PLACEHOLDER_PRICES[product.id] ?? null)
      : null;
    await prisma.catalogueCommercial.upsert({
      where: { id: product.id },
      create: {
        id: product.id,
        kind: "product",
        priceMinor,
        published: true,
        orderable: seedTestPrices && priceMinor != null,
      },
      update: seedTestPrices
        ? {
            priceMinor,
            published: true,
            orderable: priceMinor != null,
          }
        : {},
    });
  }

  for (const pack of packs) {
    const priceMinor = seedTestPrices
      ? (PLACEHOLDER_PRICES[pack.id] ?? null)
      : null;
    await prisma.catalogueCommercial.upsert({
      where: { id: pack.id },
      create: {
        id: pack.id,
        kind: "pack",
        priceMinor,
        published: true,
        orderable: seedTestPrices && priceMinor != null,
      },
      update: seedTestPrices
        ? {
            priceMinor,
            published: true,
            orderable: priceMinor != null,
          }
        : {},
    });
  }

  for (const id of STOCK_IDS) {
    await prisma.stockUnit.upsert({
      where: { id },
      create: {
        id,
        onHand: enableCommerce ? 25 : 0,
        reserved: 0,
        lowStock: 3,
      },
      update: enableCommerce ? { onHand: 25 } : {},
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
      enabled: enableCommerce,
    },
    update: { feeMinor: 2500, enabled: enableCommerce },
  });

  await prisma.deliveryZone.upsert({
    where: { key: "rabat" },
    create: {
      id: "zone-rabat",
      key: "rabat",
      labelFr: "Rabat–Salé",
      labelAr: "الرباط–سلا",
      feeMinor: 3000,
      enabled: enableCommerce,
    },
    update: { feeMinor: 3000, enabled: enableCommerce },
  });

  await prisma.appSettings.upsert({
    where: { id: 1 },
    create: {
      id: 1,
      privacyNoticeApprovedAt: enableCommerce ? new Date() : null,
      sellerContact: "+212 603-471007",
      returnPolicySummary:
        "Contactez candy. sur WhatsApp sous 7 jours pour un produit non ouvert.",
    },
    update: {
      sellerContact: "+212 603-471007",
      privacyNoticeApprovedAt: enableCommerce ? new Date() : null,
    },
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
    `Seed complete. orderMode=${orderMode} commerce=${enableCommerce} testPrices=${seedTestPrices}.`,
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
