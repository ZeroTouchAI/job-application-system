import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { decryptKey, encryptKey } from "../../../../lib/userKeys";

/** Shows only the last 4 characters; the full key never leaves the server. */
const hint = (stored: string | null) => {
  const k = decryptKey(stored);
  return k ? `\u2022\u2022\u2022\u2022${k.slice(-4)}` : null;
};

async function userId() {
  const session = await getServerSession(authOptions);
  return (session?.user as { id?: string } | undefined)?.id ?? null;
}

export async function GET() {
  const id = await userId();
  if (!id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const u = await db.user.findUnique({ where: { id }, select: { groqApiKey: true, apifyToken: true } });
  return NextResponse.json({ groq: hint(u?.groqApiKey ?? null), apify: hint(u?.apifyToken ?? null) });
}

/** Body: { groq?: string, apify?: string }. An empty string removes that key. */
export async function PUT(req: NextRequest) {
  const id = await userId();
  if (!id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const data: { groqApiKey?: string | null; apifyToken?: string | null } = {};

  if (typeof body.groq === "string") {
    const k = body.groq.trim();
    if (k) {
      const ok = await fetch("https://api.groq.com/openai/v1/models", { headers: { Authorization: `Bearer ${k}` } });
      if (!ok.ok) return NextResponse.json({ error: "Groq didn't accept that key. Copy it again from console.groq.com/keys." }, { status: 400 });
    }
    data.groqApiKey = k ? encryptKey(k) : null;
  }
  if (typeof body.apify === "string") {
    const k = body.apify.trim();
    if (k) {
      const ok = await fetch("https://api.apify.com/v2/users/me", { headers: { Authorization: `Bearer ${k}` } });
      if (!ok.ok) return NextResponse.json({ error: "Apify didn't accept that token. Copy it again from Apify > Settings > API & Integrations." }, { status: 400 });
    }
    data.apifyToken = k ? encryptKey(k) : null;
  }

  const u = await db.user.update({ where: { id }, data, select: { groqApiKey: true, apifyToken: true } });
  return NextResponse.json({ groq: hint(u.groqApiKey), apify: hint(u.apifyToken) });
}
