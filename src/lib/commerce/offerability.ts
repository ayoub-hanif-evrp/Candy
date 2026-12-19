import { cache } from "react";
import { prisma } from "@/lib/db";
import { getCatalogue } from "@/lib/catalogue";
import { isOrderingEnabled } from "./order-mode";

export type Offerability = {
  orderable: boolean;
  priceMinor: number | null;
  reason: "ok" | "mode_disabled" | "unpriced" | "not_orderable" | "unpublished";
};

export const getOfferability = cache(async function getOfferability(
  itemId: string,
): Promise<Offerability> {
  if (!isOrderingEnabled()) {
    return {
      orderable: false,
      priceMinor: null,
      reason: "mode_disabled",
    };
  }

  const commercial = await prisma.catalogueCommercial.findUnique({
    where: { id: itemId },
  });
  const catalogue = getCatalogue();
  const product = catalogue.getProduct(itemId);
  const pack = catalogue.getPack(itemId);
  const fixturePrice = product?.priceMinor ?? pack?.priceMinor ?? null;
  const priceMinor = commercial?.priceMinor ?? fixturePrice;

  if (commercial && !commercial.published) {
    return { orderable: false, priceMinor, reason: "unpublished" };
  }
  if (!commercial?.orderable) {
    return { orderable: false, priceMinor, reason: "not_orderable" };
  }
  if (priceMinor == null) {
    return { orderable: false, priceMinor: null, reason: "unpriced" };
  }
  return { orderable: true, priceMinor, reason: "ok" };
});
