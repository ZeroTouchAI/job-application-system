import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../../../lib/auth";
import { db } from "../../../../../lib/db";
import { searchData } from "../../../../../lib/searchInput";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;

  // Scope the delete to the current user so nobody can delete another
  // account's saved search by guessing an id.
  const existing = await db.searchCriteria.findUnique({ where: { id: (await params).id } });
  if (!existing || existing.userId !== userId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await db.searchCriteria.delete({ where: { id: existing.id } });

  return NextResponse.json({ success: true });
}

/** Edits a saved search the user owns (job title, areas, remote, extras). */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id: string }).id;

  const existing = await db.searchCriteria.findUnique({ where: { id: (await params).id } });
  if (!existing || existing.userId !== userId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const data = searchData(body);
    if (!data) {
      return NextResponse.json({ error: "A job title or niche is required." }, { status: 400 });
    }

    const updated = await db.searchCriteria.update({ where: { id: existing.id }, data });
    return NextResponse.json({ criteria: updated });
  } catch (err) {
    console.error("Updating search criteria failed:", err);
    return NextResponse.json({ error: "Something went wrong saving that. Please try again." }, { status: 500 });
  }
}
