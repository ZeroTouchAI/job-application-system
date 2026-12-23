import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../lib/auth";
import { db } from "../../../lib/db";
import { APPLY_MODE_LABEL, applyModeFor, attributionFor, sourceLabel } from "../../../lib/deck";
import { webUrl } from "../../../lib/cleanText";
import { cardExtras } from "../../../lib/salary";

const VIEWS: Record<string, string[]> = {
  interested: ["queued", "drafted"], // swiped right/up, not applied yet
  applied: ["applied", "interview", "offer"],
  passed: ["rejected"],
  removed: ["removed", "no_reply"], // old "No reply" jobs count as removed
};

/**
 * Jobs the user has already acted on. `?view=interested` (default),
 * `applied`, `passed` or `removed`.
 */
export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id: string }).id;
  const view = new URL(req.url).searchParams.get("view") || "interested";
  const statuses = VIEWS[view];
  if (!statuses) {
    return NextResponse.json({ error: "view must be interested, applied, passed or removed" }, { status: 400 });
  }

  const apps = await db.application.findMany({
    where: { userId, status: { in: statuses } },
    include: { jobPosting: true },
    orderBy:
      view === "interested"
        ? [{ topPick: "desc" }, { swipedAt: "desc" }, { createdAt: "desc" }]
        : [{ updatedAt: "desc" }],
    take: 200,
  });

  const items = apps.map((a: (typeof apps)[number]) => {
    const applyMode = applyModeFor(a.jobPosting);
    return {
      id: a.id,
      status: a.status,
      topPick: a.topPick,
      matchScore: a.matchScore,
      title: a.jobPosting.title,
      company: a.jobPosting.company,
      location: a.jobPosting.location,
      remote: a.jobPosting.remote,
      source: a.jobPosting.source.split(":")[0],
      sourceLabel: sourceLabel(a.jobPosting.source),
      attribution: attributionFor(a.jobPosting.source),
      applyMode,
      applyModeLabel: APPLY_MODE_LABEL[applyMode],
      applyUrl: webUrl(a.jobPosting.applyUrl),
      applyEmail: a.jobPosting.applyEmail,
      appliedAt: a.appliedAt ? a.appliedAt.toISOString() : null,
      savedAt: (a.swipedAt ?? a.createdAt).toISOString(),
      keywordsMissing: [...a.keywordsMissing].sort((x, y) => y.length - x.length).slice(0, 5),
      ...cardExtras(a.jobPosting),
    };
  });

  return NextResponse.json({ items });
}

// What "Clear all" empties in each section. Applied's filter tabs clear only their own jobs.
const CLEARABLE: Record<string, string[]> = {
  ...VIEWS,
  found: ["suggested"],
  "applied:applied": ["applied"],
  "applied:interview": ["interview", "offer"],
  "applied:offer": ["offer"],
};

/**
 * Clear all for one section. The jobs are marked "cleared" (hidden
 * everywhere) rather than deleted, so the job search never brings them back.
 */
export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const params = new URL(req.url).searchParams;
  const view = params.get("view") || "";
  const status = params.get("status");
  const statuses = CLEARABLE[status ? `${view}:${status}` : view];
  if (!statuses) {
    return NextResponse.json({ error: "Unknown section" }, { status: 400 });
  }
  const userId = (session.user as { id: string }).id;
  const { count } = await db.application.updateMany({
    where: { userId, status: { in: statuses } },
    data: { status: "cleared" },
  });
  return NextResponse.json({ cleared: count });
}
