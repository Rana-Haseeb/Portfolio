"use client";

import Link from "next/link";
import { site } from "@/data/site";
import { GitHubIcon, LinkedInIcon, MailIcon, ArrowIcon } from "@/components/ui/Icons";
import { Magnetic } from "@/components/ui/Magnetic";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-line bg-paper">
      {/* Oversized name band */}
      <div className="marquee-mask select-none border-b border-line py-6">
        <div className="flex w-max animate-marquee">
          {[0, 1].map((n) => (
            <span
              key={n}
              className="whitespace-nowrap px-6 font-display text-6xl font-extrabold tracking-tightest text-transparent sm:text-8xl"
              style={{ WebkitTextStroke: "1px var(--color-line)" }}
              aria-hidden={n === 1}
            >
              {site.name} · {site.name} ·{" "}
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto grid max-w-shell gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr] md:px-10">
        <div>
          <p className="eyebrow">Let&apos;s build</p>
          <a
            href={site.socials.email}
            className="link-underline mt-3 inline-block font-display text-2xl font-bold text-ink sm:text-3xl"
            data-cursor="email"
          >
            {site.email}
          </a>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            {site.availability}. Currently based in {site.location}, available
            worldwide.
          </p>
        </div>

        <div>
          <p className="eyebrow mb-4">Sitemap</p>
          <ul className="space-y-2 text-sm">
            {["Home", "About", "Work", "Skills", "Journey", "Contact"].map(
              (l) => (
                <li key={l}>
                  <Link
                    href={`#${l.toLowerCase()}`}
                    className="text-muted transition-colors hover:text-oxide"
                  >
                    {l}
                  </Link>
                </li>
              )
            )}
          </ul>
        </div>

        <div>
          <p className="eyebrow mb-4">Elsewhere</p>
          <div className="flex gap-3">
            {[
              { icon: GitHubIcon, href: site.socials.github, label: "GitHub" },
              { icon: LinkedInIcon, href: site.socials.linkedin, label: "LinkedIn" },
              { icon: MailIcon, href: site.socials.email, label: "Email" },
            ].map(({ icon: Icon, href, label }) => (
              <Magnetic key={label}>
                <a
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  aria-label={label}
                  data-cursor={label.toLowerCase()}
                  className="flex h-11 w-11 items-center justify-center border border-line text-ink transition-colors hover:border-oxide hover:text-oxide"
                >
                  <Icon className="h-4 w-4" />
                </a>
              </Magnetic>
            ))}
          </div>

          <a
            href="#home"
            className="mt-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted transition-colors hover:text-ink"
          >
            <ArrowIcon className="h-3.5 w-3.5 -rotate-90" />
            Back to top
          </a>
        </div>
      </div>

      <div className="mx-auto flex max-w-shell flex-col gap-2 border-t border-line px-5 py-6 font-mono text-[11px] uppercase tracking-widest text-faint md:flex-row md:items-center md:justify-between md:px-10">
        <span>
          © {year} {site.name}. All rights reserved.
        </span>
        <span>Designed &amp; built with Next.js · Framer Motion · Tailwind</span>
      </div>
    </footer>
  );
}
