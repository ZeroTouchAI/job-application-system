/**
 * Saved answers to common application questions. The standard list covers
 * what most applications ask; users can add their own questions too.
 * Pure helpers only, so the page and the API can share them.
 */

export interface AnswerDef {
  key: string;
  label: string;
  placeholder?: string;
}

export const STANDARD_ANSWERS: AnswerDef[] = [
  { key: "expected_salary", label: "Expected salary", placeholder: "e.g. $75,000 CAD per year, or $35 per hour" },
  {
    key: "work_authorization",
    label: "Are you legally authorized to work in Canada?",
    placeholder: "e.g. Yes, Canadian citizen",
  },
  { key: "sponsorship", label: "Will you now or later require visa sponsorship?", placeholder: "e.g. No" },
  { key: "notice_period", label: "Notice period or earliest start date", placeholder: "e.g. 2 weeks" },
  { key: "relocation", label: "Are you willing to relocate?", placeholder: "e.g. No, I am staying in the GTA" },
  { key: "work_arrangement", label: "Work arrangement you want (onsite, hybrid, remote)", placeholder: "e.g. Onsite or hybrid" },
  { key: "commute", label: "Commute and transportation", placeholder: "e.g. I have a car and can commute across the GTA" },
  { key: "shift_availability", label: "Shift availability (days, nights, weekends, overtime)", placeholder: "e.g. Any shift, overtime available" },
  { key: "years_experience", label: "Years of experience in this field", placeholder: "e.g. 6 years" },
  { key: "referral_source", label: "How did you hear about this job?", placeholder: "e.g. MyJoby" },
  { key: "references", label: "Can you provide references?", placeholder: "e.g. Yes, on request" },
  { key: "languages", label: "Languages you speak", placeholder: "e.g. English (fluent)" },
];

const STANDARD_KEYS = new Set(STANDARD_ANSWERS.map((a) => a.key));

export function isStandardKey(key: string): boolean {
  return STANDARD_KEYS.has(key);
}

/** A stable key for a question the user adds themselves. */
export function customKey(label: string): string {
  const slug = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 48);
  return `custom_${slug || "question"}`;
}

export const KEY_PATTERN = /^[a-z0-9_]{1,60}$/;
export const MAX_ITEMS = 60;
export const MAX_LABEL = 200;
export const MAX_VALUE = 2000;
