import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../lib/auth";
import { db } from "../../../lib/db";
import { KEY_PATTERN, MAX_ITEMS, MAX_LABEL, MAX_VALUE } from "../../../lib/answers";

/** The user's saved answers, as { key, label, value } rows. */
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id: string }).id;

  const rows = await db.criteriaAnswer.findMany({
    where: { userId },
    select: { key: true, label: true, value: true },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ answers: rows });
}

/**
 * Saves answers in one go. Each item is { key, label, value }. An empty value
 * removes that answer, so clearing a field and saving forgets it.
 */
export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id: string }).id;

  try {
    const body = await req.json();
    const items: unknown = body?.items;
    if (!Array.isArray(items) || items.length > MAX_ITEMS) {
      return NextResponse.json({ error: "Send up to 60 answers at a time." }, { status: 400 });
    }

    for (const raw of items) {
      const it = raw as { key?: unknown; label?: unknown; value?: unknown };
      if (typeof it.key !== "string" || !KEY_PATTERN.test(it.key)) continue;
      const label = typeof it.label === "string" ? it.label.trim().slice(0, MAX_LABEL) : "";
      const value = typeof it.value === "string" ? it.value.trim().slice(0, MAX_VALUE) : "";

      if (!value) {
        await db.criteriaAnswer.deleteMany({ where: { userId, key: it.key } });
        continue;
      }
      if (!label) continue;
      await db.criteriaAnswer.upsert({
        where: { userId_key: { userId, key: it.key } },
        update: { label, value },
        create: { userId, key: it.key, label, value },
      });
    }

    const rows = await db.criteriaAnswer.findMany({
      where: { userId },
      select: { key: true, label: true, value: true },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json({ answers: rows });
  } catch (err) {
    console.error("Saving answers failed:", err);
    return NextResponse.json({ error: "Something went wrong saving that. Please try again." }, { status: 500 });
  }
}
