import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { ObjectId, type Document } from "mongodb";
import { getMongoDatabase, mongoCollections } from "@/lib/mongo.server";

const SESSION_COOKIE = "sms_customer_session";
const SESSION_DURATION_SECONDS = 365 * 24 * 60 * 60;
const PASSWORD_HASH_BYTES = 64;

type CustomerDocument = Document & {
  _id: ObjectId;
  name: string;
  email?: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pin: string;
  passwordHash: string;
};

type CustomerSessionDocument = Document & {
  tokenHash: string;
  customerId: ObjectId;
  expiresAt: Date;
};

export type CustomerProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pin: string;
};

type CustomerInput = Omit<CustomerProfile, "id"> & { password: string };

function hash(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function derivePassword(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, PASSWORD_HASH_BYTES, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derived = await derivePassword(password, salt);
  return `${salt}:${derived.toString("hex")}`;
}

async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [salt, encodedHash] = storedHash.split(":");
  if (
    !salt ||
    !encodedHash ||
    !/^[a-f0-9]{32}$/.test(salt) ||
    !/^[a-f0-9]{128}$/.test(encodedHash)
  ) {
    return false;
  }
  const actual = await derivePassword(password, salt);
  const expected = Buffer.from(encodedHash, "hex");
  return timingSafeEqual(actual, expected);
}

function toProfile(customer: CustomerDocument): CustomerProfile {
  return {
    id: customer._id.toString(),
    name: customer.name,
    email: customer.email ?? "",
    phone: customer.phone,
    address: customer.address,
    city: customer.city,
    state: customer.state,
    pin: customer.pin,
  };
}

function readSessionToken(request: Request): string | null {
  const cookies = request.headers.get("cookie");
  if (!cookies) return null;
  const entry = cookies
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`));
  const token = entry?.slice(SESSION_COOKIE.length + 1);
  return token && /^[a-f0-9]{64}$/.test(token) ? token : null;
}

async function createSession(customerId: ObjectId): Promise<string> {
  const database = await getMongoDatabase();
  const token = randomBytes(32).toString("hex");
  await database.collection<CustomerSessionDocument>(mongoCollections.customerSessions).insertOne({
    tokenHash: hash(token),
    customerId,
    expiresAt: new Date(Date.now() + SESSION_DURATION_SECONDS * 1000),
  });
  return token;
}

export async function registerCustomer(input: CustomerInput) {
  const database = await getMongoDatabase();
  const now = new Date();
  const result = await database.collection<CustomerDocument>(mongoCollections.customers).insertOne({
    _id: new ObjectId(),
    name: input.name,
    ...(input.email ? { email: input.email } : {}),
    phone: input.phone,
    address: input.address,
    city: input.city,
    state: input.state,
    pin: input.pin,
    passwordHash: await hashPassword(input.password),
    createdAt: now,
    updatedAt: now,
  });
  const customer = await database
    .collection<CustomerDocument>(mongoCollections.customers)
    .findOne({ _id: result.insertedId });
  if (!customer) throw new Error("The new customer account could not be loaded.");
  return { profile: toProfile(customer), token: await createSession(result.insertedId) };
}

export async function loginCustomer(phone: string, password: string) {
  const database = await getMongoDatabase();
  const customer = await database
    .collection<CustomerDocument>(mongoCollections.customers)
    .findOne({ phone });
  if (!customer || !(await verifyPassword(password, customer.passwordHash))) return null;
  return { profile: toProfile(customer), token: await createSession(customer._id) };
}

export async function getCustomerProfile(request: Request): Promise<CustomerProfile | null> {
  const token = readSessionToken(request);
  if (!token) return null;
  const database = await getMongoDatabase();
  const session = await database
    .collection<CustomerSessionDocument>(mongoCollections.customerSessions)
    .findOne({
      tokenHash: hash(token),
      expiresAt: { $gt: new Date() },
    });
  if (!session) return null;
  const customer = await database
    .collection<CustomerDocument>(mongoCollections.customers)
    .findOne({ _id: session.customerId });
  return customer ? toProfile(customer) : null;
}

export async function updateCustomerAddress(
  customerId: string,
  address: Pick<CustomerProfile, "address" | "city" | "state" | "pin">,
): Promise<CustomerProfile> {
  const database = await getMongoDatabase();
  const customers = database.collection<CustomerDocument>(mongoCollections.customers);
  await customers.updateOne(
    { _id: new ObjectId(customerId) },
    { $set: { ...address, updatedAt: new Date() } },
  );
  const customer = await customers.findOne({ _id: new ObjectId(customerId) });
  if (!customer) throw new Error("Customer account not found.");
  return toProfile(customer);
}

export async function removeCustomerSession(request: Request): Promise<void> {
  const token = readSessionToken(request);
  if (!token) return;
  const database = await getMongoDatabase();
  await database.collection<CustomerSessionDocument>(mongoCollections.customerSessions).deleteOne({
    tokenHash: hash(token),
  });
}

export function customerSessionCookie(request: Request, token: string): string {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/api; Max-Age=${SESSION_DURATION_SECONDS}${secure}`;
}

export function expiredCustomerSessionCookie(): string {
  return `${SESSION_COOKIE}=; HttpOnly; SameSite=Strict; Path=/api; Max-Age=0`;
}

export function isSameOriginCustomerRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  return origin !== null && origin === new URL(request.url).origin;
}

export function customerBackendFailure(error: unknown, operation: string): Response {
  console.error(
    `[${operation}] Customer request failed`,
    error instanceof Error ? error.message : "Unknown error.",
  );
  return Response.json(
    { error: "The request could not be completed. Please try again." },
    { status: 503 },
  );
}
