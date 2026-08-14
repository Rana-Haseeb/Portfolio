"use client";

import Link from "next/link";
import type { Project } from "@/data/projects";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProjectRow } from "./ProjectRow";
import { Magnetic } from "@/components/ui/Magnetic";
import { ArrowIcon } from "@/components/ui/Icons";

/** `projects` is supplied by the server page (AI-ranked, live from GitHub). */
export function Work({ projects }: { projects: Project[] }) {
  return (
    <section
      id="work"
      className="mx-auto max-w-shell px-5 py-24 md:px-10 md:py-32"
    >
      <SectionHeading
        index="03 / Selected Work"
        title="Things I've built"
        note="A selection of shipped products — from real-time apps to AI tooling. Hover a row, then open it live."
      />

      <div className="border-t border-line">
        {projects.map((project, i) => (
          <ProjectRow key={project.id} project={project} i={i} />
        ))}
      </div>

      <div className="mt-12 flex justify-center">
        <Magnetic>
          <Link
            href="/work"
            data-cursor="all"
            className="group flex items-center gap-2 border border-line px-6 py-3.5 font-mono text-xs uppercase tracking-widest text-ink transition-colors hover:border-oxide hover:text-oxide"
          >
            See all projects
            <ArrowIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Magnetic>
      </div>
    </section>
  );
}
