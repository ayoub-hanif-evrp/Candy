import { cache } from "react";
import { getCatalogue } from "@/lib/catalogue";
import { getCommercialMap } from "./catalogue-commercial";
import { isOrderingEnabled } from "./order-mode";

export type Offerability = {
  orderable: boolean;
  priceMinor: number | null;
  reason: "ok" | "mode_disabled" | "unpriced" | "not_orderable" | "unpublished";
};

export const getOfferability = cache(async function getOfferability(
  itemId: string,
): Promise<Offerability> {
  const catalogue = await getCatalogue();
  const known =
    Boolean(catalogue.getProduct(itemId)) || Boolean(catalogue.getPack(itemId));
  if (!known) {
    return { orderable: false, priceMinor: null, reason: "not_orderable" };
  }

  const commercial = await getCommercialMap();
  const row = commercial.get(itemId);
  const published = row?.published ?? true;
  const priceMinor = published ? (row?.priceMinor ?? null) : null;

  if (!isOrderingEnabled()) {
    return {
      orderable: false,
      priceMinor,
      reason: "mode_disabled",
    };
  }

  if (row && !row.published) {
    return { orderable: false, priceMinor: null, reason: "unpublished" };
  }
  if (!row?.orderable) {
    return { orderable: false, priceMinor, reason: "not_orderable" };
  }
  if (priceMinor == null) {
    return { orderable: false, priceMinor: null, reason: "unpriced" };
  }
  return { orderable: true, priceMinor, reason: "ok" };
});
