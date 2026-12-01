/**
 * crypto.randomUUID() only exists in "secure contexts" (https:// or
 * http://localhost) in browsers, and only on newer Node runtimes on the
 * server. Opening the app over plain http on a LAN IP, an http tunnel, or
 * an older browser/Node throws "crypto.randomUUID is not a function".
 *
 * This helper falls back to crypto.getRandomValues (widely supported even
 * in insecure contexts) and finally to Math.random if neither exists, so
 * ID generation never crashes the try-on flow.
 */
export function generateId(): string {
  const g: typeof globalThis & { crypto?: Crypto } = globalThis;

  if (typeof g.crypto?.randomUUID === "function") {
    return g.crypto.randomUUID();
  }

  if (typeof g.crypto?.getRandomValues === "function") {
    const bytes = g.crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6]! & 0x0f) | 0x40; // version 4
    bytes[8] = (bytes[8]! & 0x3f) | 0x80; // variant 10
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  // Last-resort fallback: not cryptographically strong, but this ID is only
  // used as a session/result identifier, never for security purposes.
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
