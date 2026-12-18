import { describe, expect, it } from "vitest";
import {
  availableOf,
  canFulfillDemand,
  packAvailability,
} from "@/lib/commerce/inventory";
import type { CommercialOffer } from "@/lib/commerce/catalogue-commercial";
import { aggregateComponentDemand } from "@/lib/commerce/catalogue-commercial";

describe("inventory math", () => {
  it("computes available as onHand - reserved", () => {
    expect(availableOf(10, 3)).toBe(7);
    expect(availableOf(2, 5)).toBe(0);
  });

  it("aggregates shared components across packs and singles", () => {
    const naffa: CommercialOffer = {
      id: "naffa",
      kind: "product",
      priceMinor: 100,
      published: true,
      orderable: true,
      titleFr: "Naffa",
      titleAr: "نفة",
      componentIds: ["naffa"],
      giftIds: [],
    };
    const bridal: CommercialOffer = {
      id: "bridal-pack",
      kind: "pack",
      priceMinor: 400,
      published: true,
      orderable: true,
      titleFr: "Bridal",
      titleAr: "عروس",
      componentIds: [
        "saharan-tabrima",
        "naffa",
        "white-sqala",
        "aker-fassi-scrub",
        "mchat",
      ],
      giftIds: ["kessa-glove"],
    };
    const demand = aggregateComponentDemand([
      { quantity: 1, offer: naffa },
      { quantity: 2, offer: bridal },
    ]);
    expect(demand.get("naffa")).toBe(3);
    expect(demand.get("kessa-glove")).toBe(2);
  });

  it("pack availability is the component floor including gift", () => {
    const offer: CommercialOffer = {
      id: "bridal-pack",
      kind: "pack",
      priceMinor: 1,
      published: true,
      orderable: true,
      titleFr: "x",
      titleAr: "x",
      componentIds: ["naffa", "mchat"],
      giftIds: ["kessa-glove"],
    };
    const stock = new Map([
      ["naffa", { available: 5 }],
      ["mchat", { available: 2 }],
      ["kessa-glove", { available: 1 }],
    ]);
    expect(packAvailability(offer, stock)).toBe(1);
  });

  it("reports shortfalls for unmet demand", () => {
    const demand = new Map([["naffa", 4]]);
    const stock = new Map([["naffa", { available: 2 }]]);
    const result = canFulfillDemand(demand, stock);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.shortfalls[0].need).toBe(4);
    }
  });
});
