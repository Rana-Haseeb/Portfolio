/**
 * Live GitHub data.
 *
 * These run on the server with ISR (`next: { revalidate }`), so the portfolio
 * re-fetches your repos on a schedule and updates itself automatically — push a
 * new repo to GitHub and it shows up here within the revalidation window, no
 * code changes needed.
 *
 * Optionally set GITHUB_TOKEN in the environment to raise the API rate limit
 * (60/hr anonymous → 5000/hr authenticated). A read-only, no-scope token is fine.
 */

import { site } from "@/data/site";

const USERNAME = "Rana-Haseeb";
const REVALIDATE_SECONDS = 60 * 60; // 1 hour

export type GithubRepo = {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  topics: string[];
  fork: boolean;
  archived: boolean;
  updated_at: string;
};

export type GithubProfile = {
  public_repos: number;
  followers: number;
};

function authHeaders(): HeadersInit {
  const headers: HeadersInit = { Accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

/** Non-fork, non-archived repos that have a description, best-first. */
export async function getGithubRepos(): Promise<GithubRepo[]> {
  try {
    const res = await fetch(
      `https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=updated`,
      { headers: authHeaders(), next: { revalidate: REVALIDATE_SECONDS } }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as GithubRepo[];
    return data
      .filter((r) => !r.fork && !r.archived && r.description && r.name !== USERNAME)
      // Latest first — the feed shows what you've most recently worked on.
      .sort((a, b) => +new Date(b.updated_at) - +new Date(a.updated_at));
  } catch {
    return [];
  }
}

/** Live profile counters (repos, followers). Falls back to static site stats. */
export async function getGithubProfile(): Promise<GithubProfile | null> {
  try {
    const res = await fetch(`https://api.github.com/users/${USERNAME}`, {
      headers: authHeaders(),
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) return null;
    return (await res.json()) as GithubProfile;
  } catch {
    return null;
  }
}

/**
 * Counts live deployments — repos whose GitHub "Website" (homepage) field holds
 * a real URL. That's structured data, so no AI is needed: we count it directly.
 * Returns null on failure so the caller can fall back to a static value.
 */
export async function getLiveDeploymentCount(): Promise<number | null> {
  try {
    const res = await fetch(
      `https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=updated`,
      { headers: authHeaders(), next: { revalidate: REVALIDATE_SECONDS } }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as GithubRepo[];
    return data.filter(
      (r) => !r.fork && typeof r.homepage === "string" && /^https?:\/\//.test(r.homepage.trim())
    ).length;
  } catch {
    return null;
  }
}

export const githubUrl = site.socials.github;
