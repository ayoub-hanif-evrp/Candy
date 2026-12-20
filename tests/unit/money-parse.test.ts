import { describe, expect, it } from "vitest";
import { formatDhInput, parseDhToMinor } from "@/lib/money-parse";

describe("DH price parsing", () => {
  it("accepts comma and dot decimals", () => {
    expect(parseDhToMinor("95,50")).toBe(9550);
    expect(parseDhToMinor("95.50")).toBe(9550);
    expect(parseDhToMinor("95")).toBe(9500);
  });

  it("rejects invalid precision", () => {
    expect(parseDhToMinor("95,555")).toBeNull();
    expect(parseDhToMinor("abc")).toBeNull();
  });

  it("formats centimes back to DH input", () => {
    expect(formatDhInput(9550)).toBe("95,50");
    expect(formatDhInput(9500)).toBe("95");
  });
});
