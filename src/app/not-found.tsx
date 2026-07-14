import Link from "next/link";
import type { Metadata } from "next";
import { ArrowIcon } from "@/components/ui/Icons";

export const metadata: Metadata = {
  title: "404 — Lost in the void",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <span className="section-index">Error 404</span>
      <h1 className="mt-4 font-display text-[28vw] font-extrabold leading-none tracking-tightest text-ink sm:text-[16rem]">
        4
        <span className="text-oxide">0</span>4
      </h1>
      <p className="mt-2 max-w-sm font-mono text-sm text-muted">
        This page wandered off into the void. Let&apos;s get you back on track.
      </p>
      <Link
        href="/"
        className="group mt-8 flex items-center gap-2 bg-ink px-6 py-3.5 font-mono text-xs uppercase tracking-widest text-paper transition-colors hover:bg-oxide"
      >
        <ArrowIcon className="h-4 w-4 rotate-180 transition-transform group-hover:-translate-x-1" />
        Take me home
      </Link>
    </main>
  );
}
