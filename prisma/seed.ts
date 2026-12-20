import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

/**
 * Safe bootstrap. Creates missing records only.
 * Never overwrites stock, prices, delivery fees, settings, or order history.
 * Demo prices and stock belong in prisma/seed-demo.ts against an isolated database.
 */
async function main() {
  await prisma.appSettings.upsert({
    where: { id: 1 },
    create: {
      id: 1,
      privacyNoticeApprovedAt: null,
      sellerContact: null,
      returnPolicySummary: null,
    },
    update: {},
  });

  const defaultZones = [
    {
      id: "zone-casablanca",
      key: "casablanca",
      labelFr: "Casablanca",
      labelAr: "الدار البيضاء",
      feeMinor: 0,
    },
    {
      id: "zone-rabat",
      key: "rabat",
      labelFr: "Rabat–Salé",
      labelAr: "الرباط–سلا",
      feeMinor: 0,
    },
  ];

  for (const zone of defaultZones) {
    await prisma.deliveryZone.upsert({
      where: { key: zone.key },
      create: {
        ...zone,
        enabled: false,
      },
      update: {},
    });
  }

  const ownerEmail = process.env.CANDY_BOOTSTRAP_OWNER_EMAIL;
  const ownerPassword = process.env.CANDY_BOOTSTRAP_OWNER_PASSWORD;
  const opsEmail = process.env.CANDY_BOOTSTRAP_OPERATOR_EMAIL;
  const opsPassword = process.env.CANDY_BOOTSTRAP_OPERATOR_PASSWORD;

  if (ownerEmail && ownerPassword) {
    const existing = await prisma.adminUser.findUnique({
      where: { email: ownerEmail.toLowerCase() },
    });
    if (!existing) {
      await prisma.adminUser.create({
        data: {
          email: ownerEmail.toLowerCase(),
          name: "Owner",
          passwordHash: await hash(ownerPassword, 12),
          role: "owner",
        },
      });
    }
  }

  if (opsEmail && opsPassword) {
    const existing = await prisma.adminUser.findUnique({
      where: { email: opsEmail.toLowerCase() },
    });
    if (!existing) {
      await prisma.adminUser.create({
        data: {
          email: opsEmail.toLowerCase(),
          name: "Operator",
          passwordHash: await hash(opsPassword, 12),
          role: "operator",
        },
      });
    }
  }

  console.log("Bootstrap complete. Existing records were left unchanged.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
