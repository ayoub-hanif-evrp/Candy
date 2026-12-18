import { describe, expect, it } from "vitest";
import { canTransition } from "@/lib/commerce/order-transitions";

describe("order transitions", () => {
  it("allows pending to confirmed or cancelled", () => {
    expect(canTransition("PENDING_CONFIRMATION", "CONFIRMED")).toBe(true);
    expect(canTransition("PENDING_CONFIRMATION", "CANCELLED")).toBe(true);
    expect(canTransition("PENDING_CONFIRMATION", "DELIVERED")).toBe(false);
  });

  it("requires return path after failed delivery", () => {
    expect(canTransition("DISPATCHED", "DELIVERY_FAILED")).toBe(true);
    expect(canTransition("DELIVERY_FAILED", "RETURN_EXPECTED")).toBe(true);
    expect(canTransition("RETURN_EXPECTED", "RETURN_RECEIVED")).toBe(true);
  });
});
