import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { backendFailure, getAdminUsername, isSameOriginRequest } from "@/lib/admin-auth.server";
import {
  deleteCatalogProduct,
  getCatalogSarees,
  newCatalogProductId,
  saveCatalogProduct,
} from "@/lib/catalog.server";
import type { Saree } from "@/data/sarees";

const imageUrlSchema = z
  .string()
  .trim()
  .min(1)
  .max(2048)
  .refine(
    (value) => value.startsWith("/") || value.startsWith("https://"),
    "Product images must use a secure URL.",
  );

const productSchema = z.object({
  id: z.string().max(120).optional(),
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().min(5).max(2000),
  price: z.number().int().positive().max(10000000),
  discountPrice: z.number().int().positive().max(10000000).nullable(),
  category: z.string().trim().min(2).max(100),
  subCategory: z.string().trim().min(1).max(100),
  brand: z.string().trim().min(1).max(120),
  color: z.string().trim().min(1).max(80),
  fabric: z.string().trim().min(1).max(100),
  occasion: z.string().trim().min(1).max(100),
  stock: z.number().int().min(0).max(100000),
  sizes: z.array(z.string().trim().min(1).max(30)).min(1).max(20),
  rating: z.number().min(0).max(5),
  reviews: z.number().int().min(0).max(10000000),
  mainImage: imageUrlSchema,
  galleryImages: z.array(imageUrlSchema).min(1).max(10),
  isFeatured: z.boolean(),
  isTrending: z.boolean(),
  isNewArrival: z.boolean(),
  tryOnReferenceImage: imageUrlSchema.optional(),
});

async function authorize(request: Request) {
  try {
    const username = await getAdminUsername(request);
    return username ?? Response.json({ error: "Admin authentication required." }, { status: 401 });
  } catch (error) {
    return backendFailure(error, "admin-catalog-auth");
  }
}

export const Route = createFileRoute("/api/admin/catalog")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const auth = await authorize(request);
        if (auth instanceof Response) return auth;
        try {
          return Response.json({ sarees: await getCatalogSarees() });
        } catch (error) {
          return backendFailure(error, "admin-catalog-read");
        }
      },
      POST: async ({ request }) => {
        if (!isSameOriginRequest(request)) {
          return Response.json({ error: "Request origin was not accepted." }, { status: 403 });
        }
        const auth = await authorize(request);
        if (auth instanceof Response) return auth;
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Please submit valid saree details." }, { status: 400 });
        }
        const parsed = productSchema.safeParse(body);
        if (!parsed.success) {
          return Response.json(
            { error: "Please check the saree details and images." },
            { status: 400 },
          );
        }
        if (parsed.data.discountPrice !== null && parsed.data.discountPrice >= parsed.data.price) {
          return Response.json(
            { error: "The sale price must be lower than the regular price." },
            { status: 400 },
          );
        }
        try {
          const { tryOnReferenceImage, ...productFields } = parsed.data;
          const product: Saree = {
            ...productFields,
            id: newCatalogProductId(),
            tryOnEnabled: true,
            ...(tryOnReferenceImage ? { tryOnReferenceImage } : {}),
          };
          await saveCatalogProduct(product);
          return Response.json({ saree: product }, { status: 201 });
        } catch (error) {
          return backendFailure(error, "admin-catalog-create");
        }
      },
      PATCH: async ({ request }) => {
        if (!isSameOriginRequest(request)) {
          return Response.json({ error: "Request origin was not accepted." }, { status: 403 });
        }
        const auth = await authorize(request);
        if (auth instanceof Response) return auth;
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Please submit valid saree details." }, { status: 400 });
        }
        const parsed = productSchema.safeParse(body);
        if (!parsed.success || !parsed.data.id) {
          return Response.json(
            { error: "Please check the saree details and images." },
            { status: 400 },
          );
        }
        if (parsed.data.discountPrice !== null && parsed.data.discountPrice >= parsed.data.price) {
          return Response.json(
            { error: "The sale price must be lower than the regular price." },
            { status: 400 },
          );
        }
        try {
          const { tryOnReferenceImage, ...productFields } = parsed.data;
          const product: Saree = {
            ...productFields,
            id: parsed.data.id,
            tryOnEnabled: true,
            ...(tryOnReferenceImage ? { tryOnReferenceImage } : {}),
          };
          const exists = (await getCatalogSarees()).some((saree) => saree.id === product.id);
          if (!exists) return Response.json({ error: "Saree not found." }, { status: 404 });
          await saveCatalogProduct(product);
          return Response.json({ saree: product });
        } catch (error) {
          return backendFailure(error, "admin-catalog-update");
        }
      },
      DELETE: async ({ request }) => {
        if (!isSameOriginRequest(request)) {
          return Response.json({ error: "Request origin was not accepted." }, { status: 403 });
        }
        const auth = await authorize(request);
        if (auth instanceof Response) return auth;
        const id = new URL(request.url).searchParams.get("id")?.trim();
        if (!id || id.length > 120) {
          return Response.json({ error: "Choose a saree to delete." }, { status: 400 });
        }
        try {
          const deleted = await deleteCatalogProduct(id);
          if (!deleted) return Response.json({ error: "Saree not found." }, { status: 404 });
          return Response.json({ deleted: true });
        } catch (error) {
          return backendFailure(error, "admin-catalog-delete");
        }
      },
    },
  },
});
