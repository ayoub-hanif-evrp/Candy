export const CART_SCHEMA_VERSION = 1 as const;

export type CartItemKind = "product" | "pack";

export type CartLine = {
  id: string;
  kind: CartItemKind;
  quantity: number;
};

export type CartState = {
  version: typeof CART_SCHEMA_VERSION;
  lines: CartLine[];
  updatedAt: string;
};

export const CART_STORAGE_KEY = "candy.cart.v1";
export const CART_MAX_QTY_PER_LINE = 20;
export const CART_MAX_LINES = 30;
