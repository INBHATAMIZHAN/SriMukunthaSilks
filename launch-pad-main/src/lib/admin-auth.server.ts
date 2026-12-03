import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { MongoServerError } from "mongodb";
import { getMongoDatabase, mongoCollections } from "@/lib/mongo.server";
import { isSameOriginRequest as validateSameOriginRequest } from "@/lib/request-origin.server";

const SESSION_COOKIE = "sms_admin_session";
const SESSION_DURATION_SECONDS = 8 * 60 * 60;

function hash(value: string): string {
  return createHash("sha256").update(value).digest("hex");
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

function timingSafeMatch(value: string, expected: string): boolean {
  const valueHash = Buffer.from(hash(value), "hex");
  const expectedHash = Buffer.from(hash(expected), "hex");
  return timingSafeEqual(valueHash, expectedHash);
}

export async function verifyAdminCredentials(username: string, password: string): Promise<boolean> {
  const expectedUsername = process.env["MONGODB_ADMIN_USERNAME"];
  const expectedPassword = process.env["MONGODB_ADMIN_PASSWORD"];
  if (!expectedUsername || !expectedPassword) {
    throw new Error(
      "Missing MONGODB_ADMIN_USERNAME or MONGODB_ADMIN_PASSWORD environment variable.",
    );
  }
  return timingSafeMatch(username, expectedUsername) && timingSafeMatch(password, expectedPassword);
}

export async function createAdminSession(username: string): Promise<string> {
  const database = await getMongoDatabase();
  const password = process.env["MONGODB_ADMIN_PASSWORD"];
  if (!password) {
    throw new Error("Missing MONGODB_ADMIN_PASSWORD environment variable.");
  }
  const token = randomBytes(32).toString("hex");
  const now = new Date();
  await database.collection(mongoCollections.adminSessions).insertOne({
    tokenHash: hash(token),
    credentialHash: hash(password),
    username,
    createdAt: now,
    expiresAt: new Date(now.getTime() + SESSION_DURATION_SECONDS * 1000),
  });
  return token;
}

export async function getAdminUsername(request: Request): Promise<string | null> {
  const token = readSessionToken(request);
  if (!token) return null;

  const expectedUsername = process.env["MONGODB_ADMIN_USERNAME"];
  const expectedPassword = process.env["MONGODB_ADMIN_PASSWORD"];
  if (!expectedUsername || !expectedPassword) {
    throw new Error(
      "Missing MONGODB_ADMIN_USERNAME or MONGODB_ADMIN_PASSWORD environment variable.",
    );
  }

  const database = await getMongoDatabase();
  const session = await database.collection(mongoCollections.adminSessions).findOne({
    tokenHash: hash(token),
    credentialHash: hash(expectedPassword),
    username: expectedUsername,
    expiresAt: { $gt: new Date() },
  });
  return session ? expectedUsername : null;
}

export async function removeAdminSession(request: Request): Promise<void> {
  const token = readSessionToken(request);
  if (!token) return;

  const database = await getMongoDatabase();
  await database.collection(mongoCollections.adminSessions).deleteOne({ tokenHash: hash(token) });
}

export function adminSessionCookie(request: Request, token: string): string {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=${SESSION_DURATION_SECONDS}${secure}`;
}

export function expiredAdminSessionCookie(): string {
  return `${SESSION_COOKIE}=; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=0`;
}

export function isSameOriginRequest(request: Request): boolean {
  return validateSameOriginRequest(request);
}

export function backendFailure(error: unknown, operation: string): Response {
  return databaseFailure(error, operation, false);
}

export function adminCatalogFailure(error: unknown, operation: string): Response {
  return databaseFailure(error, operation, true);
}

function isStorageLimitError(error: unknown): error is MongoServerError {
  if (!(error instanceof MongoServerError)) return false;
  return (
    /no space left|not enough space|(?:storage|disk|quota).{0,80}(?:full|limit|exceed|maximum|capacity)|(?:full|limit|exceed|maximum|capacity).{0,80}(?:storage|disk|quota)/i.test(
      error.message,
    ) ||
    (error.code === 8000 && /(storage|disk|quota|space)/i.test(error.message))
  );
}

function databaseFailure(error: unknown, operation: string, reportStorageLimit: boolean): Response {
  console.error(
    `[${operation}] Database request failed`,
    error instanceof Error ? error.message : "Unknown database error.",
  );
  const isMissingConfiguration =
    error instanceof Error && error.message.startsWith("Missing MONGODB_");
  const isStorageFull = reportStorageLimit && isStorageLimitError(error);
  return Response.json(
    {
      error: isMissingConfiguration
        ? "MongoDB or admin credentials are not configured on the server."
        : isStorageFull
          ? "Database storage is full. Free up database space or increase its storage, then try again."
          : "The request could not be completed. Please try again.",
    },
    { status: isStorageFull ? 507 : 503 },
  );
}
