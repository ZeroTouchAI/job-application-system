/**
 * One place for Groq calls (free, OpenAI-compatible; console.groq.com).
 * Groq's free tier allows about 8,000 tokens a minute per model, so a resume
 * followed straight away by a cover letter can hit a 429. When Groq says
 * "try again in Ns" (up to 40 s) we wait and retry once instead of failing.
 */
const GROQ_BASE_URL = process.env.GROQ_BASE_URL || "https://api.groq.com/openai/v1";
export const GROQ_MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-120b";

import { MissingKeyError } from "../userKeys";

export class GroqBusyError extends Error {}

export async function groqJson(opts: {
  system: string;
  user: string;
  maxTokens: number;
  model?: string;
  apiKey: string;
}): Promise<string> {
  const body = JSON.stringify({
    model: opts.model || GROQ_MODEL,
    max_tokens: opts.maxTokens,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: opts.system },
      { role: "user", content: opts.user },
    ],
  });

  for (let attempt = 0; ; attempt++) {
    const res = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${opts.apiKey}` },
      body,
    });
    if (res.status === 429) {
      const text = await res.text();
      const wait = Number(res.headers.get("retry-after")) || Number(/try again in ([\d.]+)s/i.exec(text)?.[1]) || 30;
      if (attempt === 0 && wait <= 40) {
        await new Promise((r) => setTimeout(r, Math.ceil(wait * 1000) + 500));
        continue;
      }
      throw new GroqBusyError(`Groq rate limit: ${text}`);
    }
    if (res.status === 401) throw new MissingKeyError("Groq rejected your key. Check it on your Profile page (Profile > Your keys).");
    if (!res.ok) throw new Error(`Groq API error: ${res.status} ${await res.text()}`);
    const json = await res.json();
    const content: string | undefined = json.choices?.[0]?.message?.content;
    if (!content) throw new Error("No content in Groq response");
    return content;
  }
}

/** Turns any generation failure into a message a person can act on. */
export function friendlyGenerationError(e: unknown, what: string): string {
  if (e instanceof MissingKeyError) return e.message;
  if (e instanceof GroqBusyError)
    return `The free AI service is busy right now. Wait a minute, then generate your ${what} again.`;
  return `Couldn't generate your ${what}. Try again in a moment.`;
}
