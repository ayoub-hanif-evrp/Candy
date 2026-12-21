-- Additive fields for family-recorded sales. Existing website orders stay source=web.
ALTER TABLE "Order" ADD COLUMN "source" TEXT NOT NULL DEFAULT 'web';
ALTER TABLE "Order" ADD COLUMN "businessDate" DATETIME;
ALTER TABLE "Order" ADD COLUMN "actorId" TEXT;
ALTER TABLE "Order" ADD COLUMN "deliveredAt" DATETIME;
ALTER TABLE "Order" ADD COLUMN "collectedAt" DATETIME;

UPDATE "Order" SET "businessDate" = "createdAt" WHERE "businessDate" IS NULL;

CREATE INDEX "Order_source_businessDate_idx" ON "Order"("source", "businessDate");
CREATE INDEX "Order_orderMode_source_idx" ON "Order"("orderMode", "source");
