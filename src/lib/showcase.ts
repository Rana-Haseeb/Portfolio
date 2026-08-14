/**
 * Builds the project showcase automatically from GitHub + AI.
 *
 * This is what makes the home page and /work self-updating: instead of a
 * hand-maintained list, repos are fetched live, scored, ranked, and the best
 * ones are rendered. Push a strong new project and it climbs into the showcase
 * on the next revalidation — no code edits.
 *
 * Ranking blends two kinds of signal:
 *   - Structured facts from GitHub (is it deployed? stars? recent? documented?)
 *   - The LLM's 1-10 "portfolio-worthiness" rating, which judges technical depth
 *     and separates substantial products from scripts and coursework.
 *
 * Falls back to the curated list in src/data/projects.ts whenever GitHub or the
 * AI is unavailable, so the sections are never empty.
 */

import { getGithubRepos } from "./github";
import { enrichRepos, type EnrichedRepo } from "./ai";
import { featuredProjects, topProjects, type Project } from "@/data/projects";

/** How many repos to enrich. Enough to rank well without over-calling the LLM. */
const CANDIDATE_POOL = 14;

/**
 * Repos kept out of the showcase (lowercased names). This site's own repo is
 * excluded so the portfolio doesn't list itself among the work it's presenting —
 * it still appears in the live "Latest from GitHub" feed. Add any repo you never
 * want featured.
 */
const EXCLUDED = new Set(["portfolio", "rana-haseeb"]);

/** Keep row copy to a single readable line. */
function trimTagline(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= 110) return clean;
  const cut = clean.slice(0, 110);
  return cut.slice(0, cut.lastIndexOf(" ")) + "…";
}

/** Composite score used to order the showcase. Higher is better. */
function scoreRepo(repo: EnrichedRepo): number {
  let score = 0;

  // The LLM's judgement of technical depth carries the most weight.
  score += repo.highlight * 10;

  // A live URL means it's actually deployed — the strongest structured signal.
  if (repo.homepage && /^https?:\/\//.test(repo.homepage)) score += 35;

  // Social proof.
  score += Math.min(repo.stargazers_count, 5) * 8;

  // A real description suggests a documented, finished project.
  const desc = repo.tagline?.length ?? 0;
  if (desc > 60) score += 10;
  else if (desc > 25) score += 6;

  // Topics indicate a curated, intentional repo.
  score += Math.min(repo.topics.length, 4) * 2;

  // Mild recency bias so active work surfaces.
  const days = (Date.now() - +new Date(repo.updated_at)) / 86_400_000;
  if (days < 30) score += 12;
  else if (days < 90) score += 8;
  else if (days < 240) score += 4;

  return score;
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

/**
 * Returns the top `limit` projects, AI-ranked, newest data.
 * `fallback` is used verbatim if the live pipeline yields nothing.
 */
async function getRanked(limit: number, fallback: Project[]): Promise<Project[]> {
  try {
    const repos = (await getGithubRepos())
      .filter((r) => !EXCLUDED.has(r.name.toLowerCase()))
      .slice(0, CANDIDATE_POOL);
    if (repos.length === 0) return reindex(fallback.slice(0, limit));

    const enriched = await enrichRepos(repos);
    const ranked = [...enriched].sort((a, b) => scoreRepo(b) - scoreRepo(a));

    const chosen = ranked.slice(0, limit);
    if (chosen.length === 0) return reindex(fallback.slice(0, limit));

    return chosen.map((repo, i) => toProject(repo, i, i === 0));
  } catch {
    return reindex(fallback.slice(0, limit));
  }
}

/** Home page — the 5 strongest projects. */
export function getFeaturedProjects(): Promise<Project[]> {
  return getRanked(5, [...featuredProjects]);
}

/** /work page — the 9 best builds. */
export function getTopProjects(): Promise<Project[]> {
  return getRanked(9, [...topProjects]);
}
