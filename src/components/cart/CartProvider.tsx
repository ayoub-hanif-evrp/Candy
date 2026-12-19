"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  cartItemCount,
  clearCart,
  emptyCart,
  mergeLine,
  parseCart,
  purgeStaleLines,
  removeLine,
  setLineQuantity,
} from "@/lib/cart/cart";
import {
  CART_STORAGE_KEY,
  type CartItemKind,
  type CartState,
} from "@/lib/cart/types";

type CartContextValue = {
  cart: CartState;
  count: number;
  hydrated: boolean;
  addItem: (id: string, kind: CartItemKind, qty?: number) => void;
  setQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

let memoryCart: CartState = emptyCart();
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function readStorage(): CartState {
  if (typeof window === "undefined") return emptyCart();
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return emptyCart();
    const parsed = parseCart(JSON.parse(raw));
    return parsed ?? emptyCart();
  } catch {
    return emptyCart();
  }
}

function writeStorage(cart: CartState) {
  memoryCart = cart;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      /* ignore quota */
    }
  }
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return memoryCart;
}

/** Stable empty cart for SSR — must not allocate a new object per call. */
const SERVER_CART: CartState = emptyCart();

function getServerSnapshot() {
  return SERVER_CART;
}

function subscribeHydration() {
  return () => {};
}

export function CartProvider({
  children,
  knownIds,
}: {
  children: React.ReactNode;
  knownIds: string[];
}) {
  const cart = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const hydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false,
  );
  const known = useMemo(() => new Set(knownIds), [knownIds]);

  useEffect(() => {
    const loaded = purgeStaleLines(readStorage(), known);
    writeStorage(loaded);

    function onStorage(event: StorageEvent) {
      if (event.key !== CART_STORAGE_KEY) return;
      writeStorage(purgeStaleLines(readStorage(), known));
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [known]);

  const addItem = useCallback(
    (id: string, kind: CartItemKind, qty = 1) => {
      if (!known.has(id)) return;
      writeStorage(mergeLine(memoryCart, id, kind, qty));
    },
    [known],
  );

  const setQuantity = useCallback((id: string, quantity: number) => {
    writeStorage(setLineQuantity(memoryCart, id, quantity));
  }, []);

  const removeItem = useCallback((id: string) => {
    writeStorage(removeLine(memoryCart, id));
  }, []);

  const clear = useCallback(() => {
    writeStorage(clearCart());
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      count: cartItemCount(cart),
      hydrated,
      addItem,
      setQuantity,
      removeItem,
      clear,
    }),
    [cart, hydrated, addItem, setQuantity, removeItem, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
