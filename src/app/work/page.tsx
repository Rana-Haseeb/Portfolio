import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProjectRow } from "@/components/sections/ProjectRow";
import { GithubFeed } from "@/components/sections/GithubFeed";
import { getTopProjects } from "@/lib/showcase";
import type { Project } from "@/data/projects";
import { site } from "@/data/site";
import { ArrowIcon } from "@/components/ui/Icons";

export const metadata: Metadata = {
  title: "Work — Projects & Case Studies",
  description: `Every project by ${site.name} — full-stack apps, AI tooling, real-time systems, and data pipelines. From ${site.socials.github}.`,
  alternates: { canonical: "/work" },
  openGraph: {
    title: `Work — ${site.name}`,
    description: `The full archive of projects built by ${site.name}.`,
    url: `${site.url}/work`,
  },
};

export default async function WorkPage() {
  // AI-ranked, live from GitHub (ISR). Falls back to the curated list if the
  // API or the LLM is unavailable.
  const topProjects = await getTopProjects();

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-shell px-5 pb-24 pt-32 md:px-10 md:pt-40">
        <Link
          href="/"
          className="mb-10 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted transition-colors hover:text-oxide"
        >
          <ArrowIcon className="h-3.5 w-3.5 rotate-180" />
          Back home
        </Link>

        <header className="mb-14 border-b border-line pb-8">
          <span className="section-index">Archive</span>
          <h1 className="mt-3 font-display text-5xl font-extrabold tracking-tightest text-ink sm:text-6xl md:text-7xl">
            Top projects
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
            My {topProjects.length} best builds — spanning full-stack web, AI
            &amp; ML, real-time systems, and data engineering. Everything ships
            to a live URL or a public repo. Fresh pushes appear in the live feed
            below.
          </p>
        </header>

        <div className="border-t border-line">
          {topProjects.map((project: Project, i: number) => (
            <ProjectRow key={project.id} project={project} i={i} />
          ))}
        </div>

        {/* Live, auto-updating feed from the GitHub API (ISR) */}
        <GithubFeed limit={6} />

        <div className="mt-14 flex flex-col items-start gap-4 border-t border-line pt-10 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-md text-sm text-muted">
            There&apos;s always something new in the works. Explore the full
            collection of my projects and experiments on GitHub.
          </p>
          <a
            href={site.socials.github}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-2 border border-line px-6 py-3.5 font-mono text-xs uppercase tracking-widest text-ink transition-colors hover:border-oxide hover:text-oxide"
          >
            Browse GitHub
            <ArrowIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
        </div>
      </main>
      <Footer />
    </>
  );
}
