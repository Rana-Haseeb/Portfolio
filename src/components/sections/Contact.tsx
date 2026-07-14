"use client";

import { useState } from "react";
import { site } from "@/data/site";
import { Reveal } from "@/components/ui/Reveal";
import { Magnetic } from "@/components/ui/Magnetic";
import { GitHubIcon, LinkedInIcon, ArrowUpRightIcon } from "@/components/ui/Icons";

export function Contact() {
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable — ignore */
    }
  };

  // Build a mailto link so the form works with no backend.
  const mailto = () => {
    const subject = encodeURIComponent(
      `Portfolio enquiry from ${form.name || "someone"}`
    );
    const body = encodeURIComponent(
      `${form.message}\n\n— ${form.name}${form.email ? ` (${form.email})` : ""}`
    );
    window.location.href = `${site.socials.email}?subject=${subject}&body=${body}`;
  };

  return (
    <section
      id="contact"
      className="relative mx-auto max-w-shell px-5 py-24 md:px-10 md:py-36"
    >
      <div className="grid gap-14 md:grid-cols-[1.1fr_0.9fr]">
        {/* Left: statement */}
        <div>
          <Reveal>
            <span className="section-index">06 / Contact</span>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 className="mt-4 font-display text-5xl font-extrabold leading-[0.92] tracking-tightest text-ink sm:text-6xl md:text-7xl">
              Let&apos;s build
              <br />
              <span className="text-oxide">something</span> good.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-md text-base leading-relaxed text-muted">
              Have an idea, a role, or a project in mind? I&apos;m{" "}
              {site.availability.toLowerCase()}. Drop a line — I reply fast.
            </p>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Magnetic>
                <a
                  href={site.socials.email}
                  data-cursor="email"
                  className="flex items-center gap-2 bg-oxide px-6 py-3.5 font-mono text-xs lowercase tracking-wide text-white transition-colors hover:bg-ink"
                >
                  {site.email}
                  <ArrowUpRightIcon className="h-4 w-4" />
                </a>
              </Magnetic>
              <button
                type="button"
                onClick={copyEmail}
                data-cursor="copy"
                className="border border-line px-5 py-3.5 font-mono text-xs uppercase tracking-widest text-ink transition-colors hover:border-oxide hover:text-oxide"
              >
                {copied ? "Copied ✓" : "Copy"}
              </button>
            </div>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="mt-8 flex gap-3">
              {[
                { icon: GitHubIcon, href: site.socials.github, label: "GitHub" },
                { icon: LinkedInIcon, href: site.socials.linkedin, label: "LinkedIn" },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  data-cursor={label.toLowerCase()}
                  className="flex h-12 w-12 items-center justify-center border border-line text-ink transition-colors hover:border-oxide hover:text-oxide"
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </Reveal>
        </div>

        {/* Right: mailto form */}
        <Reveal delay={0.1}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              mailto();
            }}
            className="noise-card flex flex-col gap-5 border border-line p-7 md:p-8"
          >
            <p className="eyebrow">Send a message</p>
            {[
              { id: "name", label: "Your name", type: "text", placeholder: "Ada Lovelace" },
              { id: "email", label: "Your email", type: "email", placeholder: "you@company.com" },
            ].map((field) => (
              <div key={field.id} className="flex flex-col gap-2">
                <label
                  htmlFor={field.id}
                  className="font-mono text-[10px] uppercase tracking-widest text-faint"
                >
                  {field.label}
                </label>
                <input
                  id={field.id}
                  type={field.type}
                  required
                  placeholder={field.placeholder}
                  value={form[field.id as "name" | "email"]}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, [field.id]: e.target.value }))
                  }
                  className="border-b border-line bg-transparent py-2 text-sm text-ink outline-none transition-colors placeholder:text-faint focus:border-oxide"
                />
              </div>
            ))}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="message"
                className="font-mono text-[10px] uppercase tracking-widest text-faint"
              >
                Message
              </label>
              <textarea
                id="message"
                required
                rows={4}
                placeholder="Tell me about your idea…"
                value={form.message}
                onChange={(e) =>
                  setForm((f) => ({ ...f, message: e.target.value }))
                }
                className="resize-none border-b border-line bg-transparent py-2 text-sm text-ink outline-none transition-colors placeholder:text-faint focus:border-oxide"
              />
            </div>
            <button
              type="submit"
              data-cursor="send"
              className="group mt-2 flex items-center justify-center gap-2 bg-ink px-6 py-3.5 font-mono text-xs uppercase tracking-widest text-paper transition-colors hover:bg-oxide"
            >
              Send message
              <ArrowUpRightIcon className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
