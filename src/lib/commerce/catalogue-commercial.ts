import { getCatalogue } from "@/lib/catalogue";
import { cache } from "react";
import { prisma } from "@/lib/db";
import type { ItemKind } from "@prisma/client";

export type CommercialOffer = {
  id: string;
  kind: "product" | "pack";
  priceMinor: number | null;
  published: boolean;
  orderable: boolean;
  titleFr: string;
  titleAr: string;
  thumbSrc?: string;
  componentIds: string[];
  giftIds: string[];
  componentQuantities?: Record<string, number>;
  giftQuantities?: Record<string, number>;
  recipeKey?: string;
};

export const getCommercialMap = cache(async function getCommercialMap(): Promise<Map<string, {
  priceMinor: number | null;
  published: boolean;
  orderable: boolean;
}>> {
  const rows = await prisma.catalogueCommercial.findMany();
  return new Map(
    rows.map((row) => [
      row.id,
      {
        priceMinor: row.priceMinor,
        published: row.published,
        orderable: row.orderable,
      },
    ]),
  );
});

export async function resolveOffers(
  lines: { id: string; kind: "product" | "pack"; quantity: number }[],
): Promise<{ offers: CommercialOffer[]; errors: string[] }> {
  const catalogue = await getCatalogue();
  const commercial = await getCommercialMap();
  const offers: CommercialOffer[] = [];
  const errors: string[] = [];

  for (const line of lines) {
    const overlay = commercial.get(line.id);
    if (line.kind === "product") {
      const product = catalogue.getProduct(line.id);
      if (!product) {
        errors.push(`unknown:${line.id}`);
        continue;
      }
      const media = catalogue.getPrimaryMedia(product);
      offers.push({
        id: product.id,
        kind: "product",
        priceMinor: overlay?.priceMinor ?? null,
        published: overlay?.published ?? true,
        orderable: overlay?.orderable ?? false,
        titleFr: product.title.fr,
        titleAr: product.title.ar,
        thumbSrc: media?.thumbSrc ?? media?.src,
        componentIds: [product.id],
        giftIds: [],
        componentQuantities: { [product.id]: 1 },
      });
    } else {
      const pack = catalogue.getPack(line.id);
      if (!pack) {
        errors.push(`unknown:${line.id}`);
        continue;
      }
      const media = catalogue.getPrimaryMedia(pack, ["closed", "open", "primary"]);
      offers.push({
        id: pack.id,
        kind: "pack",
        priceMinor: overlay?.priceMinor ?? null,
        published: overlay?.published ?? true,
        orderable: overlay?.orderable ?? false,
        titleFr: pack.publicTitle.fr,
        titleAr: pack.publicTitle.ar,
        thumbSrc: media?.thumbSrc ?? media?.src,
        componentIds: [...pack.componentIds],
        giftIds: [...(pack.giftIds ?? [])],
        componentQuantities: pack.componentQuantities,
        giftQuantities: pack.giftQuantities,
        recipeKey: JSON.stringify({
          components: pack.componentQuantities ?? pack.componentIds,
          gifts: pack.giftQuantities ?? pack.giftIds ?? [],
        }),
      });
    }
  }

  return { offers, errors };
}

export function toPrismaKind(kind: "product" | "pack"): ItemKind {
  return kind;
}

/** Aggregate finished-unit demand including gifts (not priced). */
export function aggregateComponentDemand(
  lines: { quantity: number; offer: CommercialOffer }[],
): Map<string, number> {
  const demand = new Map<string, number>();
  for (const { quantity, offer } of lines) {
    for (const componentId of new Set(offer.componentIds)) {
      const perBox = offer.componentQuantities?.[componentId] ?? 1;
      demand.set(componentId, (demand.get(componentId) ?? 0) + perBox * quantity);
    }
    for (const giftId of new Set(offer.giftIds)) {
      const perBox = offer.giftQuantities?.[giftId] ?? 1;
      demand.set(giftId, (demand.get(giftId) ?? 0) + perBox * quantity);
    }
  }
  return demand;
}
