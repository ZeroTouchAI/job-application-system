import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../lib/auth";
import { db } from "../../../lib/db";

/** Counts for the Overview block, plus the jobs the user has applied for. */
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id: string }).id;

  const grouped = await db.application.groupBy({
    by: ["status"],
    where: { userId },
    _count: { _all: true },
  });
  const count = (...statuses: string[]) =>
    grouped
      .filter((g: { status: string }) => statuses.includes(g.status))
      .reduce((n: number, g: { _count: { _all: number } }) => n + g._count._all, 0);

  const appliedApps = await db.application.findMany({
    where: { userId, status: { in: ["applied", "interview", "offer", "no_reply"] } },
    include: { jobPosting: { select: { title: true, company: true } } },
    orderBy: [{ appliedAt: "desc" }, { createdAt: "desc" }],
    take: 8,
  });

  // New jobs per day for the last 14 days (Toronto dates), for the dashboard chart.
  const since = new Date(Date.now() - 14 * 86400000);
  const recent = await db.application.findMany({
    where: { userId, createdAt: { gte: since } },
    select: { createdAt: true },
  });
  const day = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "America/Toronto" });
  const perDay = new Map<string, number>();
  for (const r of recent) perDay.set(day(r.createdAt), (perDay.get(day(r.createdAt)) || 0) + 1);
  const daily = Array.from({ length: 14 }, (_, i) => {
    const d = day(new Date(Date.now() - (13 - i) * 86400000));
    return { date: d, found: perDay.get(d) || 0 };
  });

  // Applications this week (from Monday) and how many weeks in a row had one.
  const weekStart = (d: Date) => {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
    return x.getTime();
  };
  const appliedDates = await db.application.findMany({
    where: { userId, appliedAt: { not: null } },
    select: { appliedAt: true },
  });
  const weeks = new Set(appliedDates.map((a: { appliedAt: Date | null }) => weekStart(a.appliedAt!)));
  const thisWeek = weekStart(new Date());
  const appliedThisWeek = appliedDates.filter((a: { appliedAt: Date | null }) => weekStart(a.appliedAt!) === thisWeek).length;
  let streak = 0;
  // ponytail: assumes 7-day weeks; a DST change can skew one week boundary by an hour.
  for (let w = weeks.has(thisWeek) ? thisWeek : thisWeek - 7 * 86400000; weeks.has(w); w -= 7 * 86400000) streak++;

  return NextResponse.json({
    daily,
    appliedThisWeek,
    streak,
    found: grouped
      .filter((g: { status: string }) => g.status !== "cleared")
      .reduce((n: number, g: { _count: { _all: number } }) => n + g._count._all, 0),
    interested: count("queued", "drafted"),
    passed: count("rejected"),
    applied: count("applied", "interview", "offer"),
    removed: count("removed", "no_reply"),
    interview: count("interview", "offer"),
    offer: count("offer"),
    appliedJobs: appliedApps.map((a: (typeof appliedApps)[number]) => ({
      id: a.id,
      title: a.jobPosting.title,
      company: a.jobPosting.company,
      status: a.status,
    })),
  });
}
