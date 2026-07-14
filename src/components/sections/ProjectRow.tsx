"use client";

import { motion } from "framer-motion";
import type { Project } from "@/data/projects";
import { ArrowUpRightIcon, GitHubIcon } from "@/components/ui/Icons";

/**
 * A single editorial project row: index · title · category, with the stack and
 * links revealing on hover. The crimson bar wipes in from the left on hover.
 */
export function ProjectRow({ project, i }: { project: Project; i: number }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay: (i % 6) * 0.05 }}
      className="group relative border-b border-line"
    >
      {/* Hover wipe */}
      <span className="pointer-events-none absolute inset-0 origin-left scale-x-0 bg-surface transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:scale-x-100" />

      <div className="relative grid grid-cols-1 items-start gap-4 px-1 py-7 md:grid-cols-[auto_1fr_auto] md:items-center md:gap-8 md:py-8">
        {/* Index */}
        <div className="flex items-center gap-4">
          <span className="section-index">{project.index}</span>
          <span className="h-1.5 w-1.5 rounded-full bg-line transition-colors duration-300 group-hover:bg-oxide md:hidden" />
        </div>

        {/* Title + tagline */}
        <div className="min-w-0">
          <h3 className="flex flex-wrap items-baseline gap-x-3 font-display text-2xl font-bold text-ink sm:text-3xl md:text-4xl">
            <span className="transition-transform duration-500 md:group-hover:translate-x-2">
              {project.title}
            </span>
            {project.accent ? (
              <span className="rounded-full bg-oxide px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-white">
                Featured
              </span>
            ) : null}
          </h3>
          <p className="mt-1.5 text-sm text-muted transition-transform duration-500 md:group-hover:translate-x-2">
            {project.tagline}
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {project.stack.map((s) => (
              <li
                key={s}
                className="border border-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-faint"
              >
                {s}
              </li>
            ))}
          </ul>
        </div>

        {/* Meta + links */}
        <div className="flex items-center justify-between gap-6 md:flex-col md:items-end md:justify-center">
          <div className="text-left md:text-right">
            <p className="font-mono text-[10px] uppercase tracking-widest text-oxide">
              {project.category}
            </p>
            <p className="mt-1 font-mono text-xs text-faint">{project.year}</p>
          </div>
          <div className="flex items-center gap-2">
            {project.live ? (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} live site`}
                data-cursor="live"
                className="flex h-10 w-10 items-center justify-center border border-line text-ink transition-colors hover:border-oxide hover:bg-oxide hover:text-white"
              >
                <ArrowUpRightIcon className="h-4 w-4" />
              </a>
            ) : null}
            <a
              href={project.repo}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.title} source code`}
              data-cursor="code"
              className="flex h-10 w-10 items-center justify-center border border-line text-ink transition-colors hover:border-oxide hover:text-oxide"
            >
              <GitHubIcon className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
