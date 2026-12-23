import crypto from "node:crypto";
import { db } from "./db";

/**
 * Counts attempts in the database, because on Vercel every request may land
 * on a different server and a counter in memory would never fill up.
 * Keys (emails, IP addresses) are stored hashed.
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const id = crypto.createHash("sha256").update(key).digest("hex");
  const now = BigInt(Date.now());
  const until = now + BigInt(windowMs);
  const [row] = await db.$queryRaw<{ count: number; resetAt: bigint }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt") VALUES (${id}, 1, ${until})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."resetAt" <= ${now} THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" <= ${now} THEN ${until} ELSE "RateLimit"."resetAt" END
    RETURNING "count", "resetAt"`;
  // Sweep old rows now and then, so the table stays small.
  if (Math.random() < 0.02) await db.rateLimit.deleteMany({ where: { resetAt: { lte: now } } });
  return { allowed: row.count <= limit, retryAfterSeconds: Math.max(1, Math.ceil(Number(row.resetAt - now) / 1000)) };
}

/** The visitor's IP. Vercel overwrites this header, so it can't be faked there. */
export function getClientIp(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0].trim() || headers.get("x-real-ip") || "unknown";
}
