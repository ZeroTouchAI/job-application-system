import { normalizeLocation } from "./areas";
import { webUrl } from "./cleanText";

export const MAX_SEARCHES = 20;

const list = (v: unknown, max: number, keep: (s: string) => string | null): string[] =>
  (Array.isArray(v) ? v : []).map((x) => (typeof x === "string" ? keep(x.trim()) : null)).filter((x): x is string => !!x).slice(0, max);
/** A company's board name on Greenhouse or Lever: letters, digits, dots and dashes. */
const slug = (s: string) => (/^[a-z0-9][\w.-]{0,79}$/i.test(s) ? s : null);

/** What a saved search may hold, or null without a job title. */
export function searchData(body: Record<string, unknown>) {
  const niche = typeof body?.niche === "string" ? body.niche.trim().slice(0, 120) : "";
  if (!niche) return null;
  return {
    niche,
    location: normalizeLocation(typeof body.location === "string" ? body.location.slice(0, 1000) : null),
    remoteOnly: !!body.remoteOnly,
    country: body.country === "US" ? "US" : "CA",
    keywords: list(body.keywords, 30, (s) => s.slice(0, 80)),
    greenhouseBoards: list(body.greenhouseBoards, 10, slug),
    leverBoards: list(body.leverBoards, 10, slug),
    rssFeeds: list(body.rssFeeds, 5, (s) => (s.length <= 500 ? webUrl(s) : null)),
  };
}
