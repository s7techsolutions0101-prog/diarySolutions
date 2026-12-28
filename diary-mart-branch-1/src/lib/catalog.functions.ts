import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { fetchCatalog, fetchProduct } from "./catalog.server";

export const getCatalog = createServerFn({ method: "GET" }).handler(async () => fetchCatalog());

export const getProductById = createServerFn({ method: "GET" })
  .inputValidator((data) => z.object({ id: z.string().regex(/^[0-9a-f-]{36}$/i) }).parse(data))
  .handler(async ({ data }) => {
    const result = await fetchProduct(data.id);
    if (!result) throw notFound();
    return result;
  });
