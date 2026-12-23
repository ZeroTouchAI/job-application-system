import { cleanText, webUrl } from "./cleanText";
import { db } from "./db";
import { fetchArbeitnowJobs } from "./sources/arbeitnow";
import { fetchGreenhouseJobs } from "./sources/greenhouse";
import { fetchLeverJobs } from "./sources/lever";
import { fetchUsaJobs } from "./sources/usajobs";
import { fetchRssJobs } from "./sources/rss";
import { fetchAdzunaJobs } from "./sources/adzuna";
import { fetchApifyJobs } from "./sources/apify";
import { fetchAshbyJobs } from "./sources/ashby";
import { SEED_BOARDS } from "./sources/seedBoards";
import { isInCountry } from "./sources/canada";
import { salaryFor } from "./salary";
import type { PostingExtras } from "./salary";
import { extractListedApplyEmail } from "./sources/extractListedEmail";
import { scoreMatch } from "./engine/matchEngine";
import { postingAllowed } from "./areas";
import { pruneUser } from "./prune";
import type { MatchResult } from "./engine/matchEngine";
import type { RawPosting } from "./sources/arbeitnow";
import type { JobPostingAnalysis, Profile } from "./profileSchema";

export interface JobSyncResult {
  postingsFetched: number;
  postingsUpserted: number;
  suggestionsCreated: number;
}

// Cap on concurrent application upserts per user, so a sync with a
// very large number of qualifying postings doesn't try to open
// hundreds of simultaneous DB connections at once.
const UPSERT_CONCURRENCY = 25;

type Posting = RawPosting & PostingExtras;

async function collectAllPostings(onlyUserId?: string): Promise<Posting[]> {
  const allCriteria = await db.searchCriteria.findMany(onlyUserId ? { where: { userId: onlyUserId } } : undefined);

  const defaultGreenhouse = (process.env.GREENHOUSE_DEFAULT_BOARDS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const defaultLever = (process.env.LEVER_DEFAULT_BOARDS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const defaultAshby = (process.env.ASHBY_DEFAULT_BOARDS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const greenhouseBoards = new Set(defaultGreenhouse);
  const leverBoards = new Set(defaultLever);
  const ashbyBoards = new Set(defaultAshby);

  // Starter Canadian employers so a new account has cards immediately.
  if (process.env.SEED_CANADIAN_BOARDS !== "off") {
    SEED_BOARDS.greenhouse.forEach((b) => greenhouseBoards.add(b));
    SEED_BOARDS.lever.forEach((b) => leverBoards.add(b));
    SEED_BOARDS.ashby.forEach((b) => ashbyBoards.add(b));
  }

  // Each search names its country (Canada or United States); keep postings in any of them.
  const countries = new Set<string>(allCriteria.map((c: { country: string }) => c.country || "CA"));
  if (countries.size === 0) countries.add("CA");

  for (const c of allCriteria) {
    c.greenhouseBoards.forEach((b: string) => greenhouseBoards.add(b));
    c.leverBoards.forEach((b: string) => leverBoards.add(b));
  }

  const results: Posting[] = [];

  // Arbeitnow: one call per distinct saved search (niche + location),
  // so each tracked role gets its own targeted results rather than
  // everything being blended into one generic query.
  const searches = allCriteria.length
    ? allCriteria.map((c: { niche: string; location: string | null; country: string }) => ({
        keyword: c.niche,
        location: c.location || undefined,
        country: c.country || "CA",
      }))
    : [{ keyword: undefined, location: undefined, country: "CA" }];
  const usSearches = searches.filter((s) => s.country === "US");

  // Arbeitnow is mostly European: off, as before.
  for (const search of [] as typeof searches) {
    try {
      const jobs = await fetchArbeitnowJobs(search);
      results.push(...jobs);
    } catch (err) {
      console.error("Arbeitnow fetch failed:", err);
    }
  }

  // USAJobs: same one-call-per-saved-search pattern as Arbeitnow. No-ops
  // (returns []) if USAJOBS_API_KEY/USAJOBS_USER_AGENT aren't set.
  for (const search of usSearches) {
    try {
      const jobs = await fetchUsaJobs(search);
      results.push(...jobs);
    } catch (err) {
      console.error("USAJobs fetch failed:", err);
    }
  }

  // Adzuna (Canada): same one-call-per-saved-search pattern. No-ops
  // unless ADZUNA_APP_ID / ADZUNA_APP_KEY are set.
  for (const search of searches) {
    try {
      const jobs = await fetchAdzunaJobs(search);
      results.push(...jobs);
    } catch (err) {
      console.error("Adzuna fetch failed:", err);
    }
  }

  // Apify: one budget-capped actor run per sync (not per user). No-ops
  // unless APIFY_TOKEN and APIFY_ACTOR_ID are set. See lib/sources/budget.ts.
  try {
    results.push(...(await fetchApifyJobs(onlyUserId)));
  } catch (err) {
    console.error("Apify fetch failed:", err);
  }

  // RSS: any feed URLs a user has attached to one of their saved
  // searches — e.g. a saved-search feed from a regional job board.
  // Anyone can write a feed, so its jobs are only ever shown to the user
  // who added it ("rss:<userId>"), never to other people.
  const rssFeeds = new Map<string, [string, string]>();
  for (const c of allCriteria) {
    c.rssFeeds.forEach((feedUrl: string) => rssFeeds.set(`${c.userId} ${feedUrl}`, [c.userId, feedUrl]));
  }
  for (const [ownerId, feedUrl] of rssFeeds.values()) {
    try {
      results.push(...(await fetchRssJobs(feedUrl, `rss:${ownerId}`)));
    } catch (err) {
      console.error(`RSS fetch failed for "${feedUrl}":`, err);
    }
  }

  for (const board of greenhouseBoards) {
    try {
      results.push(...(await fetchGreenhouseJobs(board)));
    } catch (err) {
      console.error(`Greenhouse fetch failed for "${board}":`, err);
    }
  }

  for (const company of leverBoards) {
    try {
      results.push(...(await fetchLeverJobs(company)));
    } catch (err) {
      console.error(`Lever fetch failed for "${company}":`, err);
    }
  }

  for (const board of ashbyBoards) {
    try {
      results.push(...(await fetchAshbyJobs(board)));
    } catch (err) {
      console.error(`Ashby fetch failed for "${board}":`, err);
    }
  }

  return results.filter((r) => [...countries].some((c) => isInCountry(r.location, r.remote, c)));
}

function rawPostingToAnalysis(raw: RawPosting): JobPostingAnalysis {
  // Lightweight keyword extraction. In production this step benefits
  // from an LLM pass (see lib/engine — a future jobPostingParser can
  // reuse the same Anthropic client as generateResume.ts). Kept
  // dependency-free here so a sync run stays fast and cheap.
  const words = raw.rawText
    .toLowerCase()
    .split(/[^a-z0-9+.#]+/)
    .filter((w) => w.length > 3);

  const uniqueWords = [...new Set(words)].slice(0, 40);

  return {
    title: raw.title,
    company: raw.company,
    requiredSkills: uniqueWords,
    preferredSkills: [],
    certificationsRequired: [],
    softwareRequired: [],
    atsKeywords: uniqueWords,
    rawText: raw.rawText,
  };
}

/** Runs an array of async tasks with at most `size` running concurrently. */
async function runInBatches<T>(items: T[], size: number, fn: (item: T) => Promise<void>) {
  for (let i = 0; i < items.length; i += size) {
    const chunk = items.slice(i, i + size);
    await Promise.all(chunk.map(fn));
  }
}

/**
 * Key used to recognize "the same real-world job" across different
 * internal posting IDs. Sources sometimes reissue the same listing
 * under a new sourceId (a refreshed/bumped posting), which would
 * otherwise look like a brand-new posting to the database and slip
 * past a user's earlier reject.
 */
function jobIdentityKey(title: string, company: string): string {
  return `${title.trim().toLowerCase()}|${company.trim().toLowerCase()}`;
}

/**
 * Runs a full job sync: fetches postings from all configured sources,
 * upserts them into the database, then re-scores them against every
 * user's profile.
 *
 * Shared between the CLI entry point (scripts/sync-jobs.ts, used by the
 * scheduled cron job — see .github/workflows/sync-jobs.yml) and the
 * manual "sync now" API route (app/api/jobs/sync/route.ts), so both
 * paths run identical logic instead of drifting apart.
 *
 * Callers own the Prisma connection lifecycle — this function does not
 * call db.$disconnect(). The API route reuses a long-lived client across
 * requests, so disconnecting here would break it; only the standalone
 * CLI script should disconnect after calling this.
 */
/** onlyUserId: a "Run search now" for one person (their searches, their Apify). */
export async function runJobSync(onlyUserId?: string): Promise<JobSyncResult> {
  const rawPostings = await collectAllPostings(onlyUserId);
  // One clean-up for every source, so no card shows raw or escaped HTML.
  for (const raw of rawPostings) {
    raw.rawText = cleanText(raw.rawText);
    raw.applyUrl = webUrl(raw.applyUrl);
    raw.logoUrl = webUrl(raw.logoUrl);
  }

  let postingsUpserted = 0;
  const storedPostings: {
    id: string;
    source: string;
    location: string | null;
    remote: boolean;
    analysis: JobPostingAnalysis;
  }[] = [];

  for (const raw of rawPostings) {
    const applyEmail = extractListedApplyEmail(raw.rawText);
    const pay = salaryFor(raw);
    const extra = {
      salaryMin: pay.min,
      salaryMax: pay.max,
      salaryCurrency: pay.currency,
      salaryPeriod: pay.period,
      logoUrl: raw.logoUrl ?? null,
      postedAt: raw.postedAt && !Number.isNaN(Date.parse(raw.postedAt)) ? new Date(raw.postedAt) : null,
      workMode: raw.workMode ?? (raw.remote ? "remote" : null),
    };

    const posting = await db.jobPosting.upsert({
      where: { source_sourceId: { source: raw.source, sourceId: raw.sourceId } },
      update: {
        title: raw.title,
        company: raw.company,
        location: raw.location,
        remote: raw.remote,
        rawText: raw.rawText,
        applyUrl: raw.applyUrl,
        applyEmail,
        ...extra,
      },
      create: {
        source: raw.source,
        sourceId: raw.sourceId,
        title: raw.title,
        company: raw.company,
        location: raw.location,
        remote: raw.remote,
        rawText: raw.rawText,
        applyUrl: raw.applyUrl,
        applyEmail,
        ...extra,
      },
    });

    postingsUpserted++;
    storedPostings.push({
      id: posting.id,
      source: raw.source,
      location: raw.location,
      remote: raw.remote,
      analysis: rawPostingToAnalysis(raw),
    });
  }

  const usersWithProfiles = await db.user.findMany({
    where: onlyUserId ? { id: onlyUserId } : undefined,
    include: { profile: true, searchCriteria: true },
  });

  let suggestionsCreated = 0;

  for (const user of usersWithProfiles) {
    if (!user.profile) continue;

    const profile: Profile = {
      fullName: user.profile.fullName ?? undefined,
      email: user.profile.email ?? undefined,
      phone: user.profile.phone ?? undefined,
      location: user.profile.location ?? undefined,
      linkedinUrl: user.profile.linkedinUrl ?? undefined,
      workExperience: user.profile.workExperience as Profile["workExperience"],
      certifications: user.profile.certifications as Profile["certifications"],
      technicalSkills: user.profile.technicalSkills as Profile["technicalSkills"],
      knownGaps: user.profile.knownGaps,
    };

    // Drop unswiped suggestions that sit outside the user's areas (for
    // example after they edit a search). Interested, drafted, applied and
    // passed jobs are left alone here.
    await pruneUser(user.id, { includePassed: false, dryRun: false });

    // Postings this user has already rejected, identified by
    // title+company rather than internal posting ID — see
    // jobIdentityKey() above for why. A reject should stick even if the
    // source reissues the same listing under a new sourceId later.
    const rejectedApps = await db.application.findMany({
      where: { userId: user.id, status: "rejected" },
      select: { jobPosting: { select: { title: true, company: true } } },
    });
    const rejectedKeys = new Set(
      rejectedApps.map((a) => jobIdentityKey(a.jobPosting.title, a.jobPosting.company))
    );

    // Score everything up front and keep only postings above a minimal
    // relevance bar to avoid flooding the dashboard, that pass this
    // user's own saved-search location filter (see
    // postingAllowed in lib/areas.ts), and that the user hasn't already
    // rejected under a different posting ID for the same real job.
    // NOTE: 15-point bar lowered from 40 while the match scoring is still
    // based on crude keyword overlap rather than a richer comparison - a
    // strict threshold here can hide genuinely relevant postings. Revisit
    // once matchEngine.ts scoring is improved (e.g. LLM-assisted).
    const qualifying: { id: string; match: MatchResult }[] = [];
    for (const { id, source, location, remote, analysis } of storedPostings) {
      if (source.startsWith("rss:") && source !== `rss:${user.id}`) continue;
      if (!postingAllowed({ location, remote }, user.searchCriteria)) continue;
      if (rejectedKeys.has(jobIdentityKey(analysis.title, analysis.company))) continue;
      const match = scoreMatch(analysis, profile);
      if (match.matchScore < 15) continue;
      qualifying.push({ id, match });
    }

    if (qualifying.length === 0) {
      await db.user.update({
        where: { id: user.id },
        data: { lastSyncNewCount: 0, lastSyncAt: new Date() },
      });
      continue;
    }

    // One query for all of this user's existing applications among the
    // qualifying postings, instead of one findUnique() per posting, so
    // we can still report how many are genuinely NEW this run.
    const existingApps = await db.application.findMany({
      where: {
        userId: user.id,
        jobPostingId: { in: qualifying.map((q) => q.id) },
      },
      select: { jobPostingId: true },
    });
    const existingIds = new Set(existingApps.map((a) => a.jobPostingId));

    await runInBatches(qualifying, UPSERT_CONCURRENCY, async ({ id, match }) => {
      await db.application.upsert({
        where: { userId_jobPostingId: { userId: user.id, jobPostingId: id } },
        update: {
          matchScore: match.matchScore,
          keywordsMatched: match.keywordsMatched,
          keywordsMissing: match.keywordsMissing,
        },
        create: {
          userId: user.id,
          jobPostingId: id,
          matchScore: match.matchScore,
          keywordsMatched: match.keywordsMatched,
          keywordsMissing: match.keywordsMissing,
          status: "suggested",
        },
      });
    });

    const newForUser = qualifying.filter((q) => !existingIds.has(q.id)).length;
    suggestionsCreated += qualifying.length;

    await db.user.update({
      where: { id: user.id },
      data: { lastSyncNewCount: newForUser, lastSyncAt: new Date() },
    });
  }

  return {
    postingsFetched: rawPostings.length,
    postingsUpserted,
    suggestionsCreated,
  };
}
