import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { sourceLabel } from "../../../../lib/deck";

const STATUS: Record<string, string> = {
  suggested: "Found",
  queued: "Interested",
  drafted: "Interested",
  rejected: "Passed",
  applied: "Applied",
  interview: "Interview",
  offer: "Offer",
  no_reply: "Applied - no reply",
};

const day = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : "");
const cell = (v: unknown) => {
  const s = String(v ?? "");
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/**
 * Every job Joby found for the user between ?from and ?to (ISO times,
 * worked out in the user's own timezone by the browser), as a CSV that
 * opens in Excel. For EI reports and recruiters.
 */
export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as { id: string }).id;

  const q = new URL(req.url).searchParams;
  const from = new Date(q.get("from") || "");
  const to = new Date(q.get("to") || "");
  if (isNaN(+from) || isNaN(+to) || from > to) {
    return NextResponse.json({ error: "Pick a start date on or before the end date." }, { status: 400 });
  }

  const apps = await db.application.findMany({
    where: { userId, createdAt: { gte: from, lt: to } },
    orderBy: { createdAt: "asc" },
    include: { jobPosting: true },
  });

  const rows = [
    ["Date found", "Job title", "Company", "Location", "Work mode", "Date posted", "Status", "Date applied", "Job board", "Link"],
    ...apps.map((a) => [
      day(a.createdAt),
      a.jobPosting.title,
      a.jobPosting.company,
      a.jobPosting.location,
      a.jobPosting.workMode || (a.jobPosting.remote ? "remote" : ""),
      day(a.jobPosting.postedAt),
      STATUS[a.status] || a.status,
      day(a.appliedAt),
      sourceLabel(a.jobPosting.source),
      a.jobPosting.applyUrl,
    ]),
  ];
  // BOM so Excel reads accents (Montréal, Québec) correctly.
  const csv = "\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="joby-jobs.csv"`,
    },
  });
}
