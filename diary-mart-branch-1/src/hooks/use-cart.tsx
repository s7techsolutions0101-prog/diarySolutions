import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { addToCart, cartCount, setQuantity, type CartLine } from "@/lib/cart";

const STORAGE_KEY = "s7-dairy-cart";

type CartContextValue = {
  lines: CartLine[];
  count: number;
  ready: boolean;
  add: (productId: string, quantity: number, stock: number) => void;
  setLineQuantity: (productId: string, quantity: number, stock: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function readStored(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry: unknown) => {
      if (typeof entry !== "object" || entry === null) return [];
      const { productId, quantity } = entry as { productId?: unknown; quantity?: unknown };
      return typeof productId === "string" && typeof quantity === "number" && quantity > 0
        ? [{ productId, quantity: Math.floor(quantity) }]
        : [];
    });
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  // The basket lives on this device until an order is placed, so read it after hydration.
  useEffect(() => {
    setLines(readStored());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Storage can be unavailable (private mode); the cart then lasts for this visit only.
    }
  }, [lines, ready]);

  const add = useCallback((productId: string, quantity: number, stock: number) => {
    setLines((current) => addToCart(current, productId, quantity, stock));
  }, []);
  const setLineQuantity = useCallback((productId: string, quantity: number, stock: number) => {
    setLines((current) => setQuantity(current, productId, quantity, stock));
  }, []);
  const remove = useCallback((productId: string) => {
    setLines((current) => current.filter((line) => line.productId !== productId));
  }, []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(
    () => ({ lines, count: cartCount(lines), ready, add, setLineQuantity, remove, clear }),
    [lines, ready, add, setLineQuantity, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}
