-- Anonymous daily storefront visitor counts. No personal data.
CREATE TABLE "SiteVisitDay" (
    "dayKey" TEXT NOT NULL PRIMARY KEY,
    "visitors" INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE "SiteVisitorDay" (
    "dayKey" TEXT NOT NULL,
    "visitorHash" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY ("dayKey", "visitorHash")
);
