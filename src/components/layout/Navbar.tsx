"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { navLinks, site } from "@/data/site";
import { LiveClock } from "@/components/ui/LiveClock";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Magnetic } from "@/components/ui/Magnetic";
import { ArrowIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const pathname = usePathname();
  const isHome = pathname === "/";

  // On the home page a bare hash (#about) scrolls in place; elsewhere it must
  // route back to the home page first (/#about).
  const hashHref = (hash: string) => (isHome ? hash : `/${hash}`);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Track the section in view to highlight the active nav item — only on the
  // home page, where the sections actually exist.
  useEffect(() => {
    if (!isHome) {
      setActive("");
      return;
    }
    const ids = navLinks.map((l) => l.id);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [isHome]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-[9990] transition-all duration-500",
        scrolled
          ? "surface-frost border-b border-line backdrop-blur-md"
          : "border-b border-transparent"
      )}
    >
      <nav className="mx-auto flex max-w-shell items-center justify-between px-5 py-4 md:px-10">
        {/* Logo */}
        <Link
          href={isHome ? "#home" : "/"}
          className="group flex items-center gap-3"
          data-cursor="top"
        >
          <span className="flex h-9 w-9 items-center justify-center border border-line font-display text-sm font-extrabold text-ink transition-colors group-hover:border-oxide group-hover:text-oxide">
            {site.initials}
          </span>
          <span className="hidden font-mono text-xs uppercase tracking-widest text-muted sm:inline">
            {site.role}
          </span>
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <li key={link.id}>
              <Link
                href={hashHref(link.href)}
                className={cn(
                  "font-mono text-xs uppercase tracking-widest transition-colors",
                  active === link.id
                    ? "text-oxide"
                    : "text-muted hover:text-ink"
                )}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Right cluster */}
        <div className="flex items-center gap-4">
          <span className="hidden xl:inline">
            <LiveClock />
          </span>
          <ThemeToggle />
          <Magnetic className="hidden sm:block">
            <Link
              href={hashHref("#contact")}
              data-cursor="say hi"
              className="group flex items-center gap-2 bg-ink px-4 py-2.5 font-mono text-xs uppercase tracking-widest text-paper transition-colors hover:bg-oxide"
            >
              Get in touch
              <ArrowIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </Magnetic>

          {/* Mobile toggle */}
          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="relative z-[9992] flex h-9 w-9 flex-col items-center justify-center gap-1.5 lg:hidden"
          >
            <span
              className={cn(
                "h-0.5 w-6 bg-ink transition-all duration-300",
                open && "translate-y-2 rotate-45"
              )}
            />
            <span
              className={cn(
                "h-0.5 w-6 bg-ink transition-all duration-300",
                open && "opacity-0"
              )}
            />
            <span
              className={cn(
                "h-0.5 w-6 bg-ink transition-all duration-300",
                open && "-translate-y-2 -rotate-45"
              )}
            />
          </button>
        </div>
      </nav>

      {/* Mobile overlay menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 top-0 z-[9991] flex h-screen flex-col justify-between bg-paper px-6 pb-10 pt-24 lg:hidden"
          >
            <ul className="flex flex-col gap-2">
              {navLinks.map((link, i) => (
                <motion.li
                  key={link.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i + 0.1 }}
                  className="border-b border-line"
                >
                  <Link
                    href={hashHref(link.href)}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline justify-between py-4"
                  >
                    <span className="font-display text-4xl font-bold text-ink">
                      {link.label}
                    </span>
                    <span className="section-index">0{i + 1}</span>
                  </Link>
                </motion.li>
              ))}
            </ul>
            <div className="flex items-center justify-between">
              <LiveClock />
              <a
                href={site.socials.email}
                className="font-mono text-xs text-oxide"
              >
                {site.email}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
