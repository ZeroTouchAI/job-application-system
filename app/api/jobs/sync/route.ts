import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { runJobSync } from "../../../../lib/jobSync";

// A search calls several job boards (and Apify, which can take a few minutes).
export const maxDuration = 300;

/** Gap between manual runs, so a double click can't spend Apify credit twice. */
const COOLDOWN_MIN = 30;

/**
 * "Run search now": the same logic as the nightly run (lib/jobSync.ts),
 * but only for the signed-in user's searches and their own Apify token.
 */
export async function POST() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const u = await db.user.findUnique({ where: { id: userId }, select: { lastSyncAt: true } });
  const wait = u?.lastSyncAt ? COOLDOWN_MIN - Math.floor((Date.now() - u.lastSyncAt.getTime()) / 60000) : 0;
  if (wait > 0) {
    return NextResponse.json({ error: `Your last search just ran. You can run another in ${wait} min.` }, { status: 429 });
  }

  try {
    await runJobSync(userId);
    const after = await db.user.findUnique({ where: { id: userId }, select: { lastSyncNewCount: true } });
    const n = after?.lastSyncNewCount ?? 0;
    return NextResponse.json({ message: n ? `Found ${n} new job${n === 1 ? "" : "s"}.` : "Search done. No new jobs this time.", newCount: n });
  } catch (err) {
    console.error("Manual job sync failed:", err);
    return NextResponse.json({ error: "The search failed. Try again in a few minutes." }, { status: 500 });
  }
}
