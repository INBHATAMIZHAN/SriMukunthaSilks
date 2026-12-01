import { randomBytes } from "node:crypto";
import { ObjectId, type Document } from "mongodb";
import { allSarees } from "@/data/catalog";
import type { Saree } from "@/data/sarees";
import { getMongoDatabase, mongoCollections } from "@/lib/mongo.server";

type CatalogDocument = Document & {
  _id: ObjectId;
  id: string;
  product: Saree;
  createdAt: Date;
  updatedAt: Date;
  deleted?: boolean;
};

function enableTryOn(product: Saree): Saree {
  const referenceImage =
    product.tryOnReferenceImage || product.mainImage || product.galleryImages[0];
  return {
    ...product,
    tryOnEnabled: true,
    ...(referenceImage ? { tryOnReferenceImage: referenceImage } : {}),
  };
}

export async function getCatalogSarees(): Promise<Saree[]> {
  const database = await getMongoDatabase();
  const stored = await database
    .collection<CatalogDocument>(mongoCollections.products)
    .find({})
    .toArray();
  const deletedIds = new Set(
    stored.filter((document) => document.deleted).map((document) => document.id),
  );
  const active = stored.filter((document) => !document.deleted);
  const updates = new Map(active.map((document) => [document.id, document.product]));
  const staticIds = new Set(allSarees.map((saree) => saree.id));
  return [
    ...allSarees
      .filter((saree) => !deletedIds.has(saree.id))
      .map((saree) => enableTryOn(updates.get(saree.id) ?? saree)),
    ...active
      .filter((document) => !staticIds.has(document.id))
      .map((document) => enableTryOn(document.product)),
  ];
}

export function newCatalogProductId(): string {
  return `admin-${Date.now()}-${randomBytes(4).toString("hex")}`;
}

export async function saveCatalogProduct(product: Saree): Promise<void> {
  const database = await getMongoDatabase();
  const products = database.collection<CatalogDocument>(mongoCollections.products);
  const existing = await products.findOne({ id: product.id }, { projection: { createdAt: 1 } });
  const now = new Date();
  await products.replaceOne(
    { id: product.id },
    {
      _id: existing?._id ?? new ObjectId(),
      id: product.id,
      product,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    },
    { upsert: true },
  );
}

export async function deleteCatalogProduct(id: string): Promise<boolean> {
  const product = (await getCatalogSarees()).find((saree) => saree.id === id);
  if (!product) return false;

  const database = await getMongoDatabase();
  const products = database.collection<CatalogDocument>(mongoCollections.products);
  const existing = await products.findOne({ id }, { projection: { createdAt: 1 } });
  const now = new Date();
  await products.replaceOne(
    { id },
    {
      _id: existing?._id ?? new ObjectId(),
      id,
      product,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      deleted: true,
    },
    { upsert: true },
  );
  return true;
}
