import { expect, test } from "@playwright/test";
import {
  accessories,
  packs,
  products,
} from "../src/fixtures/catalogue";

test.describe("authoritative catalogue", () => {
  test("has seven products and three packs with exact recipes", () => {
    expect(products).toHaveLength(7);
    expect(packs).toHaveLength(3);

    const hammam = packs.find((p) => p.id === "hammam-pack");
    const bridal = packs.find((p) => p.id === "bridal-pack");
    const hair = packs.find((p) => p.id === "hair-care-pack");

    expect(hammam?.componentIds).toEqual([
      "saharan-tabrima",
      "naffa",
      "white-sqala",
      "aker-fassi-scrub",
    ]);
    expect(hammam?.giftIds ?? []).toEqual([]);

    expect(bridal?.componentIds).toEqual([
      "saharan-tabrima",
      "naffa",
      "white-sqala",
      "aker-fassi-scrub",
      "mchat",
    ]);
    expect(bridal?.giftIds).toEqual(["kessa-glove"]);

    expect(hair?.componentIds).toEqual(["mchat", "hair-serum", "naffa"]);
    expect(hair?.giftIds ?? []).toEqual([]);

    expect(products.some((p) => p.id === "sidr")).toBe(true);
    for (const pack of packs) {
      expect(pack.componentIds.includes("sidr")).toBe(false);
    }

    expect(accessories).toHaveLength(1);
    expect(accessories[0]?.saleable).toBe(false);
  });

  test("omits invented fixture prices and fragrance packs", () => {
    for (const item of [...products, ...packs]) {
      expect(item.priceMinor).toBeUndefined();
    }
    expect(packs.some((p) => /musk|perfume|parfum|عطر/i.test(p.id))).toBe(
      false,
    );
  });
});
