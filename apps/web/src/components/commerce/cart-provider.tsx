"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

import type { GiftCardPersonalizationInput } from "@/lib/commerce/types";
import {
  cartLinesMatch,
  reconcileCartLines,
  type CartVariantContract,
  type StoredCartLine,
} from "@/lib/commerce/cart-reconciliation";

export type CartLine = StoredCartLine;

export type GiftCardPersonalization = GiftCardPersonalizationInput;

type CartContextValue = {
  items: readonly CartLine[];
  count: number;
  hydrated: boolean;
  giftPersonalizations: readonly GiftCardPersonalization[];
  addItem: (line: Omit<CartLine, "quantity">, quantity?: number) => void;
  addGiftCard: (line: Omit<CartLine, "quantity">, personalization: GiftCardPersonalization) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clear: () => void;
};

const STORAGE_KEY = "natalya-stage2-cart-v1";
const CART_EVENT = "natalya-stage2-cart-change";
const SERVER_SNAPSHOT = "__server_cart__";
const CartContext = createContext<CartContextValue | null>(null);

function subscribeToCart(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(CART_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(CART_EVENT, onStoreChange);
  };
}

function getCartSnapshot() {
  return window.localStorage.getItem(STORAGE_KEY) ?? "[]";
}

function writeStoredCart(items: readonly CartLine[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(CART_EVENT));
}

function parseStoredCart(raw: string | null): CartLine[] {
  if (!raw) return [];

  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];

    return value
      .map((line) => {
        if (!line || typeof line !== "object") return null;
        const candidate = line as Record<string, unknown>;
        if (
          typeof candidate.handle !== "string" ||
          typeof candidate.variantId !== "string" ||
          !Number.isInteger(candidate.quantity) ||
          Number(candidate.quantity) < 1 ||
          Number(candidate.quantity) > 20
        ) {
          return null;
        }

        return {
          handle: candidate.handle,
          variantId: candidate.variantId,
          quantity: Number(candidate.quantity),
        };
      })
      .filter((line): line is CartLine => line !== null)
      .slice(0, 50);
  } catch {
    return [];
  }
}

export function CartProvider({
  children,
  validVariants,
}: {
  children: React.ReactNode;
  validVariants: readonly CartVariantContract[];
}) {
  const snapshot = useSyncExternalStore(subscribeToCart, getCartSnapshot, () => SERVER_SNAPSHOT);
  const hydrated = snapshot !== SERVER_SNAPSHOT;
  const storedItems = useMemo(
    () => (hydrated ? parseStoredCart(snapshot) : []),
    [hydrated, snapshot],
  );
  const items = useMemo(
    () => reconcileCartLines(storedItems, validVariants),
    [storedItems, validVariants],
  );
  const [giftPersonalizations, setGiftPersonalizations] = useState<GiftCardPersonalization[]>([]);

  useEffect(() => {
    if (!hydrated || cartLinesMatch(storedItems, items)) return;

    writeStoredCart(items);
  }, [hydrated, items, storedItems]);

  const updateItems = (update: (current: readonly CartLine[]) => CartLine[]) => {
    const current = reconcileCartLines(parseStoredCart(getCartSnapshot()), validVariants);
    writeStoredCart(reconcileCartLines(update(current), validVariants));
  };

  const value: CartContextValue = {
    items,
    hydrated,
    giftPersonalizations,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    addItem: (line, quantity = 1) =>
      updateItems((current) => {
        const safeQuantity = Math.min(20, Math.max(1, Math.trunc(quantity)));
        const existing = current.find((item) => item.variantId === line.variantId);
        return existing
          ? current.map((item) =>
              item.variantId === line.variantId
                ? { ...item, quantity: Math.min(20, item.quantity + safeQuantity) }
                : item,
            )
          : [...current, { ...line, quantity: safeQuantity }];
      }),
    addGiftCard: (line, personalization) => {
      updateItems((current) => {
        const existing = current.some((item) => item.variantId === line.variantId);
        return existing
          ? current.map((item) =>
              item.variantId === line.variantId ? { ...line, quantity: 1 } : item,
            )
          : [...current, { ...line, quantity: 1 }];
      });
      setGiftPersonalizations((current) => [
        ...current.filter((item) => item.variantId !== line.variantId),
        personalization,
      ]);
    },
    updateQuantity: (variantId, quantity) =>
      updateItems((current) =>
        quantity < 1
          ? current.filter((item) => item.variantId !== variantId)
          : current.map((item) =>
              item.variantId === variantId
                ? { ...item, quantity: Math.min(20, Math.trunc(quantity)) }
                : item,
            ),
      ),
    removeItem: (variantId) => {
      updateItems((current) => current.filter((item) => item.variantId !== variantId));
      setGiftPersonalizations((current) => current.filter((item) => item.variantId !== variantId));
    },
    clear: () => {
      writeStoredCart([]);
      setGiftPersonalizations([]);
    },
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider.");
  return context;
}
