import fs from "node:fs/promises";
import path from "node:path";
import { groqJson } from "./groq";
import type { Profile, JobPostingAnalysis } from "../profileSchema";


export interface GeneratedCoverLetter {
  body: string;
  gap_addressed: string;
  sourceRefs: string[];
}

let systemPromptCache: string | null = null;
async function loadSystemPrompt(): Promise<string> {
  if (!systemPromptCache) {
    systemPromptCache = await fs.readFile(
      path.join(process.cwd(), "prompts", "system-coverletter.md"),
      "utf-8"
    );
  }
  return systemPromptCache;
}

export async function generateCoverLetter(
  profile: Profile,
  posting: JobPostingAnalysis,
  apiKey: string
): Promise<GeneratedCoverLetter> {
  const systemPrompt = await loadSystemPrompt();

  // Smaller model on its own free-tier limit, so it never waits behind the resume.
  const content = await groqJson({
    apiKey,
    system: systemPrompt,
    user: JSON.stringify({ profile, jobPosting: posting }),
    maxTokens: 2048,
    model: process.env.GROQ_COVER_MODEL || "openai/gpt-oss-20b",
  });

  const cleaned = content.replace(/```json|```/g, "").trim();
  return JSON.parse(cleaned) as GeneratedCoverLetter;
}
