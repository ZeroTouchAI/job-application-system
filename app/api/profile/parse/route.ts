import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { parseProfileText } from "../../../../lib/engine/parseProfile";
import { MissingKeyError, userGroqKey } from "../../../../lib/userKeys";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // A resume file (PDF, Word or text), or pasted text as JSON.
    let text: string;
    if ((req.headers.get("content-type") || "").startsWith("multipart/form-data")) {
      const file = (await req.formData()).get("file");
      if (!(file instanceof File)) return NextResponse.json({ error: "Choose a resume file first." }, { status: 400 });
      if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "That file is over 5 MB." }, { status: 400 });
      text = await fileToText(file);
      if (text.trim().length < 40) {
        return NextResponse.json(
          { error: "Couldn't read any text from that file. If it's a scanned image, save your resume as a Word file or a text-based PDF and try again." },
          { status: 422 }
        );
      }
    } else {
      text = (await req.json()).text;
    }
    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "No resume provided" }, { status: 400 });
    }

    if (text.length > 60_000) return NextResponse.json({ error: "That resume is too long. Trim it to about 20 pages." }, { status: 400 });

    const userId = (session.user as { id: string }).id;
    const result = await parseProfileText(text, await userGroqKey(userId));
    if (result.error || !result.profile) {
      return NextResponse.json(
        { error: result.error || "Could not parse profile" },
        { status: 422 }
      );
    }

    const data = result.profile;

    const profile = await db.profile.upsert({
      where: { userId },
      // The Profile page owns name and contact details; a new resume only
      // replaces the resume content. They're only prefilled on first upload.
      update: {
        workExperience: data.workExperience,
        certifications: data.certifications,
        technicalSkills: data.technicalSkills,
        knownGaps: data.knownGaps,
        resumeText: text,
      },
      create: {
        userId,
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        location: data.location,
        linkedinUrl: data.linkedinUrl,
        workExperience: data.workExperience,
        certifications: data.certifications,
        technicalSkills: data.technicalSkills,
        knownGaps: data.knownGaps,
        resumeText: text,
      },
    });

    return NextResponse.json({ profile });
  } catch (err) {
    console.error("Profile parsing failed:", err);

    const message = err instanceof Error ? err.message : String(err);
    let userMessage =
      "Something went wrong processing that. Please try again in a moment.";

    if (err instanceof MissingKeyError) {
      userMessage = message;
    } else if (message.startsWith("Groq rate limit")) {
      userMessage =
        "The AI service is rate-limited right now. Wait a minute and try again.";
    } else if (message === "MALFORMED_JSON") {
      userMessage =
        "The AI's response got cut off or wasn't valid. This usually happens with very long resumes. Try trimming it down, or try again.";
    } else if (message.includes("Groq API error")) {
      userMessage = `The AI service returned an error: ${message}`;
    }

    return NextResponse.json({ error: userMessage }, { status: 500 });
  }
}

/** Reads the text out of a PDF, Word (.docx) or plain text resume. */
async function fileToText(file: File): Promise<string> {
  const buf = Buffer.from(await file.arrayBuffer());
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) {
    const { extractText } = await import("unpdf");
    const { text } = await extractText(new Uint8Array(buf), { mergePages: true });
    return text;
  }
  if (name.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    return (await mammoth.extractRawText({ buffer: buf })).value;
  }
  return buf.toString("utf8");
}
