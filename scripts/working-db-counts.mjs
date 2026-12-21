import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({
  datasources: { db: { url: "file:./dev.db" } },
});
const result = {
  items: await prisma.catalogItem.count(),
  products: await prisma.catalogItem.count({
    where: { kind: "product", lifecycle: "published" },
  }),
  packs: await prisma.catalogItem.count({
    where: { kind: "pack", lifecycle: "published" },
  }),
  users: await prisma.adminUser.count(),
  orders: await prisma.order.count(),
};
console.log(JSON.stringify(result));
await prisma.$disconnect();
