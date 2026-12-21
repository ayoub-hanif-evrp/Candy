import { PrismaClient } from "@prisma/client";

async function counts(url) {
  const prisma = new PrismaClient({ datasources: { db: { url } } });
  const result = {
    items: await prisma.catalogItem.count(),
    products: await prisma.catalogItem.count({ where: { kind: "product" } }),
    packs: await prisma.catalogItem.count({ where: { kind: "pack" } }),
    orders: await prisma.order.count(),
    stock: await prisma.stockUnit.count(),
    users: await prisma.adminUser.count(),
    media: await prisma.mediaAsset.count(),
    commercial: await prisma.catalogueCommercial.count(),
    categories: await prisma.category.count(),
  };
  await prisma.$disconnect();
  return result;
}

const src = await counts("file:./dev.db");
const rst = await counts("file:../backups/restore-check-p09.db");
const match = JSON.stringify(src) === JSON.stringify(rst);
console.log(JSON.stringify({ src, rst, match }, null, 2));
if (!match) process.exit(1);
