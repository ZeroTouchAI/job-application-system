import fs from "node:fs/promises";
import path from "node:path";
import { groqJson } from "./groq";
import type { Profile, JobPostingAnalysis } from "../profileSchema";

export interface GeneratedBullet {
  text: string;
  sourceRef: string;
}

export interface GeneratedResume {
  summary: string;
  workExperience: {
    employer: string;
    title: string;
    dateRange: string;
    bullets: GeneratedBullet[];
  }[];
  skills: string[];
  certifications: string[];
  gaps_to_ask_about: string[];
}

let systemPromptCache: string | null = null;
async function loadSystemPrompt(): Promise<string> {
  if (!systemPromptCache) {
    systemPromptCache = await fs.readFile(
      path.join(process.cwd(), "prompts", "system-resume.md"),
      "utf-8"
    );
  }
  return systemPromptCache;
}

export async function generateResume(
  profile: Profile,
  posting: JobPostingAnalysis,
  apiKey: string
): Promise<GeneratedResume> {
  const systemPrompt = await loadSystemPrompt();

  const content = await groqJson({
    apiKey,
    system: systemPrompt,
    user: JSON.stringify({ profile, jobPosting: posting }),
    maxTokens: 4096,
  });

  const cleaned = content.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(cleaned) as GeneratedResume;

  // Defense in depth: even though the prompt forbids it, verify every
  // bullet actually has a non-empty sourceRef before returning. The
  // truth-audit step does the real verification against the profile;
  // this just guards against a malformed/missing citation slipping
  // through to the UI.
  for (const job of parsed.workExperience) {
    for (const bullet of job.bullets) {
      if (!bullet.sourceRef) {
        throw new Error(
          `Generated bullet missing sourceRef: "${bullet.text}"`
        );
      }
    }
  }

  return parsed;
}
