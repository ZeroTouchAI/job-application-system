import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "../../../../lib/db";
import { checkRateLimit, getClientIp } from "../../../../lib/rateLimit";

export async function POST(req: NextRequest) {
  // Rate limit by IP to slow down scripted registration spam/abuse.
  const ip = getClientIp(req.headers);
  const { allowed, retryAfterSeconds } = await checkRateLimit(
    `register:${ip}`,
    5,
    15 * 60 * 1000
  );
  if (!allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again in a few minutes." },
      {
        status: 429,
        headers: { "Retry-After": String(retryAfterSeconds) },
      }
    );
  }

  try {
    const body = (await req.json()) as { email?: unknown; password?: unknown };
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "That email address doesn't look right." }, { status: 400 });
    }

    if (password.length > 200) {
      return NextResponse.json({ error: "Password must be 200 characters or less" }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 }
      );
    }

    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with that email already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await db.user.create({
      data: { email, passwordHash },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Registration failed:", err);
    return NextResponse.json(
      { error: "Something went wrong creating your account. Please try again in a moment." },
      { status: 500 }
    );
  }
}
