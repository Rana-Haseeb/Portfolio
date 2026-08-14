/**
 * AI enrichment of GitHub repos via an OpenAI-compatible chat API.
 *
 * Raw GitHub data is messy — repo names like "Ai-Task-Management-System" and
 * terse descriptions. When a key is present, each repo is passed to an LLM that
 * returns a polished product-style title, a punchy tagline, a category, and a
 * tech stack — so new repos appear on the site already looking portfolio-ready,
 * with zero manual editing.
 *
 * Provider: Groq is primary (high free rate limits, very fast; default model
 * gpt-oss-120b, benchmarked best on this task). OpenRouter is an automatic
 * fallback if only its key is set.
 *
 * Design notes:
 *  - Results are cached per repo id + updated_at (via unstable_cache), so the
 *    LLM only runs when a repo actually changes — cheap and rate-limit friendly.
 *  - Everything degrades gracefully: no key, an API error, a timeout, or bad
 *    JSON all fall back to a tidy deterministic version of the raw data, so the
 *    build and page never depend on the AI succeeding.
 *
 * Configure in .env: GROQ_API_KEY (+ optional GROQ_MODEL). Or OPENROUTER_API_KEY
 * (+ optional OPENROUTER_MODEL) as a fallback.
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
  /** 1-10 portfolio-worthiness rating from the LLM (5 when unrated). */
  highlight: number;
  /** Original repo name, kept for stable keys/slugs. */
  name: string;
  topics: string[];
};

type Provider = {
  url: string;
  key: string;
  model: string;
  isGptOss: boolean;
  isOpenRouter: boolean;
};

/**
 * Resolve the LLM provider. Groq is primary — much higher free rate limits and
 * very fast, and gpt-oss-120b gave the cleanest results in benchmarking on this
 * exact task. OpenRouter is an automatic fallback if only its key is set.
 * Returns null when no key is configured, so the site degrades to the tidy
 * deterministic prettify fallback.
 */
function resolveProvider(): Provider | null {
  const groqKey = process.env.GROQ_API_KEY;
  if (groqKey) {
    const model = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
    return {
      url: "https://api.groq.com/openai/v1/chat/completions",
      key: groqKey,
      model,
      isGptOss: model.includes("gpt-oss"),
      isOpenRouter: false,
    };
  }
  const orKey = process.env.OPENROUTER_API_KEY;
  if (orKey) {
    const model = process.env.OPENROUTER_MODEL || "google/gemma-4-26b-a4b-it:free";
    return {
      url: "https://openrouter.ai/api/v1/chat/completions",
      key: orKey,
      model,
      isGptOss: model.includes("gpt-oss"),
      isOpenRouter: true,
    };
  }
  return null;
}

const SYSTEM_PROMPT = `You are a portfolio curator and copywriter. Given a GitHub repository, respond with ONLY a JSON object (no prose, no code fences) with exactly these keys:
- "title": a clean product-style name in Title Case, no dashes or underscores, max 4 words
- "tagline": a punchy one-line summary, max 9 words, no trailing period
- "category": 2-3 words describing the domain, e.g. "AI / Full-Stack", "Real-Time", "Data Engineering"
- "stack": an array of up to 4 key technologies as short strings
- "highlight": an integer 1-10 rating how impressive this project is on a software-engineering portfolio. Judge technical depth, completeness and real-world usefulness. A substantial full-stack or AI product scores 8-10; a solid applied project 5-7; a small script, tutorial follow-along, coursework or config repo scores 1-4.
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
  /** 1-10 rating of how portfolio-worthy the project is (drives ranking). */
  highlight: number | null;
};

async function callLLM(
  repo: GithubRepo,
  provider: Provider
): Promise<AiFields | null> {
  try {
    const body: Record<string, unknown> = {
      model: provider.model,
      temperature: 0.5,
      max_tokens: 700,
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
    };
    // gpt-oss reasoning models: keep reasoning short so it's fast and doesn't
    // eat the token budget before the JSON answer. (Note: we intentionally do
    // NOT use Groq's strict json_object mode — gpt-oss trips its validator; the
    // tolerant extractJson below is more reliable.)
    if (provider.isGptOss) body.reasoning_effort = "low";

    const headers: Record<string, string> = {
      Authorization: `Bearer ${provider.key}`,
      "Content-Type": "application/json",
    };
    if (provider.isOpenRouter) {
      headers["HTTP-Referer"] =
        process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
      headers["X-Title"] = "Rana Haseeb Portfolio";
    }

    const res = await fetch(provider.url, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      // Never let a slow model hang the render.
      signal: AbortSignal.timeout(15000),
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
      highlight:
        typeof parsed.highlight === "number" && Number.isFinite(parsed.highlight)
          ? Math.min(10, Math.max(1, Math.round(parsed.highlight)))
          : null,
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
    highlight: 5,
    name: repo.name,
    topics: repo.topics || [],
  };

  const provider = resolveProvider();
  if (!provider) return fallback;

  // Cache keyed by repo id + updated_at (+ model), so the LLM only runs when the
  // repo changes. Regenerates automatically after a push (updated_at changes the
  // key) or a model switch. Throwing on a miss keeps transient failures (e.g.
  // rate limits) OUT of the cache, so they're retried on the next revalidation.
  const getCached = unstable_cache(
    async () => {
      const result = await callLLM(repo, provider);
      if (!result) throw new Error("enrich-miss");
      return result;
    },
    ["repo-enrich", String(repo.id), repo.updated_at, provider.model],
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
    highlight: ai.highlight ?? fallback.highlight,
    aiEnhanced: true,
  };
}

/**
 * Enrich many repos with bounded concurrency.
 *
 * Firing every request at once trips provider burst limits and silently drops
 * some repos back to the raw fallback, so we run a small number of workers
 * instead — reliable, and still fast because results are cached per repo.
 */
export async function enrichRepos(
  repos: GithubRepo[],
  concurrency = 4
): Promise<EnrichedRepo[]> {
  const results: EnrichedRepo[] = new Array(repos.length);
  let cursor = 0;

  async function worker() {
    while (cursor < repos.length) {
      const i = cursor++;
      results[i] = await enrichRepo(repos[i]);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, repos.length) }, worker)
  );
  return results;
}
