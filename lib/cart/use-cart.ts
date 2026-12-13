"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import {
  addToCart,
  cartStorageKey,
  EMPTY_CART,
  parseCart,
  setQty,
  type Cart,
} from "./cart";

/**
 * localStorage-backed cart for one restaurant. Syncs across tabs and across
 * components on the same page. Server render sees an empty cart.
 */

const listeners = new Set<() => void>();
const snapshots = new Map<string, { raw: string | null; cart: Cart }>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key?.startsWith("oaziz:cart:")) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** Stable snapshot per raw string, as useSyncExternalStore requires. */
function read(key: string): Cart {
  const raw = window.localStorage.getItem(key);
  const cached = snapshots.get(key);
  if (cached && cached.raw === raw) return cached.cart;
  const cart = parseCart(raw);
  snapshots.set(key, { raw, cart });
  return cart;
}

function write(key: string, cart: Cart) {
  if (cart.items.length === 0 && !cart.note) window.localStorage.removeItem(key);
  else window.localStorage.setItem(key, JSON.stringify(cart));
  listeners.forEach((l) => l());
}

export function useCart(slug: string) {
  const key = cartStorageKey(slug);
  const cart = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => EMPTY_CART,
  );

  const update = useCallback((fn: (c: Cart) => Cart) => write(key, fn(read(key))), [key]);

  return useMemo(
    () => ({
      cart,
      add: (dishId: string, qty = 1) => update((c) => addToCart(c, dishId, qty)),
      setQty: (dishId: string, qty: number) => update((c) => setQty(c, dishId, qty)),
      remove: (dishId: string) => update((c) => setQty(c, dishId, 0)),
      setNote: (note: string) => update((c) => ({ ...c, note })),
      clear: () => update(() => EMPTY_CART),
    }),
    [cart, update],
  );
}
