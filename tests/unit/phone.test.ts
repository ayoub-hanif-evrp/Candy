import { describe, expect, it } from "vitest";
import { normalizeMoroccanPhone } from "@/lib/commerce/phone";

describe("normalizeMoroccanPhone", () => {
  it("accepts local 06 numbers", () => {
    expect(normalizeMoroccanPhone("0612345678")).toBe("+212612345678");
  });

  it("accepts international format", () => {
    expect(normalizeMoroccanPhone("+212 6 12 34 56 78")).toBe("+212612345678");
  });

  it("rejects invalid numbers", () => {
    expect(normalizeMoroccanPhone("123")).toBeNull();
  });
});
