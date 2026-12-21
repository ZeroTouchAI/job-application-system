import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { decryptKey } from "../../../../lib/userKeys";

/** The user's Apify credit this billing month, read live from their own Apify account. */
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as { id: string }).id;
  const u = await db.user.findUnique({ where: { id: userId }, select: { apifyToken: true } });
  const token = decryptKey(u?.apifyToken);
  if (!token) return NextResponse.json({ connected: false });

  const res = await fetch("https://api.apify.com/v2/users/me/limits", {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) return NextResponse.json({ connected: true, error: "Apify didn't answer. Check your key on API Keys." });
  const d = (await res.json()).data;
  const used = Number(d?.current?.monthlyUsageUsd) || 0;
  const limit = Number(d?.limits?.maxMonthlyUsageUsd) || 5;
  return NextResponse.json({
    connected: true,
    used: Math.round(used * 100) / 100,
    limit: Math.round(limit * 100) / 100,
    left: Math.max(0, Math.round((limit - used) * 100) / 100),
    resetsAt: d?.monthlyUsageCycle?.endAt ?? null,
  });
}
