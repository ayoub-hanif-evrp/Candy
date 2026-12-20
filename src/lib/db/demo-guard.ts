/** Isolated demo/test databases only. Never the working family database. */
export function assertDemoDatabase(databaseUrl = process.env.DATABASE_URL ?? "") {
  const allow = process.env.CANDY_ALLOW_DEMO_SEED === "1";
  const isolated = /(?:^|[\\/])(test|demo|restore-check)[^\\/]*\.db(?:$|\?)/i.test(
    databaseUrl,
  );
  if (!allow || !isolated) {
    throw new Error(
      "Demo seed refused. Set CANDY_ALLOW_DEMO_SEED=1 and point DATABASE_URL at an isolated test or demo SQLite file.",
    );
  }
  if ((process.env.CANDY_ORDER_MODE ?? "").toLowerCase() === "live") {
    throw new Error("Demo seed refused while CANDY_ORDER_MODE=live.");
  }
}
