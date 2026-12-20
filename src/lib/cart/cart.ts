import {
  CART_MAX_LINES,
  CART_MAX_QTY_PER_LINE,
  CART_SCHEMA_VERSION,
  type CartItemKind,
  type CartLine,
  type CartState,
} from "./types";

export function emptyCart(): CartState {
  return {
    version: CART_SCHEMA_VERSION,
    lines: [],
    updatedAt: new Date().toISOString(),
  };
}

export function cartItemCount(cart: CartState): number {
  return cart.lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function clampQty(qty: number): number {
  if (!Number.isFinite(qty)) return 1;
  return Math.min(CART_MAX_QTY_PER_LINE, Math.max(1, Math.floor(qty)));
}

export function mergeLine(
  cart: CartState,
  id: string,
  kind: CartItemKind,
  quantityDelta: number,
): CartState {
  const existing = cart.lines.find((line) => line.id === id);
  let lines: CartLine[];

  if (existing) {
    const nextQty = clampQty(existing.quantity + quantityDelta);
    lines = cart.lines.map((line) =>
      line.id === id ? { ...line, quantity: nextQty } : line,
    );
  } else {
    if (cart.lines.length >= CART_MAX_LINES) return cart;
    lines = [
      ...cart.lines,
      { id, kind, quantity: clampQty(quantityDelta) },
    ];
  }

  return {
    version: CART_SCHEMA_VERSION,
    lines,
    updatedAt: new Date().toISOString(),
  };
}

export function setLineQuantity(
  cart: CartState,
  id: string,
  quantity: number,
): CartState {
  if (quantity <= 0) {
    return removeLine(cart, id);
  }
  const lines = cart.lines.map((line) =>
    line.id === id ? { ...line, quantity: clampQty(quantity) } : line,
  );
  return {
    version: CART_SCHEMA_VERSION,
    lines,
    updatedAt: new Date().toISOString(),
  };
}

export function removeLine(cart: CartState, id: string): CartState {
  return {
    version: CART_SCHEMA_VERSION,
    lines: cart.lines.filter((line) => line.id !== id),
    updatedAt: new Date().toISOString(),
  };
}

export function clearCart(): CartState {
  return emptyCart();
}

/** Keep unavailable lines so the cart can explain them instead of dropping silently. */
export function purgeStaleLines(
  cart: CartState,
  knownIds: ReadonlySet<string>,
): CartState {
  void knownIds;
  return cart;
}

export function staleLineIds(
  cart: CartState,
  knownIds: ReadonlySet<string>,
): string[] {
  return cart.lines.filter((line) => !knownIds.has(line.id)).map((line) => line.id);
}

export function parseCart(raw: unknown): CartState | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Record<string, unknown>;
  if (data.version !== CART_SCHEMA_VERSION) return null;
  if (!Array.isArray(data.lines)) return null;

  const lines: CartLine[] = [];
  for (const entry of data.lines) {
    if (!entry || typeof entry !== "object") continue;
    const line = entry as Record<string, unknown>;
    if (typeof line.id !== "string" || !line.id) continue;
    if (line.kind !== "product" && line.kind !== "pack") continue;
    if (typeof line.quantity !== "number") continue;
    lines.push({
      id: line.id,
      kind: line.kind,
      quantity: clampQty(line.quantity),
    });
    if (lines.length >= CART_MAX_LINES) break;
  }

  return {
    version: CART_SCHEMA_VERSION,
    lines,
    updatedAt:
      typeof data.updatedAt === "string"
        ? data.updatedAt
        : new Date().toISOString(),
  };
}
