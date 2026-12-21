import { describe, expect, it } from "vitest";
import {
  hashVisitorId,
  isLikelyBot,
  visitDayKey,
} from "@/lib/analytics/visits";

describe("daily visitors", () => {
  it("uses the Casablanca calendar day", () => {
    expect(visitDayKey(new Date("2026-12-20T23:30:00+01:00"))).toBe("2026-12-20");
    expect(visitDayKey(new Date("2026-12-21T00:30:00+01:00"))).toBe("2026-12-21");
  });

  it("hashes the anonymous visitor id", () => {
    const first = hashVisitorId("visitor-a");
    const second = hashVisitorId("visitor-a");
    expect(first).toHaveLength(64);
    expect(first).toBe(second);
    expect(first).not.toBe(hashVisitorId("visitor-b"));
  });

  it("ignores obvious bots", () => {
    expect(isLikelyBot("Mozilla/5.0")).toBe(false);
    expect(isLikelyBot("Googlebot/2.1")).toBe(true);
  });
});
