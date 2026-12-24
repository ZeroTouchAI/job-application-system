import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import bcrypt from "bcryptjs";
import { authOptions } from "../../../lib/auth";
import { db } from "../../../lib/db";
import { checkRateLimit } from "../../../lib/rateLimit";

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
    select: { emailDigest: true, passwordHash: true },
  });
  return NextResponse.json({ account: profile, emailDigest: user?.emailDigest ?? false, hasPassword: !!user?.passwordHash });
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

/** Sets a password (for people who joined with Google) or changes the one they have. */
export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = (session.user as { id: string }).id;
  const body = (await req.json().catch(() => null)) as { password?: unknown; current?: unknown } | null;
  const password = typeof body?.password === "string" ? body.password : "";
  const current = typeof body?.current === "string" ? body.current : "";
  if (password.length < 8 || password.length > 200) {
    return NextResponse.json({ error: "Your new password needs 8 to 200 characters." }, { status: 400 });
  }
  if (!(await checkRateLimit(`password:${id}`, 10, 15 * 60 * 1000)).allowed) {
    return NextResponse.json({ error: "Too many tries. Please wait a few minutes." }, { status: 429 });
  }
  const user = await db.user.findUniqueOrThrow({ where: { id }, select: { passwordHash: true } });
  if (user.passwordHash && !(await bcrypt.compare(current, user.passwordHash))) {
    return NextResponse.json({ error: "Your current password isn't right." }, { status: 400 });
  }
  await db.user.update({ where: { id }, data: { passwordHash: await bcrypt.hash(password, 10) } });
  return NextResponse.json({ saved: true });
}

/** Deletes the account and everything MyJoby stored for it. */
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
