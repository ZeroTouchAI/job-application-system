import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { friendlyGenerationError, groqJson } from "../../../../lib/engine/groq";
import { userGroqKey } from "../../../../lib/userKeys";

export const maxDuration = 60;

/** Likely interview questions for one application, from the user's own Groq key. */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { applicationId } = await req.json().catch(() => ({}));
  const app = await db.application.findFirst({
    where: { id: applicationId, userId },
    include: { jobPosting: true, user: { include: { profile: true } } },
  });
  if (!app) return NextResponse.json({ error: "Application not found" }, { status: 404 });
  const p = app.user.profile;

  try {
    const system = await fs.readFile(path.join(process.cwd(), "prompts", "system-interview-prep.md"), "utf-8");
    const content = await groqJson({
      apiKey: await userGroqKey(userId),
      system,
      user: JSON.stringify({
        profile: p && {
          workExperience: p.workExperience,
          technicalSkills: p.technicalSkills,
          certifications: p.certifications,
        },
        job: {
          title: app.jobPosting.title,
          company: app.jobPosting.company,
          description: app.jobPosting.rawText.slice(0, 6000),
        },
      }),
      maxTokens: 3000,
      model: process.env.GROQ_COVER_MODEL || "openai/gpt-oss-20b",
    });
    return NextResponse.json(JSON.parse(content.replace(/```json|```/g, "").trim()));
  } catch (e) {
    console.error("interview prep failed:", e);
    return NextResponse.json({ error: friendlyGenerationError(e, "interview prep") }, { status: 503 });
  }
}
