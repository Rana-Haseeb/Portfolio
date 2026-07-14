"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Where the portrait loads from.
 *
 * Set NEXT_PUBLIC_PROFILE_IMAGE_URL to an externally-hosted image URL to keep
 * your photo OUT of the git repo while still rendering it on the live site.
 * With no env var it falls back to the local /images/profile.jpg (handy for
 * local dev, where the file can stay gitignored).
 */
const DEFAULT_SRC =
  process.env.NEXT_PUBLIC_PROFILE_IMAGE_URL || "/images/profile.jpg";

/**
 * Portrait image — shown exactly as provided (no filters/frame).
 *
 * Reveal strategy is deliberately simple and robust: the image renders visible
 * by default (it appears the instant the browser decodes it — no JS "loaded"
 * gate that can get stuck when next/image's `onLoad` doesn't fire). A subtle
 * CSS fade smooths its arrival. If the source genuinely errors, we retry a
 * couple of times, then fall back to the placeholder underneath.
 */
export function Portrait({
  src = DEFAULT_SRC,
  alt,
  className,
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);

  return (
    <div className={cn("relative select-none", className)}>
      {/* Crimson corner ticks — a subtle "framed" detail */}
      <span className="pointer-events-none absolute -left-3 -top-3 z-20 h-6 w-6 border-l-2 border-t-2 border-oxide" />
      <span className="pointer-events-none absolute -bottom-3 -right-3 z-20 h-6 w-6 border-b-2 border-r-2 border-oxide" />

      <div className="relative h-full overflow-hidden">
        <PlaceholderState />

        {!failed ? (
          <Image
            key={attempt}
            src={src}
            alt={alt}
            fill
            priority
            sizes="(max-width: 1024px) 90vw, 42vw"
            quality={82}
            onError={() => {
              if (attempt < 2) {
                setTimeout(() => setAttempt((a) => a + 1), 600);
              } else {
                setFailed(true);
              }
            }}
            className="portrait-img object-cover object-top"
          />
        ) : null}
      </div>
    </div>
  );
}

/** Clean "add your photo" placeholder shown until a real image loads. */
function PlaceholderState() {
  return (
    <div className="paper-texture flex h-full w-full flex-col items-center justify-center gap-5 border border-dashed border-line p-6 text-center">
      <svg
        viewBox="0 0 24 24"
        className="h-16 w-16 text-faint"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
      </svg>
      <div className="space-y-1">
        <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
          Your photo goes here
        </p>
        <p className="font-mono text-[10px] tracking-wide text-faint">
          add <span className="text-oxide">public/images/profile.jpg</span>
        </p>
      </div>
    </div>
  );
}
