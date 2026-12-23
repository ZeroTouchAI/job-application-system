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

  // Claim the run before it starts, so two clicks (or a script) can't start two.
  const claimed = await db.user.updateMany({
    where: { id: userId, OR: [{ lastSyncAt: null }, { lastSyncAt: { lte: new Date(Date.now() - COOLDOWN_MIN * 60000) } }] },
    data: { lastSyncAt: new Date() },
  });
  if (!claimed.count) {
    const u = await db.user.findUnique({ where: { id: userId }, select: { lastSyncAt: true } });
    const wait = Math.max(1, COOLDOWN_MIN - Math.floor((Date.now() - (u?.lastSyncAt?.getTime() ?? 0)) / 60000));
    return NextResponse.json({ error: `Your last search just ran. You can run another in ${wait} min.` }, { status: 429 });
  }

  try {
    await runJobSync(userId);
    const after = await db.user.findUnique({ where: { id: userId }, select: { lastSyncNewCount: true } });
    const n = after?.lastSyncNewCount ?? 0;
    return NextResponse.json({ message: n ? `Found ${n} new job${n === 1 ? "" : "s"}.` : "Search done. No new jobs this time.", newCount: n });
  } catch (err) {
    console.error("Manual job sync failed:", err);
    return NextResponse.json({ error: `The search failed. You can run it again in ${COOLDOWN_MIN} minutes.` }, { status: 500 });
  }
}
