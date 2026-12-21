import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient({ datasources: { db: { url: "file:./test.db" } } });
const rows = await prisma.catalogueCommercial.findMany({
  select: { id: true, priceMinor: true, orderable: true, published: true },
});
console.log(JSON.stringify(rows, null, 2));
await prisma.$disconnect();
