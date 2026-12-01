/**
 * Resolves try-on products from the same server catalogue used by the shop.
 * The browser supplies only a product id, never a trusted image URL.
 */
import { getCatalogSarees } from "@/lib/catalog.server";
import type { TryOnSareeRef } from "./types";

export type CatalogSaree = TryOnSareeRef & { tryOnEnabled: boolean };

export async function getSareeById(id: string): Promise<CatalogSaree | null> {
  const saree = (await getCatalogSarees()).find((product) => product.id === id);
  if (!saree) return null;

  return {
    id: saree.id,
    title: saree.title,
    price: saree.price,
    discountPrice: saree.discountPrice,
    fabric: saree.fabric,
    color: saree.color,
    category: saree.category,
    mainImage: saree.mainImage,
    galleryImages: saree.galleryImages,
    tryOnReferenceImage: saree.tryOnReferenceImage,
    tryOnEnabled: saree.tryOnEnabled,
  };
}

/** Reference image priority: tryOnReferenceImage → mainImage → first gallery image. */
export function pickReferenceImage(saree: CatalogSaree): string | null {
  return saree.tryOnReferenceImage || saree.mainImage || saree.galleryImages[0] || null;
}
