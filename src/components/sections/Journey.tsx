"use client";

import { timeline } from "@/data/experience";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export function Journey() {
  return (
    <section
      id="journey"
      className="mx-auto max-w-shell px-5 py-24 md:px-10 md:py-32"
    >
      <SectionHeading
        index="05 / Timeline"
        title="How I got here"
        note="From first lines of code to shipping real products — the throughline is curiosity."
      />

      <ol className="relative border-l border-line pl-6 md:pl-10">
        {timeline.map((entry, i) => (
          <Reveal as="li" key={entry.period} delay={i * 0.05} className="relative pb-12 last:pb-0">
            {/* Node */}
            <span
              className={`absolute -left-[calc(1.5rem+5px)] top-1.5 flex h-2.5 w-2.5 items-center justify-center rounded-full md:-left-[calc(2.5rem+5px)] ${
                entry.active ? "bg-oxide" : "bg-line"
              }`}
            >
              {entry.active ? (
                <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-oxide" />
              ) : null}
            </span>

            <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:gap-6">
              <span className="font-mono text-xs uppercase tracking-widest text-oxide md:w-16 md:shrink-0">
                {entry.period}
              </span>
              <div>
                <h3 className="font-display text-xl font-bold text-ink sm:text-2xl">
                  {entry.role}
                </h3>
                <p className="mt-0.5 font-mono text-xs uppercase tracking-widest text-faint">
                  {entry.org}
                </p>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
                  {entry.description}
                </p>
              </div>
            </div>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
