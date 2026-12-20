import { NextRequest, NextResponse } from "next/server";
import { friendlyGenerationError } from "../../../../lib/engine/groq";
import { userGroqKey } from "../../../../lib/userKeys";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { generateCoverLetter } from "../../../../lib/engine/generateCoverLetter";
import { buildCoverLetterDocx } from "../../../../lib/docx/docxBuilder";
import type { Profile, JobPostingAnalysis } from "../../../../lib/profileSchema";

// Groq can ask us to wait ~30 s on the free tier; allow for one wait + retry.
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id: string }).id;

  const { applicationId } = await req.json();
  if (!applicationId) {
    return NextResponse.json({ error: "applicationId is required" }, { status: 400 });
  }

  const application = await db.application.findFirst({
    where: { id: applicationId, userId },
    include: { jobPosting: true },
  });
  if (!application) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }

  const dbProfile = await db.profile.findUnique({ where: { userId } });
  if (!dbProfile) {
    return NextResponse.json(
      { error: "Complete your profile before generating a cover letter" },
      { status: 400 }
    );
  }

  const profile: Profile = {
    fullName: dbProfile.fullName ?? undefined,
    email: dbProfile.email ?? undefined,
    phone: dbProfile.phone ?? undefined,
    location: dbProfile.location ?? undefined,
    linkedinUrl: dbProfile.linkedinUrl ?? undefined,
    workExperience: dbProfile.workExperience as Profile["workExperience"],
    certifications: dbProfile.certifications as Profile["certifications"],
    technicalSkills: dbProfile.technicalSkills as Profile["technicalSkills"],
    knownGaps: dbProfile.knownGaps,
  };

  const posting: JobPostingAnalysis = {
    title: application.jobPosting.title,
    company: application.jobPosting.company,
    requiredSkills: application.jobPosting.requiredSkills,
    preferredSkills: application.jobPosting.preferredSkills,
    certificationsRequired: [],
    softwareRequired: [],
    atsKeywords: application.jobPosting.atsKeywords,
    rawText: application.jobPosting.rawText,
  };

  let letter;
  try {
    letter = await generateCoverLetter(profile, posting, await userGroqKey(userId));
  } catch (e) {
    console.error("cover letter generation failed:", e);
    return NextResponse.json({ error: friendlyGenerationError(e, "cover letter") }, { status: 503 });
  }
  const docxBuffer = await buildCoverLetterDocx(profile, letter);
  const fileName = `Cover Letter - ${application.jobPosting.company}.docx`;

  return NextResponse.json({
    letter,
    docxBase64: docxBuffer.toString("base64"),
    fileName,
  });
}
