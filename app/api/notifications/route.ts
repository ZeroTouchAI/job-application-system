import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../lib/auth";
import { db } from "../../../lib/db";

const DAY = 86_400_000;
const daysAgo = (d: Date) => Math.floor((Date.now() - d.getTime()) / DAY);

/** Reminders for the bell: new jobs, jobs to apply for, follow-ups, interviews, setup. */
export async function GET() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [user, apps] = await Promise.all([
    db.user.findUnique({
      where: { id: userId },
      select: {
        groqApiKey: true,
        lastSyncNewCount: true,
        lastSyncAt: true,
        profile: { select: { fullName: true, phone: true, email: true, address: true, location: true, linkedinUrl: true, workExperience: true } },
      },
    }),
    db.application.findMany({
      where: { userId, status: { in: ["queued", "drafted", "applied", "interview"] } },
      select: { id: true, status: true, swipedAt: true, createdAt: true, appliedAt: true, updatedAt: true, jobPosting: { select: { title: true, company: true } } },
      orderBy: { updatedAt: "asc" },
      take: 200,
    }),
  ]);

  const items: { key: string; text: string; href: string; tone: string }[] = [];
  if (!user?.groqApiKey) items.push({ key: "setup-groq", text: "Connect your free Groq key so MyJoby can write your resumes.", href: "/keys", tone: "warn" });
  const p = user?.profile;
  if (!p || !p.fullName || !p.phone || !p.email || !p.address || !p.location || !p.linkedinUrl)
    items.push({ key: "setup-profile", text: "Finish your Profile: it goes at the top of every resume.", href: "/account", tone: "warn" });
  if (!p || !(p.workExperience as unknown[] | null)?.length)
    items.push({ key: "setup-resume", text: "Upload your resume to start getting matches.", href: "/profile", tone: "warn" });
  if (user?.lastSyncNewCount && user.lastSyncAt && daysAgo(user.lastSyncAt) < 1)
    items.push({ key: `new-${user.lastSyncAt.toISOString()}`, text: `${user.lastSyncNewCount} new jobs matched you in the last search.`, href: "/list", tone: "new" });

  for (const a of apps) {
    const job = `${a.jobPosting.title} at ${a.jobPosting.company}`;
    if ((a.status === "queued" || a.status === "drafted") && daysAgo(a.swipedAt ?? a.createdAt) >= 3)
      items.push({ key: `apply-${a.id}`, text: `Did you apply for ${job} yet? Saved ${daysAgo(a.swipedAt ?? a.createdAt)} days ago.`, href: `/interested?job=${a.id}`, tone: "apply" });
    if (a.status === "applied" && a.appliedAt && daysAgo(a.appliedAt) >= 7)
      items.push({ key: `reply-${a.id}`, text: `Any reply about ${job}? Got an interview? Applied ${daysAgo(a.appliedAt)} days ago.`, href: "/applied?status=applied", tone: "follow" });
    if (a.status === "interview" && daysAgo(a.updatedAt) >= 5)
      items.push({ key: `int-${a.id}`, text: `How did the interview for ${job} go? Update it on Applied.`, href: "/applied?status=interview", tone: "follow" });
  }
  return NextResponse.json({ items: items.slice(0, 30) });
}
