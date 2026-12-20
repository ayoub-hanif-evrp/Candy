import { describe, expect, it } from "vitest";
import {
  emptyCart,
  mergeLine,
  setLineQuantity,
  removeLine,
  parseCart,
  purgeStaleLines,
  staleLineIds,
  cartItemCount,
  clampQty,
} from "@/lib/cart/cart";
import { CART_SCHEMA_VERSION } from "@/lib/cart/types";

describe("cart", () => {
  it("merges quantities for the same id", () => {
    let cart = emptyCart();
    cart = mergeLine(cart, "naffa", "product", 1);
    cart = mergeLine(cart, "naffa", "product", 2);
    expect(cart.lines).toHaveLength(1);
    expect(cart.lines[0].quantity).toBe(3);
  });

  it("clamps quantity and removes at zero", () => {
    expect(clampQty(99)).toBe(20);
    let cart = mergeLine(emptyCart(), "sidr", "product", 1);
    cart = setLineQuantity(cart, "sidr", 0);
    expect(cart.lines).toHaveLength(0);
  });

  it("removes lines and counts items", () => {
    let cart = mergeLine(emptyCart(), "bridal-pack", "pack", 2);
    cart = mergeLine(cart, "sidr", "product", 1);
    expect(cartItemCount(cart)).toBe(3);
    cart = removeLine(cart, "sidr");
    expect(cartItemCount(cart)).toBe(2);
  });

  it("rejects corrupt storage payloads", () => {
    expect(parseCart(null)).toBeNull();
    expect(parseCart({ version: 999, lines: [] })).toBeNull();
    const ok = parseCart({
      version: CART_SCHEMA_VERSION,
      lines: [{ id: "naffa", kind: "product", quantity: 2 }],
      updatedAt: new Date().toISOString(),
    });
    expect(ok?.lines[0].quantity).toBe(2);
  });

  it("keeps stale catalogue ids so the cart can explain them", () => {
    const cart = mergeLine(emptyCart(), "ghost", "product", 1);
    const cleaned = purgeStaleLines(cart, new Set(["naffa"]));
    expect(cleaned.lines).toHaveLength(1);
    expect(staleLineIds(cleaned, new Set(["naffa"]))).toEqual(["ghost"]);
  });
});
