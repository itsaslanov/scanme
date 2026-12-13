/**
 * Guest cart. Stored per restaurant slug in localStorage as dish ids and
 * quantities only. Names and prices are always looked up from the live menu,
 * so a price change never leaves a stale price in someone's cart.
 */

export interface CartItem {
  dishId: string;
  qty: number;
}

export interface Cart {
  items: CartItem[];
  /** "Less spicy, please". Shown (translated) on the staff view. */
  note: string;
}

export const EMPTY_CART: Cart = { items: [], note: "" };

export const MAX_QTY = 99;

export function cartStorageKey(slug: string): string {
  return `oaziz:cart:${slug}`;
}

/** Parse whatever is in storage; anything malformed becomes an empty cart. */
export function parseCart(raw: string | null): Cart {
  if (!raw) return EMPTY_CART;
  try {
    const data = JSON.parse(raw) as Partial<Cart>;
    const items = Array.isArray(data.items)
      ? data.items.filter(
          (i): i is CartItem =>
            typeof i?.dishId === "string" &&
            Number.isInteger(i.qty) &&
            i.qty > 0 &&
            i.qty <= MAX_QTY,
        )
      : [];
    return { items, note: typeof data.note === "string" ? data.note : "" };
  } catch {
    return EMPTY_CART;
  }
}

export function setQty(cart: Cart, dishId: string, qty: number): Cart {
  const clamped = Math.max(0, Math.min(MAX_QTY, Math.floor(qty)));
  const exists = cart.items.some((i) => i.dishId === dishId);
  const items =
    clamped === 0
      ? cart.items.filter((i) => i.dishId !== dishId)
      : exists
        ? cart.items.map((i) => (i.dishId === dishId ? { ...i, qty: clamped } : i))
        : [...cart.items, { dishId, qty: clamped }];
  return { ...cart, items };
}

export function addToCart(cart: Cart, dishId: string, qty = 1): Cart {
  const current = cart.items.find((i) => i.dishId === dishId)?.qty ?? 0;
  return setQty(cart, dishId, current + qty);
}

export function qtyOf(cart: Cart, dishId: string): number {
  return cart.items.find((i) => i.dishId === dishId)?.qty ?? 0;
}

/** Minimal dish shape the cart needs; GuestDish satisfies it. */
export interface PricedDish {
  id: string;
  price: number;
  isAvailable: boolean;
}

export interface CartLine<D extends PricedDish> {
  dish: D;
  qty: number;
  lineTotal: number;
}

export interface ResolvedCart<D extends PricedDish> {
  lines: CartLine<D>[];
  itemCount: number;
  total: number;
}

/**
 * Join cart ids with the current menu. Dishes that no longer exist, or are
 * sold out now, drop out of the order.
 */
export function resolveCart<D extends PricedDish>(
  cart: Cart,
  dishesById: Record<string, D>,
): ResolvedCart<D> {
  const lines: CartLine<D>[] = [];
  for (const item of cart.items) {
    const dish = dishesById[item.dishId];
    if (!dish || !dish.isAvailable) continue;
    lines.push({ dish, qty: item.qty, lineTotal: dish.price * item.qty });
  }
  return {
    lines,
    itemCount: lines.reduce((n, l) => n + l.qty, 0),
    total: lines.reduce((n, l) => n + l.lineTotal, 0),
  };
}
