import { describe, expect, it } from "vitest";

import { addToCart, cartCount, cartTotal, isLineOrderable, setQuantity } from "@/lib/cart";

const milk = { id: "milk", price: 68, stock: 5, isAvailable: true };
const cheese = { id: "cheese", price: 320, stock: 0, isAvailable: true };
const blue = { id: "blue", price: 380, stock: 10, isAvailable: false };

describe("cart rules", () => {
  it("adds to an existing line instead of duplicating it", () => {
    const lines = addToCart(addToCart([], "milk", 1, 5), "milk", 2, 5);
    expect(lines).toEqual([{ productId: "milk", quantity: 3 }]);
  });

  it("never lets a line exceed the stock", () => {
    expect(addToCart([], "milk", 9, 5)).toEqual([{ productId: "milk", quantity: 5 }]);
    expect(setQuantity([{ productId: "milk", quantity: 1 }], "milk", 40, 5)).toEqual([
      { productId: "milk", quantity: 5 },
    ]);
  });

  it("removes a line when its quantity drops to zero", () => {
    expect(setQuantity([{ productId: "milk", quantity: 2 }], "milk", 0, 5)).toEqual([]);
  });

  it("counts units, not lines", () => {
    expect(
      cartCount([
        { productId: "milk", quantity: 2 },
        { productId: "cheese", quantity: 3 },
      ]),
    ).toBe(5);
  });

  it("totals only lines that can be ordered", () => {
    const lines = [
      { productId: "milk", quantity: 2 },
      { productId: "cheese", quantity: 1 },
      { productId: "blue", quantity: 1 },
      { productId: "gone", quantity: 1 },
    ];
    expect(cartTotal(lines, [milk, cheese, blue])).toBe(136);
  });

  it("treats out-of-stock, unavailable and deleted products as not orderable", () => {
    expect(isLineOrderable({ productId: "milk", quantity: 5 }, milk)).toBe(true);
    expect(isLineOrderable({ productId: "milk", quantity: 6 }, milk)).toBe(false);
    expect(isLineOrderable({ productId: "blue", quantity: 1 }, blue)).toBe(false);
    expect(isLineOrderable({ productId: "gone", quantity: 1 }, undefined)).toBe(false);
  });
});
