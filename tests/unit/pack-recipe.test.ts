import { describe, expect, it } from "vitest";
import { packAvailability, canFulfillDemand } from "@/lib/commerce/inventory";
import { aggregateComponentDemand } from "@/lib/commerce/catalogue-commercial";
import type { CommercialOffer } from "@/lib/commerce/catalogue-commercial";

const box: CommercialOffer = {
  id: "demo-box",
  kind: "pack",
  priceMinor: 9550,
  published: true,
  orderable: true,
  titleFr: "Coffret démo",
  titleAr: "باك تجريبي",
  componentIds: ["serum"],
  giftIds: ["kessa-glove"],
  componentQuantities: { serum: 2 },
  giftQuantities: { "kessa-glove": 1 },
};

describe("pack recipe quantities", () => {
  it("counts complete boxes from the scarcest required component including gifts", () => {
    const stock = new Map([
      ["serum", { available: 5 }],
      ["kessa-glove", { available: 3 }],
    ]);
    expect(packAvailability(box, stock)).toBe(2);
  });

  it("rejects two boxes plus two of the same product", () => {
    const product: CommercialOffer = {
      id: "serum",
      kind: "product",
      priceMinor: 100,
      published: true,
      orderable: true,
      titleFr: "Sérum",
      titleAr: "سيروم",
      componentIds: ["serum"],
      giftIds: [],
      componentQuantities: { serum: 1 },
    };
    const demand = aggregateComponentDemand([
      { quantity: 2, offer: box },
      { quantity: 2, offer: product },
    ]);
    expect(demand.get("serum")).toBe(6);
    const stock = new Map([
      ["serum", { available: 5 }],
      ["kessa-glove", { available: 3 }],
    ]);
    expect(canFulfillDemand(demand, stock).ok).toBe(false);
  });
});
