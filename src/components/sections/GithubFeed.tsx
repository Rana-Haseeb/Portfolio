import { getGithubRepos } from "@/lib/github";
import { enrichRepos } from "@/lib/ai";
import { GitHubIcon, ArrowUpRightIcon } from "@/components/ui/Icons";

/**
 * Live "Latest from GitHub" grid. Server component — fetches with ISR so it
 * auto-updates when new repos are pushed, then (optionally) runs each repo
 * through an LLM via OpenRouter to produce a polished title/tagline/category.
 * Renders nothing if the API is unreachable, so it can never break the page.
 */
export async function GithubFeed({ limit = 6 }: { limit?: number }) {
  const repos = (await getGithubRepos()).slice(0, limit);
  if (repos.length === 0) return null;

  const enriched = await enrichRepos(repos);
  const anyAI = enriched.some((r) => r.aiEnhanced);

  return (
    <section className="mt-20 border-t border-line pt-12">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="section-index">Live · Auto-synced</span>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tightest text-ink sm:text-4xl">
            Latest from GitHub
          </h2>
        </div>
        <p className="max-w-xs font-mono text-[11px] leading-relaxed text-muted">
          A live look at my most recent repositories, synced automatically from
          GitHub{anyAI ? " and summarised with AI" : ""}.
        </p>
      </div>

      <div className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {enriched.map((repo) => (
          <a
            key={repo.id}
            href={repo.homepage || repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="open"
            className="group flex h-full flex-col justify-between gap-6 bg-paper p-6 transition-colors hover:bg-surface"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-widest text-oxide">
                  {repo.category}
                </span>
                <ArrowUpRightIcon className="h-4 w-4 text-faint transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-oxide" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-ink transition-colors group-hover:text-oxide">
                {repo.title}
              </h3>
              {repo.tagline ? (
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
                  {repo.tagline}
                </p>
              ) : null}
              {repo.stack.length ? (
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {repo.stack.map((s) => (
                    <li
                      key={s}
                      className="border border-line px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-faint"
                    >
                      {s}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <div className="flex items-center gap-4 font-mono text-[10px] uppercase tracking-widest text-faint">
              <GitHubIcon className="h-3.5 w-3.5" />
              {repo.language ? <span>{repo.language}</span> : null}
              {repo.stargazers_count > 0 ? (
                <span>★ {repo.stargazers_count}</span>
              ) : null}
              <span className="ml-auto">
                {new Date(repo.updated_at).toLocaleDateString("en-GB", {
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
          </a>
        ))}
      </div>

      {anyAI ? (
        <p className="mt-4 font-mono text-[10px] uppercase tracking-widest text-faint">
          ✦ Titles &amp; summaries auto-generated with AI
        </p>
      ) : null}
    </section>
  );
}
