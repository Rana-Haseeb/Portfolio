/**
 * AI enrichment of GitHub repos via OpenRouter (OpenAI-compatible API).
 *
 * Raw GitHub data is messy — repo names like "Ai-Task-Management-System" and
 * terse descriptions. When an OPENROUTER_API_KEY is present, each repo is passed
 * to an LLM that returns a polished product-style title, a punchy tagline, a
 * category, and a tech stack — so new repos appear on the site already looking
 * portfolio-ready, with zero manual editing.
 *
 * Design notes:
 *  - Results are cached per repo id + updated_at (via unstable_cache), so the
 *    LLM only runs when a repo actually changes — cheap, and free-tier friendly.
 *  - Everything degrades gracefully: no key, an API error, a timeout, or bad
 *    JSON all fall back to a tidy deterministic version of the raw data, so the
 *    build and page never depend on the AI succeeding.
 *
 * Configure in .env: OPENROUTER_API_KEY (required to enable) and optionally
 * OPENROUTER_MODEL (defaults to a free model).
 */

import { unstable_cache } from "next/cache";
import type { GithubRepo } from "./github";

export type EnrichedRepo = {
  id: number;
  title: string;
  tagline: string;
  category: string;
  stack: string[];
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  updated_at: string;
  aiEnhanced: boolean;
};

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
// Default model chosen by benchmarking free OpenRouter models on this exact
// task: gemma-4-26b returned clean JSON reliably and fast, while larger free
// models were rate-limited or leaked reasoning prose. Override via env if needed.
const MODEL =
  process.env.OPENROUTER_MODEL || "google/gemma-4-26b-a4b-it:free";

const SYSTEM_PROMPT = `You are a portfolio copywriter. Given a GitHub repository, respond with ONLY a JSON object (no prose, no code fences) with exactly these keys:
- "title": a clean product-style name in Title Case, no dashes or underscores, max 4 words
- "tagline": a punchy one-line summary, max 9 words, no trailing period
- "category": 2-3 words describing the domain, e.g. "AI / Full-Stack", "Real-Time", "Data Engineering"
- "stack": an array of up to 4 key technologies as short strings
Stay truthful to the repository. Never invent features.`;

/** "Ai-Task-Management-System" -> "AI Task Management System" */
function prettify(name: string): string {
  return name
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\bAi\b/g, "AI")
    .replace(/\bApi\b/g, "API")
    .replace(/\bMl\b/g, "ML")
    .trim();
}

/** Pull the first JSON object out of a model response, tolerating fences/prose. */
function extractJson(text: string): Record<string, unknown> | null {
  try {
    const cleaned = text.replace(/```(?:json)?/gi, "");
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start === -1 || end === -1 || end <= start) return null;
    return JSON.parse(cleaned.slice(start, end + 1));
  } catch {
    return null;
  }
}

type AiFields = {
  title: string | null;
  tagline: string | null;
  category: string | null;
  stack: string[];
};

async function callOpenRouter(repo: GithubRepo): Promise<AiFields | null> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return null;

  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        // OpenRouter attribution headers (optional but recommended).
        "HTTP-Referer":
          process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
        "X-Title": "Rana Haseeb Portfolio",
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.5,
        max_tokens: 220,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: `Repo name: ${repo.name}\nDescription: ${
              repo.description ?? "(none)"
            }\nMain language: ${repo.language ?? "unknown"}\nTopics: ${
              (repo.topics || []).join(", ") || "(none)"
            }`,
          },
        ],
      }),
      // Never let a slow free model hang the render.
      signal: AbortSignal.timeout(12000),
    });

    if (!res.ok) return null;
    const data = await res.json();
    const content: string | undefined = data?.choices?.[0]?.message?.content;
    if (!content) return null;

    const parsed = extractJson(content);
    if (!parsed) return null;

    return {
      title: typeof parsed.title === "string" ? parsed.title.slice(0, 42) : null,
      tagline:
        typeof parsed.tagline === "string" ? parsed.tagline.slice(0, 90) : null,
      category:
        typeof parsed.category === "string"
          ? parsed.category.slice(0, 30)
          : null,
      stack: Array.isArray(parsed.stack)
        ? parsed.stack.filter((s): s is string => typeof s === "string").slice(0, 4)
        : [],
    };
  } catch {
    return null;
  }
}

export async function enrichRepo(repo: GithubRepo): Promise<EnrichedRepo> {
  const fallback: EnrichedRepo = {
    id: repo.id,
    title: prettify(repo.name),
    tagline: repo.description || "",
    category: repo.language || "Project",
    stack: repo.language ? [repo.language] : [],
    html_url: repo.html_url,
    homepage: repo.homepage,
    language: repo.language,
    stargazers_count: repo.stargazers_count,
    updated_at: repo.updated_at,
    aiEnhanced: false,
  };

  if (!process.env.OPENROUTER_API_KEY) return fallback;

  // Cache keyed by repo id + updated_at, so the LLM only runs when the repo
  // changes. Regenerates automatically after a push (updated_at changes the key).
  // Throwing on a miss keeps transient failures (e.g. rate limits) OUT of the
  // cache, so they're retried on the next revalidation instead of stuck for a week.
  const getCached = unstable_cache(
    async () => {
      const result = await callOpenRouter(repo);
      if (!result) throw new Error("enrich-miss");
      return result;
    },
    ["repo-enrich", String(repo.id), repo.updated_at, MODEL],
    { revalidate: 60 * 60 * 24 * 7 }
  );

  let ai: AiFields | null = null;
  try {
    ai = await getCached();
  } catch {
    ai = null;
  }
  if (!ai) return fallback;

  return {
    ...fallback,
    title: ai.title || fallback.title,
    tagline: ai.tagline || fallback.tagline,
    category: ai.category || fallback.category,
    stack: ai.stack.length ? ai.stack : fallback.stack,
    aiEnhanced: true,
  };
}

export async function enrichRepos(repos: GithubRepo[]): Promise<EnrichedRepo[]> {
  return Promise.all(repos.map(enrichRepo));
}
