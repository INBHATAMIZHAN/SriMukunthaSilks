import { randomUUID } from "node:crypto";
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
      .map((saree) => updates.get(saree.id) ?? saree),
    ...active.filter((document) => !staticIds.has(document.id)).map((document) => document.product),
  ];
}

export function newCatalogProductId(): string {
  return `admin-${randomUUID()}`;
}

export async function saveCatalogProduct(product: Saree): Promise<void> {
  const database = await getMongoDatabase();
  const products = database.collection<CatalogDocument>(mongoCollections.products);
  const now = new Date();
  await products.updateOne(
    { id: product.id },
    {
      $set: { product, updatedAt: now, deleted: false },
      $setOnInsert: {
        _id: new ObjectId(),
        id: product.id,
        createdAt: now,
      },
    },
    { upsert: true },
  );
}

export async function deleteCatalogProduct(id: string): Promise<boolean> {
  const product = (await getCatalogSarees()).find((saree) => saree.id === id);
  if (!product) return false;

  const database = await getMongoDatabase();
  const products = database.collection<CatalogDocument>(mongoCollections.products);
  const now = new Date();
  await products.updateOne(
    { id },
    {
      $set: { product, updatedAt: now, deleted: true },
      $setOnInsert: {
        _id: new ObjectId(),
        id,
        createdAt: now,
      },
    },
    { upsert: true },
  );
  return true;
}
