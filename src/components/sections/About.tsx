"use client";

import { site } from "@/data/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { techMarquee } from "@/data/skills";

export function About() {
  return (
    <section
      id="about"
      className="mx-auto max-w-shell px-5 py-24 md:px-10 md:py-32"
    >
      <SectionHeading
        index="01 / About"
        title="Code is the craft."
        note="Self-taught, project-driven, and relentlessly curious about how good software is built."
      />

      <div className="grid gap-12 md:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Reveal>
            <p className="font-display text-2xl font-semibold leading-snug text-ink sm:text-3xl">
              I&apos;m {site.name} — a software engineer who turns sharp ideas
              into <span className="text-oxide">fast, shipped products</span>.
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <p className="text-base leading-relaxed text-muted">
              My home turf is the full stack: I build with the MERN stack and
              Next.js on the web, reach for Python when there&apos;s data or AI
              to wrangle, and keep C++ and DSA close for when a problem needs
              real algorithmic muscle. From real-time messaging and e-commerce
              to AI agents and data pipelines, I&apos;ve shipped 15+ real-world
              projects — and I learn fastest by building the next one.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="text-base leading-relaxed text-muted">
              I care about the details most people scroll past: the loading
              state, the empty state, the millisecond that makes an interface
              feel alive. If it ships, it should feel intentional.
            </p>
          </Reveal>
        </div>

        {/* Quick facts */}
        <Reveal delay={0.1}>
          <dl className="space-y-0 border-t border-line">
            {[
              ["Based in", site.location],
              ["Focus", "Full-Stack · AI / ML"],
              ["Stack", "MERN · Next.js · Python"],
              ["Also fluent in", "C++ · DSA"],
              ["Status", "Open to work"],
            ].map(([k, v]) => (
              <div
                key={k}
                className="flex items-center justify-between border-b border-line py-4"
              >
                <dt className="font-mono text-xs uppercase tracking-widest text-faint">
                  {k}
                </dt>
                <dd className="text-right text-sm font-medium text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>

      {/* Tech marquee ribbon */}
      <Reveal delay={0.05}>
        <div className="marquee-mask mt-16 select-none border-y border-line py-5">
          <div className="flex w-max animate-marquee items-center">
            {[0, 1].map((n) => (
              <div key={n} className="flex items-center" aria-hidden={n === 1}>
                {techMarquee.map((t) => (
                  <span
                    key={t + n}
                    className="flex items-center gap-6 whitespace-nowrap px-6 font-mono text-sm uppercase tracking-widest text-muted"
                  >
                    {t}
                    <span className="text-oxide">✦</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
