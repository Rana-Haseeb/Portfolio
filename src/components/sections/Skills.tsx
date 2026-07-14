"use client";

import { skillGroups } from "@/data/skills";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Magnifier } from "@/components/ui/Magnifier";
import { Reveal } from "@/components/ui/Reveal";

export function Skills() {
  return (
    <section
      id="skills"
      className="mx-auto max-w-shell px-5 py-24 md:px-10 md:py-32"
    >
      <SectionHeading
        index="04 / Toolbox"
        title="The stack I ship with"
        note="Move your cursor across the grid — the magnifier zooms in, just like inspecting a real toolbox. 🔍"
      />

      <Reveal>
        <Magnifier zoom={1.75} size={148}>
          <div className="grid grid-cols-1 gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {skillGroups.map((group) => (
              <div key={group.title} className="bg-paper p-6 md:p-7">
                <div className="mb-4 flex items-center gap-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-oxide" />
                  <h3 className="font-mono text-xs uppercase tracking-widest text-muted">
                    {group.title}
                  </h3>
                </div>
                <ul className="flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="border border-line bg-surface px-3 py-1.5 font-display text-sm font-semibold text-ink"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Magnifier>
      </Reveal>

      <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-widest text-faint sm:hidden">
        Tip: the magnifier lens is a desktop treat 🔍
      </p>
    </section>
  );
}
