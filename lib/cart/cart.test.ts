import { describe, expect, it } from "vitest";
import { EMPTY_CART, MAX_QTY, addToCart, parseCart, qtyOf, resolveCart, setQty } from "./cart";

const dishes = {
  sam: { id: "sam", price: 16000, isAvailable: true },
  kim: { id: "kim", price: 9000, isAvailable: true },
  dak: { id: "dak", price: 14000, isAvailable: false }, // sold out
};

describe("cart", () => {
  it("adds and increases quantity", () => {
    let cart = addToCart(EMPTY_CART, "sam");
    cart = addToCart(cart, "sam");
    expect(qtyOf(cart, "sam")).toBe(2);
  });

  it("removes an item when quantity reaches 0", () => {
    const cart = setQty(addToCart(EMPTY_CART, "kim"), "kim", 0);
    expect(cart.items).toEqual([]);
  });

  it("never goes above the max quantity", () => {
    expect(qtyOf(setQty(EMPTY_CART, "sam", 500), "sam")).toBe(MAX_QTY);
  });

  it("totals the order like the Your order screen (₩25,000)", () => {
    const cart = addToCart(addToCart(EMPTY_CART, "sam"), "kim");
    const resolved = resolveCart(cart, dishes);
    expect(resolved.itemCount).toBe(2);
    expect(resolved.total).toBe(25000);
  });

  it("drops sold-out and deleted dishes from the order", () => {
    let cart = addToCart(EMPTY_CART, "sam");
    cart = addToCart(cart, "dak");
    cart = addToCart(cart, "gone");
    const resolved = resolveCart(cart, dishes);
    expect(resolved.lines.map((l) => l.dish.id)).toEqual(["sam"]);
    expect(resolved.total).toBe(16000);
  });
});

describe("parseCart", () => {
  it("restores a saved cart", () => {
    const raw = JSON.stringify({ items: [{ dishId: "sam", qty: 2 }], note: "Less spicy, please" });
    expect(parseCart(raw)).toEqual({ items: [{ dishId: "sam", qty: 2 }], note: "Less spicy, please" });
  });
  it("treats broken or tampered storage as an empty cart", () => {
    expect(parseCart(null)).toEqual(EMPTY_CART);
    expect(parseCart("{not json")).toEqual(EMPTY_CART);
    const tampered = JSON.stringify({ items: [{ dishId: "sam", qty: -3 }, { dishId: 5, qty: 1 }, { dishId: "kim", qty: 1.5 }] });
    expect(parseCart(tampered).items).toEqual([]);
  });
});
