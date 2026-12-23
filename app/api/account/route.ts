import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../lib/auth";
import { db } from "../../../lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await db.profile.findUnique({
    where: { userId: (session.user as { id: string }).id },
    select: {
      fullName: true,
      email: true,
      phone: true,
      location: true,
      linkedinUrl: true,
      address: true,
    },
  });

  const user = await db.user.findUnique({
    where: { id: (session.user as { id: string }).id },
    select: { emailDigest: true },
  });
  return NextResponse.json({ account: profile, emailDigest: user?.emailDigest ?? false });
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const userId = (session.user as { id: string }).id;

    // Every field goes on the resume header, so all are required.
    const t = (k: string) => (typeof body[k] === "string" ? body[k].trim().slice(0, 200) : "");
    const labels: Record<string, string> = {
      firstName: "First name",
      lastName: "Last name",
      address: "Address",
      city: "City",
      phone: "Phone number",
      email: "Email address",
      linkedinUrl: "LinkedIn",
    };
    const missing = Object.keys(labels).filter((k) => !t(k));
    if (missing.length) {
      return NextResponse.json({ error: `Please fill in: ${missing.map((k) => labels[k]).join(", ")}.` }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t("email"))) {
      return NextResponse.json({ error: "That email address doesn't look right." }, { status: 400 });
    }
    const fullName = `${t("firstName")} ${t("lastName")}`;
    await db.user.update({ where: { id: userId }, data: { emailDigest: body.emailDigest === true } });

    const profile = await db.profile.upsert({
      where: { userId },
      update: {
        fullName,
        email: t("email"),
        phone: t("phone"),
        location: t("city"),
        linkedinUrl: t("linkedinUrl"),
        address: t("address"),
      },
      create: {
        userId,
        fullName,
        email: t("email"),
        phone: t("phone"),
        location: t("city"),
        linkedinUrl: t("linkedinUrl"),
        address: t("address"),
      },
      select: {
        fullName: true,
        email: true,
        phone: true,
        location: true,
        linkedinUrl: true,
        address: true,
      },
    });

    return NextResponse.json({ account: profile });
  } catch (err) {
    console.error("Saving account info failed:", err);
    return NextResponse.json(
      { error: "Something went wrong saving that. Please try again." },
      { status: 500 }
    );
  }
}

/** Deletes the account and everything Joby stored for it. */
export async function DELETE() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = (session.user as { id: string }).id;
  await db.jobPosting.deleteMany({ where: { source: `rss:${id}` } });
  await db.user.delete({ where: { id } }); // profile, searches, answers and jobs go with it
  return NextResponse.json({ deleted: true });
}
