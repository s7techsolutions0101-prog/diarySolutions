// Pure cart rules, shared by the cart UI. The server recomputes prices and
// stock when an order is placed; these only drive what the customer sees.
export type CartLine = { productId: string; quantity: number };

export type PricedProduct = {
  id: string;
  price: number;
  stock: number;
  isAvailable: boolean;
};

export const MAX_PER_LINE = 99;

function clamp(quantity: number, stock: number): number {
  return Math.max(0, Math.min(Math.floor(quantity), stock, MAX_PER_LINE));
}

/** Adds to an existing line or creates one; never exceeds the stock. */
export function addToCart(
  lines: CartLine[],
  productId: string,
  quantity: number,
  stock: number,
): CartLine[] {
  const existing = lines.find((line) => line.productId === productId);
  const next = clamp((existing?.quantity ?? 0) + quantity, stock);
  if (next === 0) return lines.filter((line) => line.productId !== productId);
  if (existing) {
    return lines.map((line) =>
      line.productId === productId ? { ...line, quantity: next } : line,
    );
  }
  return [...lines, { productId, quantity: next }];
}

/** Sets a line's quantity; zero or less removes the line. */
export function setQuantity(
  lines: CartLine[],
  productId: string,
  quantity: number,
  stock: number,
): CartLine[] {
  const next = clamp(quantity, stock);
  if (next === 0) return lines.filter((line) => line.productId !== productId);
  return lines.map((line) => (line.productId === productId ? { ...line, quantity: next } : line));
}

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

/** A line can be ordered when its product still exists, is on sale and has enough stock. */
export function isLineOrderable(line: CartLine, product: PricedProduct | undefined): boolean {
  return !!product && product.isAvailable && product.stock >= line.quantity;
}

/** Total of the lines that can be ordered. */
export function cartTotal(lines: CartLine[], products: PricedProduct[]): number {
  const byId = new Map(products.map((product) => [product.id, product]));
  return lines.reduce((sum, line) => {
    const product = byId.get(line.productId);
    return isLineOrderable(line, product) && product ? sum + product.price * line.quantity : sum;
  }, 0);
}
