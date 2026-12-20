import { cache } from "react";
import { getCatalogue } from "@/lib/catalogue";
import { getCommercialMap } from "@/lib/commerce/catalogue-commercial";
import { isOrderingEnabled } from "@/lib/commerce/order-mode";

export type StorefrontOffer = {
  id: string;
  priceMinor: number | null;
  published: boolean;
  orderable: boolean;
};

function resolveOffer(
  id: string,
  row:
    | { priceMinor: number | null; published: boolean; orderable: boolean }
    | undefined,
): StorefrontOffer {
  const published = row?.published ?? true;
  const priceMinor = published ? (row?.priceMinor ?? null) : null;
  const orderable =
    isOrderingEnabled() &&
    published &&
    Boolean(row?.orderable) &&
    priceMinor != null;

  return { id, priceMinor, published, orderable };
}

/**
 * Approved storefront commercial state.
 * Prices come from the admin catalogue overlay only — never from fixture placeholders.
 */
export const getStorefrontOffer = cache(async function getStorefrontOffer(
  id: string,
): Promise<StorefrontOffer> {
  const commercial = await getCommercialMap();
  return resolveOffer(id, commercial.get(id));
});

export const getStorefrontOfferMap = cache(
  async function getStorefrontOfferMap(): Promise<Map<string, StorefrontOffer>> {
    const catalogue = await getCatalogue();
    const commercial = await getCommercialMap();
    const map = new Map<string, StorefrontOffer>();
    const ids = [
      ...catalogue.listProducts().map((item) => item.id),
      ...catalogue.listPacks().map((item) => item.id),
    ];
    for (const id of ids) {
      map.set(id, resolveOffer(id, commercial.get(id)));
    }
    return map;
  },
);

export function displayPrice(
  offers: Map<string, StorefrontOffer>,
  id: string,
): number | null {
  return offers.get(id)?.priceMinor ?? null;
}
