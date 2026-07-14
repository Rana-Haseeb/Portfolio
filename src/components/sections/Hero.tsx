"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { site } from "@/data/site";
import { RotatingRoles } from "@/components/ui/RotatingRoles";
import { Portrait } from "@/components/ui/Portrait";
import { Magnetic } from "@/components/ui/Magnetic";
import { ArrowIcon, ArrowUpRightIcon } from "@/components/ui/Icons";

type Stat = { value: string; label: string };
type Latest = { name: string; url: string } | null;

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
};
const item = {
  hidden: { opacity: 0, y: 26 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] },
  },
};

const words = ["Engineer.", "Builder.", "Shipper."];

export function Hero({
  stats = site.stats as unknown as Stat[],
  latest = null,
}: {
  stats?: Stat[];
  latest?: Latest;
}) {
  return (
    <section
      id="home"
      className="relative mx-auto flex min-h-[100svh] max-w-shell flex-col justify-center px-5 pb-16 pt-28 md:px-10 md:pt-32"
    >
      {/* Decorative oversized backdrop word — kept very subtle so it reads as
          background texture, never a visible strip. (Tailwind's `/opacity`
          modifier doesn't work on CSS-variable colors, so we set color + opacity
          explicitly.) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 top-20 hidden select-none font-display text-[20vw] font-extrabold leading-none tracking-tightest text-line opacity-30 lg:block"
      >
        RH
      </span>

      <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Left: headline */}
        <motion.div variants={container} initial="hidden" animate="show">
          <motion.div
            variants={item}
            className="mb-6 inline-flex items-center gap-2.5 border border-line px-3 py-1.5"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-oxide" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-oxide" />
            </span>
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
              {site.availability}
            </span>
          </motion.div>

          <motion.p
            variants={item}
            className="mb-3 font-mono text-sm text-muted"
          >
            Hello, I&apos;m {site.name}
          </motion.p>

          <h1 className="display-hero text-[19vw] leading-[0.82] text-ink sm:text-[15vw] lg:text-[8.5rem]">
            {words.map((w, i) => (
              <motion.span
                key={w}
                variants={item}
                className={`block ${i === words.length - 1 ? "text-oxide" : ""}`}
              >
                {w}
              </motion.span>
            ))}
          </h1>

          <motion.div variants={item} className="mt-6 max-w-lg">
            <p className="text-lg font-semibold text-ink">
              A <RotatingRoles />
            </p>
            <p className="mt-1.5 text-lg leading-relaxed text-muted">
              {site.tagline}
            </p>
          </motion.div>

          {/* Currently building — reads the latest repo from GitHub (live) */}
          {latest ? (
            <motion.a
              variants={item}
              href={latest.url}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="open"
              className="group mt-6 inline-flex items-center gap-2.5 border border-line px-3 py-1.5 font-mono text-[11px] text-muted transition-colors hover:border-oxide"
            >
              <span className="text-oxide">▹</span>
              <span className="uppercase tracking-widest">
                Currently building
              </span>
              <span className="max-w-[16rem] truncate text-ink transition-colors group-hover:text-oxide">
                {latest.name}
              </span>
              <ArrowUpRightIcon className="h-3 w-3 opacity-60 transition-opacity group-hover:opacity-100" />
            </motion.a>
          ) : null}

          <motion.div
            variants={item}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <Magnetic>
              <Link
                href="#work"
                data-cursor="explore"
                className="group flex items-center gap-2 bg-oxide px-6 py-3.5 font-mono text-xs uppercase tracking-widest text-white transition-colors hover:bg-ink"
              >
                View my work
                <ArrowIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Magnetic>
            <a
              href={site.resume}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="open"
              className="group flex items-center gap-2 border border-line px-6 py-3.5 font-mono text-xs uppercase tracking-widest text-ink transition-colors hover:border-oxide hover:text-oxide"
            >
              Résumé
              <ArrowUpRightIcon className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </motion.div>
        </motion.div>

        {/* Right: portrait */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.4, ease: [0.21, 0.47, 0.32, 0.98] }}
          className="relative mx-auto w-full max-w-sm lg:max-w-none"
        >
          <Portrait
            alt={`Portrait of ${site.name}`}
            className="aspect-[4/5] w-full"
          />
        </motion.div>
      </div>

      {/* Stats strip */}
      <motion.dl
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.7 }}
        className="mt-14 grid grid-cols-2 gap-px overflow-hidden border border-line bg-line sm:grid-cols-4"
      >
        {stats.map((s) => (
          <div key={s.label} className="bg-paper p-5">
            <dt className="font-display text-3xl font-extrabold text-ink sm:text-4xl">
              {s.value}
            </dt>
            <dd className="mt-1 font-mono text-[10px] uppercase tracking-widest text-muted">
              {s.label}
            </dd>
          </div>
        ))}
      </motion.dl>

      {/* Scroll cue */}
      <div className="mt-12 flex items-center gap-3 font-mono text-[10px] uppercase tracking-widest text-faint">
        <span className="h-px w-10 bg-line" />
        Scroll to explore
      </div>
    </section>
  );
}
