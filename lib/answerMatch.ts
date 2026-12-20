import { isStandardKey } from "./answers";

/**
 * Matches the questions on an application form to the user's saved answers.
 *
 * The answer text always comes from what the user saved; nothing here writes
 * or changes an answer. The AI only chooses WHICH saved answer a question
 * refers to. When the AI isn't available, a keyword matcher does the same job.
 */

export interface SavedAnswer {
  key: string;
  label: string;
  value: string;
}

export interface MatchResult {
  question: string;
  key: string | null;
  label: string | null;
  value: string | null;
}

const MAX_QUESTIONS = 25;
const MAX_QUESTION_LENGTH = 300;

/** Turns pasted form text into a clean list of questions. */
export function splitQuestions(text: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const q = raw
      .replace(/^\s*(?:[-*\u2022]+|\(?\d{1,2}[.)]|q\d{1,2}[:.)])\s*/i, "")
      .replace(/\s+/g, " ")
      .replace(/\s*\*\s*$/, "") // required-field asterisk
      .trim()
      .slice(0, MAX_QUESTION_LENGTH);
    if (q.length < 4) continue;
    const norm = q.toLowerCase();
    if (seen.has(norm)) continue;
    seen.add(norm);
    out.push(q);
    if (out.length >= MAX_QUESTIONS) break;
  }
  return out;
}

const KEYWORDS: Record<string, string[]> = {
  expected_salary: ["salary", "compensation", "pay expectation", "wage", "hourly rate", "desired pay", "expected pay"],
  work_authorization: ["authorized", "authorised", "legally", "work permit", "citizen", "right to work", "eligible to work"],
  sponsorship: ["sponsor", "visa"],
  notice_period: ["notice period", "start date", "available to start", "when can you start", "earliest"],
  relocation: ["relocat"],
  work_arrangement: ["remote", "hybrid", "onsite", "on-site", "in-office", "in office"],
  commute: ["commute", "transportation", "vehicle", "drive to", "travel to"],
  shift_availability: ["shift", "weekend", "overtime", "night", "evening"],
  years_experience: ["years of experience", "how many years", "years experience", "years of relevant"],
  referral_source: ["hear about", "heard about", "find out about", "referred by", "how did you find"],
  references: ["reference"],
  languages: ["language", "bilingual", "fluent"],
};

const STOP = new Set(["the", "a", "an", "of", "to", "in", "for", "you", "your", "do", "are", "is", "have", "will", "what", "how", "and", "or", "with", "this", "that", "be", "can"]);

function words(s: string): Set<string> {
  return new Set(
    s
      .toLowerCase()
      .replace(/[^a-z0-9 ]+/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP.has(w))
  );
}

/** Fallback: pick the saved answer whose keywords or label best fit the question. */
export function keywordMatch(question: string, saved: SavedAnswer[]): SavedAnswer | null {
  const q = question.toLowerCase();
  let best: { a: SavedAnswer; score: number } | null = null;

  for (const a of saved) {
    let score = 0;
    if (isStandardKey(a.key)) {
      for (const k of KEYWORDS[a.key] || []) if (q.includes(k)) score += 2;
    }
    // Overlap between the question and the saved label (covers custom questions).
    const qw = words(question);
    const lw = words(a.label);
    if (lw.size > 0) {
      let shared = 0;
      for (const w of lw) if (qw.has(w)) shared++;
      const ratio = shared / lw.size;
      if (ratio >= 0.6) score += 3;
    }
    if (score > 0 && (!best || score > best.score)) best = { a, score };
  }
  return best && best.score >= 2 ? best.a : null;
}

const GROQ_BASE_URL = process.env.GROQ_BASE_URL || "https://api.groq.com/openai/v1";
const GROQ_MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-120b";

const SYSTEM_PROMPT = `You match job application form questions to a person's saved answers.
You are given a list of saved answers (each with a key and the question it answers) and a list of form questions.
For each form question, return the key of the saved answer that answers it, or null if none of them do.
Rules: only use keys from the saved list. Never write, change or guess an answer. If you are unsure, return null.
Reply with JSON only: {"matches":[{"index":0,"key":"expected_salary"},{"index":1,"key":null}]}`;

/** Asks the AI which saved answer each question refers to. Returns null if it can't. */
async function aiMatch(questions: string[], saved: SavedAnswer[]): Promise<(string | null)[] | null> {
  if (!process.env.GROQ_API_KEY || saved.length === 0 || questions.length === 0) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20_000);
  try {
    const res = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        max_tokens: 1500,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: JSON.stringify({
              saved: saved.map((s) => ({ key: s.key, question: s.label })),
              questions: questions.map((q, index) => ({ index, question: q })),
            }),
          },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const content = data.choices?.[0]?.message?.content;
    if (!content) return null;

    const parsed = JSON.parse(content) as { matches?: { index?: number; key?: string | null }[] };
    const valid = new Set(saved.map((s) => s.key));
    const out: (string | null)[] = questions.map(() => null);
    for (const m of parsed.matches || []) {
      if (typeof m.index !== "number" || m.index < 0 || m.index >= questions.length) continue;
      out[m.index] = typeof m.key === "string" && valid.has(m.key) ? m.key : null;
    }
    return out;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function matchQuestions(
  questions: string[],
  saved: SavedAnswer[]
): Promise<{ results: MatchResult[]; usedAi: boolean }> {
  const byKey = new Map(saved.map((s) => [s.key, s]));
  const ai = await aiMatch(questions, saved);

  const results = questions.map((question, i): MatchResult => {
    const hit = ai ? (ai[i] ? byKey.get(ai[i] as string) ?? null : null) : keywordMatch(question, saved);
    return hit
      ? { question, key: hit.key, label: hit.label, value: hit.value }
      : { question, key: null, label: null, value: null };
  });
  return { results, usedAi: ai !== null };
}
