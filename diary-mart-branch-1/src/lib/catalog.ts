// Client-safe catalogue types and query options.
import { queryOptions } from "@tanstack/react-query";

import { getCatalog, getProductById } from "./catalog.functions";

export type Category = { id: string; name: string; slug: string };

export type Product = {
  id: string;
  categoryId: string;
  categoryName: string;
  name: string;
  description: string;
  details: string;
  price: number;
  unit: string;
  stock: number;
  isAvailable: boolean;
  isFeatured: boolean;
  imageUrl: string;
  gallery: string[];
  specifications: Record<string, string>;
};

export type Availability = "in_stock" | "low_stock" | "out_of_stock" | "unavailable";

export function availabilityOf(product: Pick<Product, "isAvailable" | "stock">): Availability {
  if (!product.isAvailable) return "unavailable";
  if (product.stock <= 0) return "out_of_stock";
  if (product.stock <= 10) return "low_stock";
  return "in_stock";
}

export const availabilityLabel: Record<Availability, string> = {
  in_stock: "In stock",
  low_stock: "Only a few left",
  out_of_stock: "Out of stock",
  unavailable: "Currently unavailable",
};

export function canOrder(product: Pick<Product, "isAvailable" | "stock">): boolean {
  return product.isAvailable && product.stock > 0;
}

export const catalogQueryOptions = queryOptions({
  queryKey: ["catalog"],
  queryFn: () => getCatalog(),
  staleTime: 30_000,
});

export const productQueryOptions = (id: string) =>
  queryOptions({
    queryKey: ["catalog", "product", id],
    queryFn: () => getProductById({ data: { id } }),
    staleTime: 30_000,
  });
