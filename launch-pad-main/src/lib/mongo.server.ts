import { MongoClient, type Db } from "mongodb";

const DATABASE_NAME = "SriMukunthaSilks";
const USER_COLLECTION = "user";
const CUSTOMER_COLLECTION = "customers";
const SESSION_COLLECTION = "admin_sessions";
const CUSTOMER_SESSION_COLLECTION = "customer_sessions";
const ORDER_COLLECTION = "orders";
const PRODUCT_COLLECTION = "products";

let clientPromise: Promise<MongoClient> | undefined;
let indexPromise: Promise<void> | undefined;

function getMongoUri(): string {
  const uri = process.env["MONGODB_URI"];
  if (!uri) {
    throw new Error("Missing MONGODB_URI environment variable.");
  }
  return uri;
}

export async function getMongoDatabase(): Promise<Db> {
  if (!clientPromise) {
    const client = new MongoClient(getMongoUri(), {
      serverSelectionTimeoutMS: 10000,
      maxPoolSize: 10,
    });
    clientPromise = client.connect().catch((error: unknown) => {
      clientPromise = undefined;
      throw error;
    });
  }

  const client = await clientPromise;
  const database = client.db(DATABASE_NAME);

  if (!indexPromise) {
    indexPromise = Promise.all([
      database.collection(USER_COLLECTION).createIndex({ createdAt: -1 }),
      database.collection(CUSTOMER_COLLECTION).createIndex({ phone: 1 }, { unique: true }),
      database
        .collection(CUSTOMER_SESSION_COLLECTION)
        .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      database
        .collection(CUSTOMER_SESSION_COLLECTION)
        .createIndex({ tokenHash: 1 }, { unique: true }),
      database.collection(ORDER_COLLECTION).createIndex({ createdAt: -1 }),
      database.collection(ORDER_COLLECTION).createIndex({ orderId: 1 }, { unique: true }),
      database.collection(ORDER_COLLECTION).createIndex({ "customer.email": 1, status: 1 }),
      database.collection(ORDER_COLLECTION).createIndex({ customerId: 1, createdAt: -1 }),
      database.collection(PRODUCT_COLLECTION).createIndex({ id: 1 }, { unique: true }),
      database
        .collection(SESSION_COLLECTION)
        .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      database.collection(SESSION_COLLECTION).createIndex({ tokenHash: 1 }, { unique: true }),
    ])
      .then(() => undefined)
      .catch((error: unknown) => {
        indexPromise = undefined;
        throw error;
      });
  }
  await indexPromise;

  return database;
}

export const mongoCollections = {
  enquiries: USER_COLLECTION,
  customers: CUSTOMER_COLLECTION,
  adminSessions: SESSION_COLLECTION,
  customerSessions: CUSTOMER_SESSION_COLLECTION,
  orders: ORDER_COLLECTION,
  products: PRODUCT_COLLECTION,
} as const;
