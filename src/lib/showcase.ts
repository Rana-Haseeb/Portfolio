/**
 * Builds the project showcase automatically from GitHub + AI.
 *
 * This is what makes the home page and /work self-updating: instead of a
 * hand-maintained list, repos are fetched live, scored, ranked, and the best
 * ones are rendered. Push a strong new project and it climbs into the showcase
 * on the next revalidation — no code edits.
 *
 * Ranking runs in two stages so quality never depends on recency alone:
 *   1. Every eligible repo gets a cheap structured pre-score (deployed? stars?
 *      documented? recent?). This considers the WHOLE account, so a strong older
 *      project still competes with last week's push.
 *   2. The best pre-scored candidates are sent to the LLM, which rates each one
 *      1-10 for portfolio-worthiness and writes the copy. That rating dominates
 *      the final order.
 *
 * Falls back to the curated list in src/data/projects.ts whenever GitHub or the
 * AI is unavailable, so the sections are never empty.
 */

import { unstable_cache } from "next/cache";
import { getGithubRepos, type GithubRepo } from "./github";
import { enrichRepos, type EnrichedRepo } from "./ai";
import { featuredProjects, topProjects, type Project } from "@/data/projects";

/**
 * How many top-pre-scored repos get sent to the LLM. Generous enough that good
 * older work competes, bounded so a cold build stays within rate limits.
 */
const CANDIDATE_POOL = 14;

/** Bump alongside the AI prompt so a stale ranking is regenerated. */
const SHOWCASE_VERSION = "v4";

/**
 * Repos kept out of the showcase (lowercased names). This site's own repo is
 * excluded so the portfolio doesn't list itself among the work it presents — it
 * still appears in the live "Latest from GitHub" feed. Add any repo you never
 * want featured.
 */
const EXCLUDED = new Set(["portfolio", "rana-haseeb"]);

/** Names that read as coursework/scratch rather than portfolio pieces. */
const JUNK_NAME = /(assignment|quiz|practice|tutorial|homework|lab-?\d|sample|test-repo|demo-test)/i;

/** Descriptions that admit the repo isn't a real project. */
const JUNK_DESC = /(empty|placeholder|dummy|scratch|coming soon|work in progress placeholder)/i;

/** Skip repos that would embarrass the showcase (e.g. empty placeholders). */
function isEligible(repo: GithubRepo): boolean {
  if (EXCLUDED.has(repo.name.toLowerCase())) return false;
  if (JUNK_NAME.test(repo.name)) return false;
  if (repo.description && JUNK_DESC.test(repo.description)) return false;
  if (!repo.description || repo.description.trim().length < 20) return false;
  return true;
}

/** Cheap, LLM-free score used to pick which repos are worth enriching. */
function preScore(repo: GithubRepo): number {
  let score = 0;
  if (repo.homepage && /^https?:\/\//.test(repo.homepage)) score += 40;
  score += Math.min(repo.stargazers_count, 5) * 8;

  const desc = repo.description?.length ?? 0;
  if (desc > 90) score += 14;
  else if (desc > 45) score += 8;

  score += Math.min((repo.topics || []).length, 4) * 2;

  const days = (Date.now() - +new Date(repo.updated_at)) / 86_400_000;
  if (days < 30) score += 14;
  else if (days < 120) score += 9;
  else if (days < 365) score += 4;

  return score;
}

/** Final ordering: the LLM's judgement dominates, structured signals break ties. */
function finalScore(repo: EnrichedRepo): number {
  let score = repo.highlight * 12;
  if (repo.homepage && /^https?:\/\//.test(repo.homepage)) score += 30;
  score += Math.min(repo.stargazers_count, 5) * 6;

  const days = (Date.now() - +new Date(repo.updated_at)) / 86_400_000;
  if (days < 30) score += 8;
  else if (days < 120) score += 5;

  return score;
}

/** Keep row copy to a single readable line. */
function trimTagline(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  // Prefer the first sentence when we're falling back to a raw description.
  const firstSentence = clean.split(/(?<=[.!?])\s/)[0];
  const base = firstSentence.length >= 30 ? firstSentence : clean;
  if (base.length <= 105) return base.replace(/\.$/, "");
  const cut = base.slice(0, 105);
  return cut.slice(0, cut.lastIndexOf(" ")) + "…";
}

/** Map an enriched repo onto the Project shape the UI components render. */
function toProject(repo: EnrichedRepo, i: number, accent: boolean): Project {
  return {
    id: `gh-${repo.id}`,
    index: String(i + 1).padStart(2, "0"),
    title: repo.title,
    tagline: trimTagline(repo.tagline),
    description: repo.tagline,
    category: repo.category,
    year: new Date(repo.updated_at).getFullYear().toString(),
    stack: repo.stack,
    repo: repo.html_url,
    live:
      repo.homepage && /^https?:\/\//.test(repo.homepage)
        ? repo.homepage
        : undefined,
    featured: true,
    accent,
  };
}

/** Re-index a curated fallback list so numbering stays 01, 02, 03… */
function reindex(list: Project[]): Project[] {
  return list.map((p, i) => ({ ...p, index: String(i + 1).padStart(2, "0") }));
}

/** How many ranked projects to compute once and share across pages. */
const SHOWCASE_SIZE = 9;

/**
 * Build the ranked showcase. Computed ONCE and cached, then sliced by each page
 * — so the home page and /work always agree, and a build spends one set of LLM
 * calls instead of one per page (which used to double rate-limit pressure and
 * let the two pages disagree).
 */
const buildShowcase = unstable_cache(
  async (): Promise<Project[]> => {
    const all = (await getGithubRepos()).filter(isEligible);
    if (all.length === 0) return [];

    // Stage 1 — pre-score the whole account, keep the strongest candidates.
    const candidates = [...all]
      .sort((a, b) => preScore(b) - preScore(a))
      .slice(0, CANDIDATE_POOL);

    // Stage 2 — LLM rates and writes copy for those candidates.
    const enriched = await enrichRepos(candidates);

    // Drop anything the LLM judged clearly weak, but never starve the list.
    const strong = enriched.filter((r) => !r.aiEnhanced || r.highlight >= 5);
    const pool = strong.length >= SHOWCASE_SIZE ? strong : enriched;

    return [...pool]
      .sort((a, b) => finalScore(b) - finalScore(a))
      .slice(0, SHOWCASE_SIZE)
      .map((repo, i) => toProject(repo, i, i === 0));
  },
  ["showcase", SHOWCASE_VERSION],
  { revalidate: 60 * 60 }
);

/** Shared accessor with a safe fallback so a section is never empty. */
async function getShowcase(limit: number, fallback: Project[]) {
  try {
    const ranked = await buildShowcase();
    if (ranked.length === 0) return reindex(fallback.slice(0, limit));
    return reindex(ranked.slice(0, limit));
  } catch {
    return reindex(fallback.slice(0, limit));
  }
}

/** Home page — the 5 strongest projects. */
export function getFeaturedProjects(): Promise<Project[]> {
  return getShowcase(5, [...featuredProjects]);
}

/** /work page — the 9 best builds. */
export function getTopProjects(): Promise<Project[]> {
  return getShowcase(9, [...topProjects]);
}
