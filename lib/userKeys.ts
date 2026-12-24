import crypto from "node:crypto";
import { db } from "./db";

/**
 * Each user's own Groq and Apify keys. MyJoby is public and free: it never
 * uses the owner's keys for anyone. Keys are stored encrypted (AES-256-GCM)
 * with a key derived from NEXTAUTH_SECRET, so a database dump alone can't
 * reveal them.
 */
function secret(): Buffer {
  const s = process.env.KEYS_SECRET || process.env.NEXTAUTH_SECRET;
  if (!s) throw new Error("NEXTAUTH_SECRET is not set");
  return crypto.createHash("sha256").update(s).digest();
}

export function encryptKey(plain: string): string {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", secret(), iv);
  const enc = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), enc].map((b) => b.toString("base64")).join(".");
}

export function decryptKey(stored: string | null | undefined): string | null {
  if (!stored) return null;
  try {
    const [iv, tag, enc] = stored.split(".").map((p) => Buffer.from(p, "base64"));
    const d = crypto.createDecipheriv("aes-256-gcm", secret(), iv);
    d.setAuthTag(tag);
    return Buffer.concat([d.update(enc), d.final()]).toString("utf8");
  } catch {
    return null;
  }
}

/** Thrown when a feature needs a key the user hasn't added yet. */
export class MissingKeyError extends Error {}

export async function userGroqKey(userId: string): Promise<string> {
  const u = await db.user.findUnique({ where: { id: userId }, select: { groqApiKey: true } });
  const key = decryptKey(u?.groqApiKey);
  if (!key) throw new MissingKeyError("Add your free Groq key on the API Keys page first (button above Log Out).");
  return key;
}
