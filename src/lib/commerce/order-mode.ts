export type OrderMode = "disabled" | "test" | "live";

export function getOrderMode(): OrderMode {
  const raw = (process.env.CANDY_ORDER_MODE ?? "disabled").toLowerCase();
  if (raw === "test" || raw === "live" || raw === "disabled") return raw;
  return "disabled";
}

export function isOrderingEnabled(): boolean {
  const mode = getOrderMode();
  return mode === "test" || mode === "live";
}

export function assertOrderingAllowed(): OrderMode {
  const mode = getOrderMode();
  if (mode === "disabled") {
    throw new Error("ORDER_DISABLED");
  }
  return mode;
}
