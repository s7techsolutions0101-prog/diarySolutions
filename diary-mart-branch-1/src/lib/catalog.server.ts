import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import type { Category, Product } from "./catalog";

/** Signed-out client for public reads and inserts; row-level rules apply as a visitor. */
export function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Backend is not configured");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

type ProductRow = Database["public"]["Tables"]["products"]["Row"] & {
  categories: { name: string } | null;
};

const PRODUCT_COLUMNS =
  "id, category_id, name, description, details, price, unit, stock_quantity, is_available, is_featured, image_url, gallery, specifications, created_at, updated_at, categories(name)";

function toSpecifications(value: unknown): Record<string, string> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};
  const result: Record<string, string> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === "string" || typeof entry === "number") result[key] = String(entry);
  }
  return result;
}

export function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    categoryId: row.category_id,
    categoryName: row.categories?.name ?? "",
    name: row.name,
    description: row.description,
    details: row.details,
    price: Number(row.price),
    unit: row.unit,
    stock: row.stock_quantity,
    isAvailable: row.is_available,
    isFeatured: row.is_featured,
    imageUrl: row.image_url,
    gallery: row.gallery,
    specifications: toSpecifications(row.specifications),
  };
}

export async function fetchCatalog(): Promise<{ products: Product[]; categories: Category[] }> {
  const client = publicClient();
  const [products, categories] = await Promise.all([
    client.from("products").select(PRODUCT_COLUMNS).order("name"),
    client.from("categories").select("id, name, slug").order("sort_order"),
  ]);
  if (products.error) throw new Error("Could not load products");
  if (categories.error) throw new Error("Could not load categories");
  return {
    products: (products.data as unknown as ProductRow[]).map(toProduct),
    categories: categories.data,
  };
}

export async function fetchProduct(
  id: string,
): Promise<{ product: Product; related: Product[] } | null> {
  const client = publicClient();
  const { data, error } = await client
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("Could not load this product");
  if (!data) return null;
  const product = toProduct(data as unknown as ProductRow);
  const related = await client
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("category_id", product.categoryId)
    .neq("id", product.id)
    .order("name")
    .limit(4);
  let relatedRows = (related.data ?? []) as unknown as ProductRow[];
  if (relatedRows.length < 3) {
    const more = await client
      .from("products")
      .select(PRODUCT_COLUMNS)
      .neq("category_id", product.categoryId)
      .eq("is_featured", true)
      .limit(4 - relatedRows.length);
    relatedRows = [...relatedRows, ...((more.data ?? []) as unknown as ProductRow[])];
  }
  return { product, related: relatedRows.map(toProduct) };
}
