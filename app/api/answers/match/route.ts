import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { checkRateLimit } from "../../../../lib/rateLimit";
import { matchQuestions, splitQuestions } from "../../../../lib/answerMatch";

/**
 * Takes the questions pasted from an application form and says which of the
 * user's saved answers go with each one. Answers always come from what the
 * user saved; questions with no match come back with a null answer so the
 * page can ask the user for it.
 */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id: string }).id;

  // The AI step costs money, so keep it reasonable per user.
  const { allowed } = checkRateLimit(`answers-match:${userId}`, 20, 10 * 60 * 1000);
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests. Try again in a few minutes." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const text = typeof body?.text === "string" ? body.text : "";
    if (text.trim().length < 4) {
      return NextResponse.json({ error: "Paste the questions from the application form first." }, { status: 400 });
    }
    if (text.length > 8000) {
      return NextResponse.json({ error: "That's too long. Paste just the questions (up to about 25)." }, { status: 400 });
    }

    const questions = splitQuestions(text);
    if (questions.length === 0) {
      return NextResponse.json({ error: "Couldn't find any questions in that text." }, { status: 400 });
    }

    const saved = await db.criteriaAnswer.findMany({
      where: { userId },
      select: { key: true, label: true, value: true },
    });

    const { results, usedAi } = await matchQuestions(questions, saved);
    return NextResponse.json({
      results,
      matched: results.filter((r) => r.key).length,
      unmatched: results.filter((r) => !r.key).length,
      usedAi,
    });
  } catch (err) {
    console.error("Matching answers failed:", err);
    return NextResponse.json({ error: "Something went wrong matching those. Please try again." }, { status: 500 });
  }
}
