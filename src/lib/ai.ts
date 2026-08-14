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

const SYSTEM_PROMPT = `You are a portfolio curator and copywriter for a software engineer. Given a GitHub repository, respond with ONLY a JSON object (no prose, no code fences) with exactly these keys:

- "title": the project's product name in Title Case. Keep a real product name if the description states one (e.g. "TaskFlow", "Plume", "Inkwell"). No dashes or underscores. Max 4 words.
- "tagline": ONE specific sentence of 7-13 words describing what the project actually DOES. Name the concrete capability or the standout technique. No trailing period.
    GOOD: "Six AI agents research, debate, and cite verifiable sources"
    GOOD: "Real-time Kanban board with AI-generated task breakdowns"
    BAD (too vague): "AI powered blogging", "Track income expenses", "NYC traffic insights"
- "category": 2-3 words for the domain, e.g. "AI / Full-Stack", "Real-Time", "Data Engineering"
- "stack": an array of up to 4 key technologies as short strings
- "highlight": an integer 1-10 for how impressive this is on an engineering portfolio. Weigh technical depth, system complexity, and real-world usefulness — NOT how recent it is.
    9-10: multi-service or agentic AI systems, real-time infrastructure, end-to-end data pipelines
    7-8: complete full-stack products (auth, database, deployment)
    5-6: solid single-purpose apps and dashboards
    1-4: scripts, static pages, coursework, placeholders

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

/** Trim to a max length without slicing a word in half. */
function trimWords(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return (space > max * 0.5 ? cut.slice(0, space) : cut).replace(/[\s/·,-]+$/, "");
}

/** Fix casing the models get wrong, e.g. "Ai Data Cleaner" -> "AI Data Cleaner". */
function fixAcronyms(text: string): string {
  return text
    .replace(/\bAi\b/g, "AI")
    .replace(/\bMl\b/g, "ML")
    .replace(/\bApi\b/g, "API")
    .replace(/\bUi\b/g, "UI")
    .replace(/\bUx\b/g, "UX")
    .replace(/\bNyc\b/g, "NYC")
    .replace(/\bCsv\b/g, "CSV")
    .replace(/\bLlm\b/gi, "LLM");
}

/** Pull a JSON array out of a model response, tolerating fences/prose. */
function extractJsonArray(text: string): unknown[] | null {
  try {
    const cleaned = text.replace(/```(?:json)?/gi, "");
    const start = cleaned.indexOf("[");
    const end = cleaned.lastIndexOf("]");
    if (start === -1 || end === -1 || end <= start) return null;
    const parsed = JSON.parse(cleaned.slice(start, end + 1));
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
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

/** Bump when the prompt or output formatting changes, to invalidate old cache. */
const CACHE_VERSION = "v3";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Model chain, tried in order. Quality matters more than speed here: mixing in a
 * much weaker model produces thinner copy AND different highlight ratings, which
 * makes the ranking jump around between builds. So we retry the primary
 * patiently first and only step down to comparable models.
 */
function modelChain(provider: Provider): string[] {
  if (provider.isOpenRouter) return [provider.model];
  return [provider.model, "openai/gpt-oss-20b", "llama-3.3-70b-versatile"].filter(
    (m, i, a) => a.indexOf(m) === i
  );
}

/** Describe one repo for the model. */
function repoBlock(repo: GithubRepo, n: number): string {
  return `${n}. name: ${repo.name}
   description: ${repo.description ?? "(none)"}
   language: ${repo.language ?? "unknown"}
   topics: ${(repo.topics || []).join(", ") || "(none)"}
   deployed: ${repo.homepage ? "yes" : "no"}`;
}

/**
 * Enrich a BATCH of repos in a single request.
 *
 * This is the key to staying inside the provider's tokens-per-minute budget:
 * sending the ~400-token system prompt once per repo blew the whole allowance
 * after ~10 repos (measured), which silently dropped the rest back to raw
 * GitHub text. Batching sends it once per group instead — a few thousand tokens
 * total rather than ten thousand — so every repo actually gets enriched.
 */
async function callOnce(
  repos: GithubRepo[],
  provider: Provider,
  model: string
): Promise<{ fields: (AiFields | null)[] | null; retryAfterMs: number | null }> {
  try {
    const body: Record<string, unknown> = {
      model,
      // Deterministic: the same repo must always get the same rating, otherwise
      // the showcase reshuffles on every rebuild.
      temperature: 0,
      max_tokens: 260 * repos.length + 240,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Here are ${repos.length} repositories. Return ONLY a JSON array of exactly ${repos.length} objects, in the SAME ORDER, one per repository.\n\n${repos
            .map((r, i) => repoBlock(r, i + 1))
            .join("\n\n")}`,
        },
      ],
    };
    // gpt-oss reasoning models: keep reasoning short so it's fast and doesn't
    // eat the token budget before the JSON answer. (Note: we intentionally do
    // NOT use Groq's strict json_object mode — gpt-oss trips its validator; the
    // tolerant extractJson below is more reliable.)
    if (model.includes("gpt-oss")) body.reasoning_effort = "low";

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

    if (!res.ok) {
      // 429 = rate limited (Groq free tier is 8k tokens/min). Surface how long
      // to wait so the caller can back off instead of dropping the repo.
      if (res.status === 429 || res.status >= 500) {
        const hdr = Number(res.headers.get("retry-after"));
        const wait = Number.isFinite(hdr) && hdr > 0 ? hdr * 1000 : 2500;
        return { fields: null, retryAfterMs: Math.min(wait, 8000) };
      }
      return { fields: null, retryAfterMs: null };
    }

    const data = await res.json();
    const content: string | undefined = data?.choices?.[0]?.message?.content;
    if (!content) return { fields: null, retryAfterMs: null };

    const arr = extractJsonArray(content);
    if (!arr) return { fields: null, retryAfterMs: null };

    // Map positionally; a short/ragged array just leaves those repos unenriched.
    const fields = repos.map((_, i) => {
      const parsed = arr[i];
      if (!parsed || typeof parsed !== "object") return null;
      const p = parsed as Record<string, unknown>;
      return {
        title:
          typeof p.title === "string"
            ? fixAcronyms(trimWords(p.title, 42))
            : null,
        tagline:
          typeof p.tagline === "string"
            ? fixAcronyms(trimWords(p.tagline, 120))
            : null,
        category:
          typeof p.category === "string"
            ? fixAcronyms(trimWords(p.category, 28))
            : null,
        stack: Array.isArray(p.stack)
          ? p.stack.filter((s): s is string => typeof s === "string").slice(0, 4)
          : [],
        highlight:
          typeof p.highlight === "number" && Number.isFinite(p.highlight)
            ? Math.min(10, Math.max(1, Math.round(p.highlight)))
            : null,
      } satisfies AiFields;
    });

    return { fields, retryAfterMs: null };
  } catch {
    return { fields: null, retryAfterMs: null };
  }
}

/**
 * Call the LLM with backoff, walking the model chain when a model is rate
 * limited. This is what keeps a cold build from silently dropping repos back to
 * their raw GitHub text.
 */
async function callLLM(
  repos: GithubRepo[],
  provider: Provider
): Promise<(AiFields | null)[] | null> {
  const chain = modelChain(provider);
  for (let m = 0; m < chain.length; m++) {
    // Be patient with the primary model — waiting out a rate limit gives better
    // copy than immediately dropping to a weaker model.
    const attempts = m === 0 ? 3 : 2;
    for (let attempt = 0; attempt < attempts; attempt++) {
      const { fields, retryAfterMs } = await callOnce(repos, provider, chain[m]);
      if (fields) return fields;
      if (retryAfterMs == null) break; // hard failure — try the next model
      await sleep(retryAfterMs);
    }
  }
  return null;
}

/** The un-enriched view of a repo, used whenever the LLM can't be reached. */
function buildFallback(repo: GithubRepo): EnrichedRepo {
  return {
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
}

/** Merge AI output over the raw fallback. */
function merge(fallback: EnrichedRepo, ai: AiFields | null): EnrichedRepo {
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

/** How many repos to describe per request. Keeps each call well inside the TPM budget. */
const BATCH_SIZE = 7;

/**
 * Enrich many repos, batching them into a few requests.
 *
 * Results are cached per batch (keyed by the repos' ids + updated_at), so the
 * LLM only runs when something actually changes. A batch that fails falls back
 * to raw GitHub data and is retried on the next revalidation.
 */
export async function enrichRepos(
  repos: GithubRepo[]
): Promise<EnrichedRepo[]> {
  const fallbacks = repos.map(buildFallback);
  const provider = resolveProvider();
  if (!provider) return fallbacks;

  const batches: GithubRepo[][] = [];
  for (let i = 0; i < repos.length; i += BATCH_SIZE) {
    batches.push(repos.slice(i, i + BATCH_SIZE));
  }

  const enrichedBatches = await Promise.all(
    batches.map(async (batch) => {
      const signature = batch.map((r) => `${r.id}@${r.updated_at}`).join("|");
      const getCached = unstable_cache(
        async () => {
          const result = await callLLM(batch, provider);
          if (!result) throw new Error("enrich-miss");
          return result;
        },
        // Bump CACHE_VERSION whenever the prompt or output formatting changes,
        // so previously cached results are regenerated instead of served stale.
        ["repo-enrich-batch", CACHE_VERSION, provider.model, signature],
        { revalidate: 60 * 60 * 24 * 7 }
      );
      try {
        return await getCached();
      } catch {
        return null;
      }
    })
  );

  return repos.map((_, i) => {
    const batchIndex = Math.floor(i / BATCH_SIZE);
    const withinBatch = i % BATCH_SIZE;
    const ai = enrichedBatches[batchIndex]?.[withinBatch] ?? null;
    return merge(fallbacks[i], ai);
  });
}
