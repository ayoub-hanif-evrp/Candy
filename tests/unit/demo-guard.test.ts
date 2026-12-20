import { describe, expect, it } from "vitest";
import { assertDemoDatabase } from "@/lib/db/demo-guard";

describe("demo seed guard", () => {
  it("refuses the working family database", () => {
    const previousAllow = process.env.CANDY_ALLOW_DEMO_SEED;
    process.env.CANDY_ALLOW_DEMO_SEED = "1";
    expect(() => assertDemoDatabase("file:./dev.db")).toThrow(/refused/i);
    process.env.CANDY_ALLOW_DEMO_SEED = previousAllow;
  });

  it("allows an isolated test database when explicitly enabled", () => {
    const previousAllow = process.env.CANDY_ALLOW_DEMO_SEED;
    const previousMode = process.env.CANDY_ORDER_MODE;
    process.env.CANDY_ALLOW_DEMO_SEED = "1";
    process.env.CANDY_ORDER_MODE = "test";
    expect(() => assertDemoDatabase("file:./test.db")).not.toThrow();
    process.env.CANDY_ALLOW_DEMO_SEED = previousAllow;
    process.env.CANDY_ORDER_MODE = previousMode;
  });
});
