import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from "node:crypto";

const secretFormat = /^[A-Za-z0-9_-]{43}$/;
export const oauthMaxAge = 10 * 60;

export function randomSecret() {
  return randomBytes(32).toString("base64url");
}

export function hashSecret(secret: string) {
  return createHash("sha256").update(secret).digest("hex");
}

export function sessionHash(secret: string | undefined) {
  return secret && secretFormat.test(secret) ? hashSecret(secret) : null;
}

export function oauthChallenge(verifier: string) {
  return createHash("sha256").update(verifier).digest("base64url");
}

export function createOAuthTransaction(state: string, verifier: string) {
  return encryptToken(`${state}.${verifier}.${Date.now() + oauthMaxAge * 1000}`, "github-oauth");
}

export function readOAuthVerifier(transaction: string | undefined, state: string | null) {
  if (!transaction || transaction.length > 256 || !state || !secretFormat.test(state)) return null;
  try {
    const [expectedState, verifier, expiry] = decryptToken(transaction, "github-oauth").split(".");
    if (Date.now() < Number(expiry) && timingSafeEqual(Buffer.from(expectedState), Buffer.from(state))) {
      return verifier;
    }
  } catch {
    return null;
  }
  return null;
}

export function encryptionKey(value = process.env.AUTH_ENCRYPTION_KEY) {
  if (!value || !secretFormat.test(value)) {
    throw new Error("AUTH_ENCRYPTION_KEY must be a 32-byte base64url value.");
  }
  return Buffer.from(value, "base64url");
}

export function encryptToken(token: string, context: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  cipher.setAAD(Buffer.from(context));
  const encrypted = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString("base64url");
}

export function decryptToken(value: string, context: string) {
  const sealed = Buffer.from(value, "base64url");
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), sealed.subarray(0, 12));
  decipher.setAAD(Buffer.from(context));
  decipher.setAuthTag(sealed.subarray(12, 28));
  return Buffer.concat([decipher.update(sealed.subarray(28)), decipher.final()]).toString("utf8");
}
